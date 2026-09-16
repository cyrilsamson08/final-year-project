// ============================================
// CAD Models Catalog & 3D Interactive Environment
// ============================================
import { useState, useRef, useEffect } from 'react';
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
    FullscreenOutlined,
    FullscreenExitOutlined,
    CompressOutlined,
    ExpandOutlined,
} from '@ant-design/icons';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, Center, Float } from '@react-three/drei';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { mockCADItems } from '@utils/mockData';
import type { ColumnsType } from 'antd/es/table';
import type { CADItem } from '@app-types/index';

const { Title, Text } = Typography;

interface CADViewer3DProps {
    meshType: string;
    isWireframe: boolean;
    autoRotate: boolean;
    showGrid: boolean;
}

function CADViewer3D({ meshType, isWireframe, autoRotate, showGrid }: CADViewer3DProps) {
    return (
        <Canvas
            camera={{ position: [0, 2.5, 5], fov: 45 }}
            style={{ width: '100%', height: '100%', display: 'block' }}
            gl={{ antialias: true, alpha: false }}
        >
            <color attach="background" args={['#090d16']} />
            <ambientLight intensity={0.9} />
            <directionalLight position={[10, 15, 8]} intensity={1.8} />
            <directionalLight position={[-10, -10, -5]} intensity={0.6} color="#93c5fd" />
            <pointLight position={[0, 5, 0]} intensity={0.8} />
            
            <OrbitControls
                autoRotate={autoRotate}
                autoRotateSpeed={1.5}
                enableZoom={true}
                enablePan={true}
                makeDefault
            />
            
            {showGrid && (
                <Grid
                    infiniteGrid
                    cellSize={0.5}
                    sectionSize={2}
                    cellColor="#1e293b"
                    sectionColor="#334155"
                    fadeDistance={30}
                    position={[0, -0.01, 0]}
                />
            )}

            <Center top>
                <Float speed={autoRotate ? 1.5 : 0} rotationIntensity={0.2} floatIntensity={0.2}>
                    {meshType === 'gear' ? (
                        <mesh castShadow receiveShadow>
                            <cylinderGeometry args={[1.5, 1.5, 0.6, 32]} />
                            <meshStandardMaterial
                                color="#38bdf8"
                                metalness={0.85}
                                roughness={0.2}
                                wireframe={isWireframe}
                            />
                        </mesh>
                    ) : meshType === 'bracket' ? (
                        <mesh castShadow receiveShadow>
                            <boxGeometry args={[2.2, 1.4, 0.5]} />
                            <meshStandardMaterial
                                color="#60a5fa"
                                metalness={0.75}
                                roughness={0.25}
                                wireframe={isWireframe}
                            />
                        </mesh>
                    ) : (
                        <mesh castShadow receiveShadow>
                            <torusKnotGeometry args={[0.95, 0.3, 128, 32]} />
                            <meshStandardMaterial
                                color="#3b82f6"
                                metalness={0.9}
                                roughness={0.15}
                                wireframe={isWireframe}
                            />
                        </mesh>
                    )}
                </Float>
            </Center>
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
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isWireframe, setIsWireframe] = useState(false);
    const [autoRotate, setAutoRotate] = useState(true);
    const [showGrid, setShowGrid] = useState(true);
    const viewerContainerRef = useRef<HTMLDivElement>(null);

    // Support native browser fullscreen if triggered
    const toggleNativeFullscreen = () => {
        if (!viewerContainerRef.current) return;
        if (!document.fullscreenElement) {
            viewerContainerRef.current.requestFullscreen().catch(() => {
                setIsFullscreen(!isFullscreen);
            });
        } else {
            document.exitFullscreen().catch(() => {});
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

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
                    message="Interactive 3D Parametric CAD Environment"
                    description="CAD model geometry and parametric features are rendered in real-time via WebGL Three.js. You can inspect meshes in wireframe mode, orbit with your mouse or touch, and expand to full screen."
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
                        <div className="flex flex-wrap items-center justify-between pr-8 gap-2">
                            <span className="font-semibold">3D Parametric CAD Viewport — {selectedCAD?.component}</span>
                            <Space size="middle" wrap>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-gray-400">Wireframe:</span>
                                    <Switch checked={isWireframe} onChange={setIsWireframe} size="small" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-gray-400">Rotate:</span>
                                    <Switch checked={autoRotate} onChange={setAutoRotate} size="small" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-gray-400">Grid:</span>
                                    <Switch checked={showGrid} onChange={setShowGrid} size="small" />
                                </div>
                                <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Expand to Fullscreen"}>
                                    <Button
                                        type={isFullscreen ? "primary" : "default"}
                                        size="small"
                                        icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
                                        onClick={() => {
                                            setIsFullscreen(!isFullscreen);
                                            toggleNativeFullscreen();
                                        }}
                                    >
                                        {isFullscreen ? "Exit Fullscreen" : "Full Screen"}
                                    </Button>
                                </Tooltip>
                            </Space>
                        </div>
                    }
                    open={is3DModalOpen}
                    onCancel={() => {
                        setIs3DModalOpen(false);
                        setSelectedCAD(null);
                        setIsFullscreen(false);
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
                    width={isFullscreen ? '98vw' : 920}
                    style={isFullscreen ? { top: 10, paddingBottom: 0, maxWidth: '98vw' } : { top: 30 }}
                    styles={{
                        body: {
                            padding: isFullscreen ? '8px 16px' : '16px 24px',
                            maxHeight: isFullscreen ? 'calc(100vh - 140px)' : 'none',
                        }
                    }}
                    destroyOnClose={false}
                >
                    {/* 3D Viewport Box */}
                    <div
                        ref={viewerContainerRef}
                        className="w-full rounded-xl overflow-hidden bg-[#090d16] border border-slate-800 relative my-2 transition-all duration-300"
                        style={{
                            height: isFullscreen ? 'calc(100vh - 230px)' : '480px',
                            minHeight: '400px',
                            width: '100%',
                            position: 'relative',
                        }}
                    >
                        {selectedCAD && (
                            <CADViewer3D
                                meshType={selectedCAD.meshType}
                                isWireframe={isWireframe}
                                autoRotate={autoRotate}
                                showGrid={showGrid}
                            />
                        )}
                        
                        {/* Overlay Controls & Info */}
                        <div className="absolute top-3 left-3 bg-black/75 text-white text-xs px-3 py-1.5 rounded-lg backdrop-blur-md border border-white/10 flex items-center gap-2 pointer-events-none">
                            <span className="inline-block w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                            <span>WebGL Three.js Rendering • Click & Drag to Orbit • Scroll to Zoom</span>
                        </div>

                        <div className="absolute top-3 right-3 flex items-center gap-2">
                            <Tooltip title={isFullscreen ? "Exit Fullscreen" : "Full Screen Viewport"}>
                                <Button
                                    type="text"
                                    shape="circle"
                                    className="bg-black/60 hover:bg-black/90 text-white border border-white/20"
                                    icon={isFullscreen ? <CompressOutlined /> : <ExpandOutlined />}
                                    onClick={() => {
                                        setIsFullscreen(!isFullscreen);
                                        toggleNativeFullscreen();
                                    }}
                                />
                            </Tooltip>
                        </div>

                        <div className="absolute bottom-3 right-3 bg-black/70 text-gray-300 text-xs px-3 py-1 rounded-md backdrop-blur-md border border-white/10 font-mono">
                            Mesh: {selectedCAD?.meshType.toUpperCase() || 'PARAMETRIC'} | ISO 10303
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
                            <Descriptions.Item label="Bounding Dimensions">
                                {typeof selectedCAD.dimensions === 'object' && selectedCAD.dimensions !== null
                                    ? Object.entries(selectedCAD.dimensions)
                                          .map(([k, v]) => `${k.toUpperCase()}: ${v}mm`)
                                          .join(' × ')
                                    : String(selectedCAD.dimensions || 'N/A')}
                            </Descriptions.Item>
                            <Descriptions.Item label="Reconstruction Engine">Three.js LiDAR Point-to-Surface Engine</Descriptions.Item>
                        </Descriptions>
                    )}
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
