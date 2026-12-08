import { useNavigate, Link } from 'react-router-dom';
import { Card, Table, Typography, Tag, Button, Breadcrumb } from 'antd';
import { HomeOutlined, RightOutlined } from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import EmptyState from '@components/common/EmptyState';

const { Title, Text, Paragraph } = Typography;

interface ModuleLandingProps {
    title: string;
    description: string;
    targetSegment: string;
}

export default function ModuleLanding({ title, description, targetSegment }: ModuleLandingProps) {
    const { projects } = useProjectStore();
    const { isDark } = useTheme();
    const navigate = useNavigate();

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'success';
            case 'in-progress': return 'processing';
            case 'draft': return 'default';
            default: return 'default';
        }
    };

    const columns = [
        {
            title: 'Project Name',
            dataIndex: 'title',
            key: 'title',
            render: (text: string, record: any) => (
                <div className="flex flex-col">
                    <Text strong>{text}</Text>
                    <Text type="secondary" className="text-xs">{record.projectId}</Text>
                </div>
            ),
        },
        {
            title: 'Domain',
            dataIndex: 'domain',
            key: 'domain',
            render: (domain: string) => (
                <Tag color={domain === 'engineering' ? 'blue' : 'purple'} className="capitalize">
                    {domain} R&D
                </Tag>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <Tag color={getStatusColor(status)} className="capitalize">
                    {status.replace('-', ' ')}
                </Tag>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            render: (_: any, record: any) => (
                <Button
                    type="primary"
                    size="small"
                    onClick={() => navigate(`/app/projects/${record.id}${targetSegment}`)}
                    className="flex items-center gap-1"
                >
                    Open {title.split(' ')[0]} <RightOutlined style={{ fontSize: 10 }} />
                </Button>
            ),
        },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-6xl mx-auto pb-10 px-4">
                <Breadcrumb
                    items={[
                        { title: <Link to="/app" className="text-slate-500 hover:text-slate-800 dark:text-slate-400"><HomeOutlined className="mr-1" /> Home</Link> },
                        { title: <span className="font-semibold text-slate-800 dark:text-slate-200">{title}</span> },
                    ]}
                    className="mb-8"
                />

                <div className="mb-8">
                    <Title level={2} style={{ margin: 0, fontWeight: 700 }}>{title}</Title>
                    <Paragraph type="secondary" style={{ fontSize: 16, marginTop: 8 }}>
                        {description} Please select a project from your workspace to continue.
                    </Paragraph>
                </div>

                <Card
                    bordered={false}
                    style={{
                        borderRadius: 20,
                        background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff',
                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}`,
                        boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.3)' : '0 4px 24px rgba(0,0,0,0.02)',
                    }}
                >
                    <Table
                        columns={columns}
                        dataSource={projects}
                        rowKey="id"
                        pagination={{ pageSize: 10 }}
                        scroll={{ x: 600 }}
                        locale={{
                            emptyText: (
                                <EmptyState
                                    title="No Active Projects"
                                    description="Start an engineering or textile analysis by provisioning a new R&D environment."
                                    icon="rocket"
                                    actionText="Create Workspace"
                                    onAction={() => navigate('/app/projects/new')}
                                />
                            )
                        }}
                    />
                </Card>
            </div>
        </ErrorBoundary>
    );
}
