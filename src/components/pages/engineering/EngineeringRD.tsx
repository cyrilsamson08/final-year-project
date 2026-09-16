// ============================================
// Engineering R&D Domain View
// ============================================
import { useMemo } from 'react';
import { Card, Table, Typography, Tag, Button, Space, Breadcrumb, Row, Col, Progress } from 'antd';
import {
    ExperimentOutlined,
    PlusOutlined,
    EyeOutlined,
    BoxPlotOutlined,
    RadarChartOutlined,
    HomeOutlined,
    CloudUploadOutlined,
    CheckCircleOutlined,
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import StatCard from '@components/common/StatCard';
import type { ColumnsType } from 'antd/es/table';
import type { Project } from '@app-types/index';

const { Title, Text, Paragraph } = Typography;

export default function EngineeringRD() {
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const projects = useProjectStore((s) => s.projects);

    const engineeringProjects = useMemo(() => {
        return projects.filter((p) => p.domain === 'engineering');
    }, [projects]);

    const stats = useMemo(() => {
        const total = engineeringProjects.length;
        const inProgress = engineeringProjects.filter((p) => p.status === 'in-progress').length;
        const completed = engineeringProjects.filter((p) => p.status === 'completed').length;
        const cadReady = engineeringProjects.filter((p) => p.cadStatus === 'generated' || p.cadStatus === 'verified').length;
        return { total, inProgress, completed, cadReady };
    }, [engineeringProjects]);

    const columns: ColumnsType<Project> = [
        {
            title: 'Project Details',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <div className="flex flex-col cursor-pointer" onClick={() => navigate(`/app/projects/${record.id}`)}>
                    <Text strong className="hover:text-blue-500 transition-colors text-sm">
                        {text}
                    </Text>
                    <Text type="secondary" className="text-xs font-mono">
                        {record.projectId}
                    </Text>
                </div>
            ),
        },
        {
            title: 'Client / Organization',
            dataIndex: 'client',
            key: 'client',
            render: (client, record) => (
                <div>
                    <div>{client || 'Internal'}</div>
                    {record.organization && <div className="text-xs text-gray-400">{record.organization}</div>}
                </div>
            ),
        },
        {
            title: 'Lead Engineer',
            dataIndex: 'engineer',
            key: 'engineer',
        },
        {
            title: 'CAD Status',
            dataIndex: 'cadStatus',
            key: 'cadStatus',
            render: (cadStatus) => (
                <Tag color={cadStatus === 'verified' ? 'success' : cadStatus === 'generated' ? 'blue' : 'default'} className="capitalize">
                    {cadStatus || 'Pending'}
                </Tag>
            ),
        },
        {
            title: 'Simulation',
            dataIndex: 'simulationStatus',
            key: 'simulationStatus',
            render: (simStatus) => (
                <Tag color={simStatus === 'passed' ? 'success' : simStatus === 'failed' ? 'error' : 'processing'} className="capitalize">
                    {simStatus || 'Pending'}
                </Tag>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'completed' ? 'green' : status === 'in-progress' ? 'blue' : 'gold'} className="capitalize">
                    {status.replace('-', ' ')}
                </Tag>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Space size="small">
                    <Button
                        type="link"
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => navigate(`/app/projects/${record.id}`)}
                    >
                        Overview
                    </Button>
                    <Button
                        type="dashed"
                        size="small"
                        icon={<BoxPlotOutlined />}
                        onClick={() => navigate(`/app/projects/${record.id}/cad`)}
                    >
                        CAD
                    </Button>
                    <Button
                        type="default"
                        size="small"
                        icon={<RadarChartOutlined />}
                        onClick={() => navigate(`/app/projects/${record.id}/simulation`)}
                    >
                        FEA
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-10 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <Link to="/app/projects">Domains</Link> },
                                { title: 'Engineering R&D' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Engineering & Mechanical R&D
                            </Title>
                            <Tag color="blue" className="font-semibold px-2.5 py-0.5">
                                {engineeringProjects.length} Active Projects
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Parametric CAD reconstruction, finite element stress simulations, and topological manufacturing defect analysis.
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="large"
                            onClick={() => navigate('/app/projects/new')}
                            style={{ background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)' }}
                        >
                            New Engineering Project
                        </Button>
                    </Space>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        title="Engineering Projects"
                        value={stats.total}
                        color="#1677ff"
                        icon="tool"
                        change="+10%"
                        trend="up"
                    />
                    <StatCard
                        title="Active In-Progress Scans"
                        value={stats.inProgress}
                        color="#faad14"
                        icon="clock"
                        change="Active"
                        trend="up"
                    />
                    <StatCard
                        title="Parametric CAD Reconstructed"
                        value={stats.cadReady}
                        color="#fa8c16"
                        icon="appstore"
                        change="3D Models"
                        trend="up"
                    />
                    <StatCard
                        title="FEA Structural Validations"
                        value={stats.completed}
                        color="#52c41a"
                        icon="safety"
                        change="Verified"
                        trend="up"
                    />
                </div>

                {/* Table */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 16,
                    }}
                    title={
                        <div className="py-2">
                            <Title level={4} style={{ margin: 0 }}>
                                Engineering Specimen Portfolio
                            </Title>
                            <Text type="secondary" className="text-xs">
                                Filtered view of all mechanical components, alloys, and composite spar testings.
                            </Text>
                        </div>
                    }
                >
                    <Table
                        columns={columns}
                        dataSource={engineeringProjects}
                        rowKey="id"
                        pagination={{ pageSize: 8 }}
                        className="overflow-x-auto"
                    />
                </Card>
            </div>
        </ErrorBoundary>
    );
}
