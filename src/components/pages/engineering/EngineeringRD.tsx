// ============================================
// Engineering R&D Domain View — Mechanical & Structural Analysis
// ============================================
import { useMemo } from 'react';
import { Card, Table, Typography, Tag, Button, Space, Breadcrumb } from 'antd';
import {
    PlusOutlined,
    EyeOutlined,
    BoxPlotOutlined,
    RadarChartOutlined,
    HomeOutlined,
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import StatCard from '@components/common/StatCard';
import type { ColumnsType } from 'antd/es/table';
import type { Project } from '@app-types/index';

const { Title, Text } = Typography;

export default function EngineeringRD() {
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const projects = useProjectStore((s) => s.projects);
    const isLoading = useProjectStore((s) => s.isLoading);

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

    const renderStatusBadge = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        COMPLETED
                    </span>
                );
            case 'in-progress':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                        IN PROGRESS
                    </span>
                );
            case 'pending':
            default:
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                        PENDING
                    </span>
                );
        }
    };

    const columns: ColumnsType<Project> = [
        {
            title: 'Project Details',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <div className="flex flex-col cursor-pointer py-0.5" onClick={() => navigate(`/app/projects/${record.id}`)}>
                    <Text strong className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {text}
                    </Text>
                    <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        {record.projectId || `PRJ-${record.id.slice(0, 6).toUpperCase()}`}
                    </span>
                </div>
            ),
        },
        {
            title: 'Client / Org',
            dataIndex: 'client',
            key: 'client',
            render: (client, record) => (
                <div className="text-xs">
                    <div className="font-medium text-slate-700 dark:text-slate-300">{client || 'Internal'}</div>
                    {record.organization && <div className="text-[11px] text-slate-400 font-mono">{record.organization}</div>}
                </div>
            ),
        },
        {
            title: 'Lead Engineer',
            dataIndex: 'engineer',
            key: 'engineer',
            render: (engineer) => <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">{engineer || 'Unassigned'}</span>,
        },
        {
            title: 'CAD Status',
            dataIndex: 'cadStatus',
            key: 'cadStatus',
            render: (cadStatus) => (
                <span className={`inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                    cadStatus === 'verified'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                        : cadStatus === 'generated'
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                }`}>
                    {cadStatus ? cadStatus.toUpperCase() : 'PENDING'}
                </span>
            ),
        },
        {
            title: 'FEA Simulation',
            dataIndex: 'simulationStatus',
            key: 'simulationStatus',
            render: (simStatus) => (
                <span className={`inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                    simStatus === 'passed'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                        : simStatus === 'failed'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                }`}>
                    {simStatus ? simStatus.toUpperCase() : 'QUEUED'}
                </span>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => renderStatusBadge(status),
        },
        {
            title: 'Actions',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Space size="small">
                    <Button
                        type="default"
                        size="small"
                        icon={<EyeOutlined />}
                        className="text-xs border-slate-200 dark:border-slate-700"
                        onClick={() => navigate(`/app/projects/${record.id}`)}
                    >
                        Overview
                    </Button>
                    <Button
                        type="default"
                        size="small"
                        icon={<BoxPlotOutlined />}
                        className="text-xs border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400"
                        onClick={() => navigate(`/app/projects/${record.id}/cad`)}
                    >
                        CAD
                    </Button>
                    <Button
                        type="default"
                        size="small"
                        icon={<RadarChartOutlined />}
                        className="text-xs border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400"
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
            <div className="max-w-7xl mx-auto pb-8 space-y-5">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app" className="text-slate-500"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <Link to="/app/projects" className="text-slate-500">Workspace</Link> },
                                { title: <span className="font-semibold text-slate-700 dark:text-slate-300">Engineering R&D</span> },
                            ]}
                            className="mb-1.5 text-xs"
                        />
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <Title level={3} style={{ margin: 0, fontWeight: 700, fontSize: '20px' }} className="text-slate-900 dark:text-slate-100">
                                Engineering & Mechanical R&D
                            </Title>
                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                                {engineeringProjects.length} ACTIVE PROJECTS
                            </span>
                        </div>
                        <Text type="secondary" className="text-xs text-slate-500 dark:text-slate-400">
                            Parametric CAD reconstruction, finite element stress simulations, and topological manufacturing defect analysis
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="middle"
                            onClick={() => navigate('/app/projects/new')}
                            className="bg-blue-600 hover:bg-blue-700 text-xs font-medium"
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
                        color="#2563eb"
                        icon="tool"
                        change="+10%"
                        trend="up"
                    />
                    <StatCard
                        title="Active In-Progress Scans"
                        value={stats.inProgress}
                        color="#f59e0b"
                        icon="clock"
                        change="Active"
                        trend="up"
                    />
                    <StatCard
                        title="Parametric CAD Models"
                        value={stats.cadReady}
                        color="#0284c7"
                        icon="appstore"
                        change="3D Models"
                        trend="up"
                    />
                    <StatCard
                        title="FEA Structural Validations"
                        value={stats.completed}
                        color="#10b981"
                        icon="safety"
                        change="Verified"
                        trend="up"
                    />
                </div>

                {/* Table */}
                <Card
                    bordered={false}
                    style={{
                        borderRadius: 8,
                        background: isDark ? '#0F1726' : '#ffffff',
                        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                    styles={{ body: { padding: '16px 0 0 0' } }}
                    title={
                        <div className="py-2">
                            <Title level={5} style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
                                Engineering Specimen Portfolio
                            </Title>
                            <Text type="secondary" className="text-xs">
                                Filtered view of mechanical components, turbine blades, alloys, and composite testings
                            </Text>
                        </div>
                    }
                >
                    <Table
                        columns={columns}
                        dataSource={engineeringProjects}
                        rowKey="id"
                        loading={isLoading}
                        pagination={{ pageSize: 8 }}
                        className="overflow-x-auto"
                        size="middle"
                    />
                </Card>
            </div>
        </ErrorBoundary>
    );
}

