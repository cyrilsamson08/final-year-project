// ============================================
// CAD Models Catalog & 3D Interactive Environment
// ============================================
import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Card,
    Table,
    Typography,
    Tag,
    Button,
    Space,
    Breadcrumb,
    Modal,
    Descriptions,
    Alert,
    message,
    Switch,
    Tooltip,
} from 'antd';
import {
    HomeOutlined,
    BoxPlotOutlined,
    EyeOutlined,
    CheckCircleOutlined,
    DownloadOutlined,
    InfoCircleOutlined,
    ReloadOutlined,
} from '@ant-design/icons';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { mockCADItems } from '@utils/mockData';
import type { ColumnsType } from 'antd/es/table';
import type { CADItem } from '@app-types/index';

const { Title, Text } = Typography;

function CADViewer3D({ meshType, isWireframe }: { meshType: string; isWireframe: boolean }) {
    return (
        <Canvas camera={{ position: [0, 2.5, 5], fov: 45 }}>
            <ambientLight intensity={0.9} />
            <directionalLight position={[10, 10, 5]} intensity={1.5} />
            <pointLight position={[-10, -10, -5]} intensity={0.5} />
            <OrbitControls autoRotate autoRotateSpeed={1} enableZoom={true} />
            <Grid infiniteGrid cellSize={0.5} sectionSize={2} fadeDistance={25} />
            {meshType === 'gear' ? (
                <mesh position={[0, 0.5, 0]}>
                    <cylinderGeometry args={[1.5, 1.5, 0.6, 28]} />
                    <meshStandardMaterial color="#60a5fa" metalness={0.8} roughness={0.2} wireframe={isWireframe} />
                </mesh>
            ) : meshType === 'bracket' ? (
                <mesh position={[0, 0.5, 0]}>
                    <boxGeometry args={[2, 1.2, 0.4]} />
                    <meshStandardMaterial color="#38bdf8" metalness={0.7} roughness={0.3} wireframe={isWireframe} />
                </mesh>
            ) : (
                <mesh position={[0, 1, 0]}>
                    <torusKnotGeometry args={[0.9, 0.28, 120, 24]} />
                    <meshStandardMaterial color="#3b82f6" metalness={0.85} roughness={0.15} wireframe={isWireframe} />
                </mesh>
            )}
        </Canvas>
    );
}

