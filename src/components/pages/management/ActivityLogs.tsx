// ============================================
// Activity Logs & Comprehensive Audit Trail
// ============================================
import { useState, useMemo } from 'react';
import {
    Card,
    Table,
    Typography,
    Tag,
    Button,
    Input,
    Select,
    Space,
    Breadcrumb,
    Timeline,
    Radio,
} from 'antd';
import {
    SearchOutlined,
    HomeOutlined,
    HistoryOutlined,
    CheckCircleFilled,
    RobotOutlined,
    BoxPlotOutlined,
    RadarChartOutlined,
    SafetyCertificateOutlined,
    CloudUploadOutlined,
    UserOutlined,
    FileDoneOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useManagementStore } from '@store/managementStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import type { ColumnsType } from 'antd/es/table';
import type { ActivityLog, ActivityType } from '@app-types/index';

const { Title, Text } = Typography;

export default function ActivityLogs() {
    const { isDark } = useTheme();
    const { activityLogs } = useManagementStore();

    const [searchText, setSearchText] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');

    const filteredLogs = useMemo(() => {
        return activityLogs.filter((log) => {
            const matchesSearch =
                searchText.trim() === '' ||
                log.action.toLowerCase().includes(searchText.toLowerCase()) ||
                log.user.toLowerCase().includes(searchText.toLowerCase()) ||
                log.project.toLowerCase().includes(searchText.toLowerCase());

            const matchesType = typeFilter === 'all' || log.type === typeFilter;

            return matchesSearch && matchesType;
        });
    }, [activityLogs, searchText, typeFilter]);

    const getActivityIcon = (type: ActivityType) => {
        switch (type) {
            case 'ai_analysis_completed':
                return <RobotOutlined className="text-blue-500" />;
            case 'cad_generated':
                return <BoxPlotOutlined className="text-amber-500" />;
            case 'simulation_completed':
                return <RadarChartOutlined className="text-green-500" />;
            case 'certificate_generated':
                return <SafetyCertificateOutlined className="text-purple-500" />;
            case 'component_uploaded':
                return <CloudUploadOutlined className="text-cyan-500" />;
            case 'project_created':
                return <CheckCircleFilled className="text-blue-600" />;
            case 'user_login':
                return <UserOutlined className="text-gray-400" />;
            default:
                return <FileDoneOutlined className="text-blue-500" />;
        }
    };

    const getActivityColor = (type: ActivityType) => {
        switch (type) {
            case 'ai_analysis_completed':
                return 'blue';
            case 'cad_generated':
                return 'orange';
            case 'simulation_completed':
                return 'green';
            case 'certificate_generated':
                return 'purple';
            case 'component_uploaded':
                return 'cyan';
            case 'project_created':
                return 'geekblue';
            case 'user_login':
                return 'default';
            default:
                return 'blue';
        }
    };

    const columns: ColumnsType<ActivityLog> = [
        {
            title: 'Action & Event',
            dataIndex: 'action',
            key: 'action',
            render: (action, record) => (
                <div className="flex items-center gap-2">
                    {getActivityIcon(record.type)}
                    <Text strong>{action}</Text>
                </div>
            ),
        },
        {
            title: 'User / Specialist',
            dataIndex: 'user',
            key: 'user',
            render: (user) => (
                <div className="flex items-center gap-1.5">
                    <UserOutlined className="text-xs text-gray-400" />
                    <span>{user}</span>
                </div>
            ),
        },
        {
            title: 'Project Context',
            dataIndex: 'project',
            key: 'project',
            render: (proj, record) => (
                record.projectId ? (
                    <Link to={`/app/projects/${record.projectId}`} className="text-blue-500 hover:underline">
                        {proj}
                    </Link>
                ) : (
                    <span>{proj}</span>
                )
            ),
        },
        {
            title: 'Event Category',
            dataIndex: 'type',
            key: 'type',
            render: (type: ActivityType) => (
                <Tag color={getActivityColor(type)} className="capitalize text-xs">
                    {type.replace(/_/g, ' ')}
                </Tag>
            ),
        },
        {
            title: 'Time',
            dataIndex: 'time',
            key: 'time',
            render: (t) => <span className="text-xs text-gray-400">{t}</span>,
        },
        {
            title: 'Timestamp',
            dataIndex: 'timestamp',
            key: 'timestamp',
            render: (ts) => <span className="font-mono text-xs text-gray-500">{ts ? ts.replace('T', ' ').slice(0, 19) : '-'}</span>,
            responsive: ['lg'],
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
                                { title: 'Management' },
                                { title: 'Activity Logs' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                System Activity & Audit Trail
                            </Title>
                            <Tag color="blue" className="font-semibold px-2.5 py-0.5">
                                {activityLogs.length} Events Logged
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Immutable audit trail tracking all AI pipeline invocations, CAD reconstructions, and specialist actions.
                        </Text>
                    </div>

                    <Radio.Group
                        value={viewMode}
                        onChange={(e) => setViewMode(e.target.value)}
                        buttonStyle="solid"
                    >
                        <Radio.Button value="table">Table View</Radio.Button>
                        <Radio.Button value="timeline">Timeline View</Radio.Button>
                    </Radio.Group>
                </div>

                {/* Filters */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 16,
                    }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Search Query</Text>
                            <Input
                                placeholder="Search by action, specialist, or project..."
                                prefix={<SearchOutlined className="text-gray-400" />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                allowClear
                            />
                        </div>
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Event Type Filter</Text>
                            <Select
                                value={typeFilter}
                                onChange={setTypeFilter}
                                className="w-full"
                                options={[
                                    { value: 'all', label: 'All Event Types' },
                                    { value: 'project_created', label: 'Project Created' },
                                    { value: 'component_uploaded', label: 'Component Uploaded' },
                                    { value: 'ai_analysis_completed', label: 'AI Analysis Completed' },
                                    { value: 'cad_generated', label: 'CAD Generated' },
                                    { value: 'simulation_completed', label: 'Simulation Completed' },
                                    { value: 'report_generated', label: 'Report Generated' },
                                    { value: 'certificate_generated', label: 'Certificate Generated' },
                                    { value: 'user_login', label: 'User Login' },
                                ]}
                            />
                        </div>
                    </div>
                </Card>

                {/* Content */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                >
                    {viewMode === 'table' ? (
                        <Table
                            columns={columns}
                            dataSource={filteredLogs}
                            rowKey="id"
                            pagination={{ pageSize: 10 }}
                            className="overflow-x-auto"
                        />
                    ) : (
                        <div className="p-4">
                            <Timeline
                                mode="left"
                                items={filteredLogs.map((log) => ({
                                    color: getActivityColor(log.type),
                                    dot: getActivityIcon(log.type),
                                    children: (
                                        <div className="mb-4">
                                            <div className="flex items-center gap-2">
                                                <Text strong className="text-sm">{log.action}</Text>
                                                <Tag color={getActivityColor(log.type)} className="text-[10px] capitalize">
                                                    {log.type.replace(/_/g, ' ')}
                                                </Tag>
                                                <Text type="secondary" className="text-xs">{log.time}</Text>
                                            </div>
                                            <div className="text-xs text-gray-500 mt-0.5">
                                                By <strong>{log.user}</strong> on project: <em>{log.project}</em>
                                            </div>
                                        </div>
                                    ),
                                }))}
                            />
                        </div>
                    )}
                </Card>
            </div>
        </ErrorBoundary>
    );
}
