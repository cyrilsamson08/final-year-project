// ============================================
// Textile R&D Domain View
// ============================================
import { useMemo } from 'react';
import { Card, Table, Typography, Tag, Button, Space, Breadcrumb } from 'antd';
import {
    ScanOutlined,
    PlusOutlined,
    EyeOutlined,
    SafetyCertificateOutlined,
    HomeOutlined,
    FileDoneOutlined,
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

    const columns: ColumnsType<Project> = [
        {
            title: 'Project Details',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <div className="flex flex-col cursor-pointer" onClick={() => navigate(`/app/projects/${record.id}`)}>
                    <Text strong className="hover:text-purple-500 transition-colors text-sm">
                        {text}
                    </Text>
                    <Text type="secondary" className="text-xs font-mono">
                        {record.projectId}
                    </Text>
                </div>
            ),
        },
        {
            title: 'Client / Mill',
            dataIndex: 'client',
            key: 'client',
            render: (client, record) => (
                <div>
                    <div>{client || 'Internal Mill'}</div>
                    {record.organization && <div className="text-xs text-gray-400">{record.organization}</div>}
                </div>
            ),
        },
        {
            title: 'Lead Fabric Analyst',
            dataIndex: 'engineer',
            key: 'engineer',
        },
        {
            title: 'Components Tested',
            dataIndex: 'componentsCount',
            key: 'componentsCount',
            render: (count) => <Tag color="purple">{count || 1} Specimen Swatches</Tag>,
        },
        {
            title: 'Quality Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'completed' ? 'green' : status === 'in-progress' ? 'purple' : 'gold'} className="capitalize font-medium">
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
                        icon={<ScanOutlined />}
                        onClick={() => navigate(`/app/projects/${record.id}/analysis`)}
                    >
                        Fabric Scan
                    </Button>
                    <Button
                        type="default"
                        size="small"
                        icon={<SafetyCertificateOutlined />}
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
            <div className="max-w-7xl mx-auto pb-10 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <Link to="/app/projects">Domains</Link> },
                                { title: 'Textile R&D' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Textile & Fabric Quality R&D
                            </Title>
                            <Tag color="purple" className="font-semibold px-2.5 py-0.5">
                                {textileProjects.length} Active Projects
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Computer vision fabric weave verification, broken pick detection, yarn density distribution, and digital certification.
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="large"
                            onClick={() => navigate('/app/projects/new')}
                            style={{ background: 'linear-gradient(135deg, #722ed1 0%, #531dab 100%)' }}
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
                        color="#722ed1"
                        icon="experiment"
                        change="+18%"
                        trend="up"
                    />
                    <StatCard
                        title="Active Weave Scans"
                        value={stats.inProgress}
                        color="#faad14"
                        icon="clock"
                        change="Running"
                        trend="up"
                    />
                    <StatCard
                        title="Passed Quality Inspection"
                        value={stats.completed}
                        color="#52c41a"
                        icon="safety"
                        change="Cleared"
                        trend="up"
                    />
                    <StatCard
                        title="Certificates Minted"
                        value={stats.certified}
                        color="#eb2f96"
                        icon="safety"
                        change="Issued"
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
                                Textile Specimen Portfolio
                            </Title>
                            <Text type="secondary" className="text-xs">
                                Filtered catalog of woven, knitted, and composite fabric quality analyses.
                            </Text>
                        </div>
                    }
                >
                    <Table
                        columns={columns}
                        dataSource={textileProjects}
                        rowKey="id"
                        pagination={{ pageSize: 8 }}
                        className="overflow-x-auto"
                    />
                </Card>
            </div>
        </ErrorBoundary>
    );
}