export default function CADModel() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const { projects } = useProjectStore();

    const [cadList, setCadList] = useState<CADItem[]>(mockCADItems);
    const [selectedCAD, setSelectedCAD] = useState<CADItem | null>(null);
    const [is3DModalOpen, setIs3DModalOpen] = useState(false);
    const [isWireframe, setIsWireframe] = useState(false);

    const handleVerify = (cadId: string) => {
        setCadList((prev) =>
            prev.map((item) => (item.id === cadId ? { ...item, verificationStatus: 'Verified' as const } : item))
        );
        message.success('CAD model verified against LiDAR point cloud tolerances.');
    };

    const handleDownload = (item: CADItem) => {
        const dummyContent = JSON.stringify(
            {
                format: item.fileFormat,
                component: item.component,
                project: item.projectTitle,
                dimensions: item.dimensions,
                material: item.material,
                parametric_mesh: 'STEP/ISO-10303-21 compliant mock stream',
                exportedAt: new Date().toISOString(),
            },
            null,
            2
        );
        const blob = new Blob([dummyContent], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${item.component.replace(/\s+/g, '_')}_reconstructed.${item.fileFormat.toLowerCase()}`;
        a.click();
        message.success(`Downloaded ${item.fileFormat} package for ${item.component}`);
    };

    const columns: ColumnsType<CADItem> = [
        {
            title: 'Project',
            dataIndex: 'projectTitle',
            key: 'projectTitle',
            render: (title, record) => (
                <div className="flex flex-col">
                    <Text strong>{title}</Text>
                    <Text type="secondary" className="text-xs font-mono">{record.projectId}</Text>
                </div>
            ),
        },
        {
            title: 'Component / Specimen',
            dataIndex: 'component',
            key: 'component',
            render: (cmp, record) => (
                <div>
                    <div>{cmp}</div>
                    <div className="text-xs text-gray-400">{record.material}</div>
                </div>
            ),
        },
        {
            title: 'CAD Status',
            dataIndex: 'cadStatus',
            key: 'cadStatus',
            render: (status) => <Tag color="blue">{status}</Tag>,
        },
        {
            title: 'Verification Status',
            dataIndex: 'verificationStatus',
            key: 'verificationStatus',
            render: (status) => (
                <Tag color={status === 'Verified' ? 'success' : 'warning'}>{status}</Tag>
            ),
        },
        {
            title: 'Format & Size',
            key: 'format',
            render: (_, record) => (
                <span className="text-xs font-mono">
                    <Tag>{record.fileFormat}</Tag> {record.fileSize}
                </span>
            ),
        },
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
        },
        {
            title: 'Actions',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Space size="small">
                    <Button
                        type="primary"
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => {
                            setSelectedCAD(record);
                            setIs3DModalOpen(true);
                        }}
                    >
                        View 3D
                    </Button>
                    <Button
                        size="small"
                        icon={<CheckCircleOutlined />}
                        onClick={() => handleVerify(record.id)}
                    >
                        Verify
                    </Button>
                    <Button
                        size="small"
                        icon={<DownloadOutlined />}
                        onClick={() => handleDownload(record)}
                    >
                        Download
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-12 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: 'Analysis' },
                                { title: 'CAD Models' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Parametric CAD Models
                            </Title>
                            <Tag color="blue" className="font-semibold px-2.5 py-0.5">
                                {cadList.length} Reconstructed Models
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Automated parametric 3D geometry generated from LiDAR sensor scans and RGB image contours.
                        </Text>
                    </div>
                </div>

                {/* Demo Notice */}
                <Alert
                    message="Demo / Simulated 3D CAD Environment"
                    description="CAD model geometry and parametric features are rendered via Three.js in client demonstration mode. Exported packages generate ISO-standard structured mock CAD geometry descriptors."
                    type="info"
                    showIcon
                    icon={<InfoCircleOutlined />}
                    closable
                />

                {/* CAD Catalog Table */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                >
                    <Table
                        columns={columns}
                        dataSource={cadList}
                        rowKey="id"
                        pagination={{ pageSize: 8 }}
                        className="overflow-x-auto"
                    />
                </Card>

                {/* 3D Viewer Modal */}
                <Modal
                    title={
                        <div className="flex items-center justify-between pr-8">
                            <span>3D Parametric CAD Viewport — {selectedCAD?.component}</span>
                            <Space size="middle">
                                <span className="text-xs text-gray-400 font-normal">Wireframe:</span>
                                <Switch checked={isWireframe} onChange={setIsWireframe} size="small" />
                            </Space>
                        </div>
                    }
                    open={is3DModalOpen}
                    onCancel={() => {
                        setIs3DModalOpen(false);
                        setSelectedCAD(null);
                    }}
                    footer={[
                        <Button key="close" onClick={() => setIs3DModalOpen(false)}>
                            Close
                        </Button>,
                        <Button
                            key="download"
                            type="primary"
                            icon={<DownloadOutlined />}
                            onClick={() => selectedCAD && handleDownload(selectedCAD)}
                        >
                            Download STEP Asset
                        </Button>,
                    ]}
                    width={800}
                >
                    <div className="h-96 w-full rounded-xl overflow-hidden bg-black relative my-2">
                        {selectedCAD && <CADViewer3D meshType={selectedCAD.meshType} isWireframe={isWireframe} />}
                        <div className="absolute top-3 left-3 bg-black/70 text-white text-xs px-3 py-1 rounded-full backdrop-blur-md">
                            WebGL Three.js Rendering • Click & Drag to Orbit
                        </div>
                    </div>

                    {selectedCAD && (
                        <Descriptions bordered column={2} size="small" className="mt-4">
                            <Descriptions.Item label="Material">{selectedCAD.material}</Descriptions.Item>
                            <Descriptions.Item label="CAD Format">{selectedCAD.fileFormat}</Descriptions.Item>
                            <Descriptions.Item label="Verification Status">
                                <Tag color={selectedCAD.verificationStatus === 'Verified' ? 'success' : 'warning'}>
                                    {selectedCAD.verificationStatus}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Asset Size">{selectedCAD.fileSize}</Descriptions.Item>
                        </Descriptions>
                    )}
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
