// ============================================
// Recent Projects Table Component — Live Store Data
// ============================================
import { Card, Table, Typography, Tag, Button, Space } from 'antd';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import { EyeOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import type { ColumnsType } from 'antd/es/table';
import type { Project } from '@app-types/index';

const { Title, Text } = Typography;

export default function RecentProjects() {
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const projects = useProjectStore((s) => s.projects);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'success';
            case 'in-progress':
                return 'processing';
            case 'pending':
                return 'warning';
            default:
                return 'default';
        }
    };

    const getDomainColor = (domain: string) => {
        return domain === 'engineering' ? 'blue' : 'purple';
    };

    const columns: ColumnsType<Project> = [
        {
            title: 'Project Name',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <div className="flex flex-col cursor-pointer" onClick={() => navigate(`/app/projects/${record.id}`)}>
                    <Text strong className="hover:text-blue-500 transition-colors">
                        {text}
                    </Text>
                    <Text type="secondary" className="text-xs">
                        {record.projectId}
                    </Text>
                </div>
            ),
        },
        {
            title: 'Client / Org',
            dataIndex: 'client',
            key: 'client',
            render: (client, record) => (
                <div>
                    <div>{client || 'Internal'}</div>
                    {record.organization && (
                        <div className="text-xs text-gray-400">{record.organization}</div>
                    )}
                </div>
            ),
        },
        {
            title: 'Domain',
            dataIndex: 'domain',
            key: 'domain',
            render: (domain) => (
                <Tag color={getDomainColor(domain)} className="capitalize font-medium">
                    {domain} R&D
                </Tag>
            ),
            responsive: ['md'],
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={getStatusColor(status)} className="capitalize">
                    {status.replace('-', ' ')}
                </Tag>
            ),
        },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Button
                    type="link"
                    icon={<EyeOutlined />}
                    size="small"
                    onClick={() => navigate(`/app/projects/${record.id}`)}
                >
                    View
                </Button>
            ),
        },
    ];

    return (
        <Card
            bordered={false}
            style={{
                borderRadius: 20,
                background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff',
                border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}`,
                boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.3)' : '0 4px 24px rgba(0,0,0,0.02)',
            }}
            styles={{ body: { padding: '20px 0' } }}
        >
            <div className="px-6 mb-4 flex justify-between items-center">
                <div>
                    <Title level={5} style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>
                        Recent R&D Projects
                    </Title>
                    <Text type="secondary" className="text-xs">
                        Active prototype validations and topological scan pipelines
                    </Text>
                </div>
                <Button
                    type="text"
                    className="text-[#06B6D4] hover:text-[#2563EB] font-medium text-sm flex items-center gap-1"
                    onClick={() => navigate('/app/projects')}
                >
                    View All ({projects.length}) <ArrowRightOutlined />
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={projects.slice(0, 5)}
                pagination={false}
                rowKey="id"
                scroll={{ x: 600 }}
                className="enterprise-table"
                size="middle"
            />
        </Card>
    );
}

