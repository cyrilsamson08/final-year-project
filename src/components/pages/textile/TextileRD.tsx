// ============================================
// Textile R&D Domain View — Vision Diagnostics & Fabric Inspection
// ============================================
import { useMemo } from 'react';
import { Card, Table, Typography, Button, Space, Breadcrumb } from 'antd';
import {
    ScanOutlined,
    PlusOutlined,
    EyeOutlined,
    SafetyCertificateOutlined,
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

export default function TextileRD() {
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const projects = useProjectStore((s) => s.projects);
    const isLoading = useProjectStore((s) => s.isLoading);

    const textileProjects = useMemo(() => {
        return projects.filter((p) => p.domain === 'textile');
    }, [projects]);

    const stats = useMemo(() => {
        const total = textileProjects.length;
        const inProgress = textileProjects.filter((p) => p.status === 'in-progress').length;
        const completed = textileProjects.filter((p) => p.status === 'completed').length;
        const certified = textileProjects.filter((p) => p.reportStatus === 'generated').length;
        return { total, inProgress, completed, certified };
    }, [textileProjects]);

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
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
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
                    <Text strong className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {text}
                    </Text>
                    <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        {record.projectId || `PRJ-${record.id.slice(0, 6).toUpperCase()}`}
                    </span>
                </div>
            ),
        },
        {
            title: 'Client / Mill',
            dataIndex: 'client',
            key: 'client',
            render: (client, record) => (
                <div className="text-xs">
                    <div className="font-medium text-slate-700 dark:text-slate-300">{client || 'Internal Mill'}</div>
                    {record.organization && <div className="text-[11px] text-slate-400 font-mono">{record.organization}</div>}
                </div>
            ),
        },
        {
            title: 'Lead Fabric Analyst',
            dataIndex: 'engineer',
            key: 'engineer',
            render: (engineer) => <span className="text-xs text-slate-700 dark:text-slate-300 font-medium">{engineer || 'Unassigned'}</span>,
        },
        {
            title: 'Tested Swatches',
            dataIndex: 'componentsCount',
            key: 'componentsCount',
            render: (count) => (
                <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                    {count || 1} SWATCHES
                </span>
            ),
        },
        {
            title: 'Quality Status',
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
                        icon={<ScanOutlined />}
                        className="text-xs border-slate-200 dark:border-slate-700 text-purple-600 dark:text-purple-400"
                        onClick={() => navigate(`/app/projects/${record.id}/analysis`)}
                    >
                        Fabric Scan
                    </Button>
                    <Button
                        type="default"
                        size="small"
                        icon={<SafetyCertificateOutlined />}
                        className="text-xs border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400"
                        onClick={() => navigate(`/app/projects/${record.id}/certificate`)}
                    >
                        Certificate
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
                                { title: <span className="font-semibold text-slate-700 dark:text-slate-300">Textile R&D</span> },
                            ]}
                            className="mb-1.5 text-xs"
                        />
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <Title level={3} style={{ margin: 0, fontWeight: 700, fontSize: '20px' }} className="text-slate-900 dark:text-slate-100">
                                Textile & Fabric Quality R&D
                            </Title>
                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-900">
                                {textileProjects.length} ACTIVE PROJECTS
                            </span>
                        </div>
                        <Text type="secondary" className="text-xs text-slate-500 dark:text-slate-400">
                            Computer vision fabric weave verification, broken pick detection, yarn density distribution, and digital certification
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="middle"
                            onClick={() => navigate('/app/projects/new')}
                            className="bg-purple-600 hover:bg-purple-700 text-xs font-medium"
                        >
                            New Textile Project
                        </Button>
                    </Space>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        title="Textile Projects"
                        value={stats.total}
                        color="#7c3aed"
                        icon="experiment"
                        change="+18%"
                        trend="up"
                    />
                    <StatCard
                        title="Active Weave Scans"
                        value={stats.inProgress}
                        color="#f59e0b"
                        icon="clock"
                        change="Running"
                        trend="up"
                    />
                    <StatCard
                        title="Passed Quality Inspection"
                        value={stats.completed}
                        color="#10b981"
                        icon="safety"
                        change="Cleared"
                        trend="up"
                    />
                    <StatCard
                        title="Certificates Issued"
                        value={stats.certified}
                        color="#ec4899"
                        icon="safety"
                        change="Issued"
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
                                Textile Specimen Portfolio
                            </Title>
                            <Text type="secondary" className="text-xs">
                                Filtered catalog of woven, knitted, and composite fabric quality analyses
                            </Text>
                        </div>
                    }
                >
                    <Table
                        columns={columns}
                        dataSource={textileProjects}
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

