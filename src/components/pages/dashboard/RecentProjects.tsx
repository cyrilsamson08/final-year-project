// ============================================
// Recent Projects Table Component — Live Store Data
// ============================================
import { Card, Table, Typography, Tag, Button, Progress } from 'antd';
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

    const renderStatusBadge = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        COMPLETED
                    </span>
                );
            case 'in-progress':
            case 'active':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                        IN PROGRESS
                    </span>
                );
            case 'under-review':
            case 'review':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
                        UNDER REVIEW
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
            title: 'Project ID & Name',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <div className="flex flex-col cursor-pointer py-0.5" onClick={() => navigate(`/app/projects/${record.id}`)}>
                    <Text strong className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {text}
                    </Text>
                    <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                        {record.projectId || `PRJ-${record.id.slice(0, 6).toUpperCase()}`}
                    </span>
                </div>
            ),
        },
        {
            title: 'Domain',
            dataIndex: 'domain',
            key: 'domain',
            render: (domain) => (
                <span className={`inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                    domain === 'engineering'
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900'
                        : 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-900'
                }`}>
                    {domain === 'engineering' ? 'ENGINEERING' : 'TEXTILE'}
                </span>
            ),
            responsive: ['sm'],
        },
        {
            title: 'Lead / Client',
            dataIndex: 'client',
            key: 'client',
            render: (client, record) => (
                <div className="text-xs">
                    <div className="font-medium text-slate-700 dark:text-slate-300">{client || 'Internal Team'}</div>
                    {record.organization && (
                        <div className="text-[11px] text-slate-400 font-mono">{record.organization}</div>
                    )}
                </div>
            ),
            responsive: ['md'],
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => renderStatusBadge(status),
        },
        {
            title: 'Action',
            key: 'action',
            align: 'right',
            render: (_, record) => (
                <Button
                    type="default"
                    size="small"
                    icon={<EyeOutlined />}
                    className="text-xs border-slate-200 dark:border-slate-700"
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
                borderRadius: 8,
                background: isDark ? '#0F1726' : '#ffffff',
                border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
            }}
            styles={{ body: { padding: '18px 0 0 0' } }}
        >
            <div className="px-5 mb-3 flex justify-between items-center">
                <div>
                    <Title level={5} style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
                        Recent R&D Projects
                    </Title>
                    <Text type="secondary" className="text-xs">
                        Active inspection pipelines and defect classification dossiers
                    </Text>
                </div>
                <Button
                    type="link"
                    size="small"
                    className="text-blue-600 dark:text-blue-400 font-medium text-xs flex items-center gap-1 p-0"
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
                scroll={{ x: 500 }}
                size="small"
                className="overflow-hidden"
            />
        </Card>
    );
}


