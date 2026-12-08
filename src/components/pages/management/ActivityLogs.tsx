// ============================================
// Activity Logs & Comprehensive Audit Trail — Connected to Firestore
// ============================================
import { useState, useMemo } from 'react';
import {
    Card,
    Table,
    Typography,
    Button,
    Input,
    Select,
    Breadcrumb,
    Timeline,
    Radio,
    Spin,
} from 'antd';
import {
    SearchOutlined,
    HomeOutlined,
    CheckCircleFilled,
    RobotOutlined,
    BoxPlotOutlined,
    RadarChartOutlined,
    SafetyCertificateOutlined,
    CloudUploadOutlined,
    UserOutlined,
    FileDoneOutlined,
    SyncOutlined,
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
    const { activityLogs, isLoadingActivityLogs, fetchActivityLogs } = useManagementStore();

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
            case 'work_logged':
                return <FileDoneOutlined className="text-emerald-500" />;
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
            case 'work_logged':
                return 'green';
            default:
                return 'blue';
        }
    };

    const columns: ColumnsType<ActivityLog> = [
        {
            title: 'ACTION & EVENT',
            dataIndex: 'action',
            key: 'action',
            render: (action, record) => (
                <div className="flex items-center gap-2">
                    {getActivityIcon(record.type)}
                    <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">{action}</span>
                </div>
            ),
        },
        {
            title: 'SPECIALIST',
            dataIndex: 'user',
            key: 'user',
            render: (user) => (
                <div className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                    <UserOutlined className="text-xs text-slate-400" />
                    <span>{user}</span>
                </div>
            ),
        },
        {
            title: 'PROJECT CONTEXT',
            dataIndex: 'project',
            key: 'project',
            render: (proj, record) => (
                record.projectId ? (
                    <Link to={`/app/projects/${record.projectId}`} className="text-blue-600 dark:text-blue-400 hover:underline text-xs font-medium">
                        {proj}
                    </Link>
                ) : (
                    <span className="text-xs text-slate-500">{proj}</span>
                )
            ),
        },
        {
            title: 'CATEGORY',
            dataIndex: 'type',
            key: 'type',
            render: (type: ActivityType) => (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                    {String(type || 'event').replace(/_/g, ' ')}
                </span>
            ),
        },
        {
            title: 'RELATIVE TIME',
            dataIndex: 'time',
            key: 'time',
            render: (t) => <span className="text-xs text-slate-400 font-mono">{t}</span>,
        },
        {
            title: 'TIMESTAMP (UTC)',
            dataIndex: 'timestamp',
            key: 'timestamp',
            render: (ts) => <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{ts ? ts.replace('T', ' ').slice(0, 19) : '-'}</span>,
            responsive: ['lg'],
        },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-12 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app" className="text-slate-500 hover:text-slate-800 dark:text-slate-400"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <span className="text-slate-500 dark:text-slate-400">Workforce</span> },
                                { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Activity Logs</span> },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
                                System Audit & Activity Logs
                            </Title>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {activityLogs.length} AUDIT EVENTS
                            </span>
                        </div>
                        <Text type="secondary" className="text-sm mt-1 block">
                            Immutable audit trail tracking all AI pipeline invocations, CAD reconstructions, and specialist actions.
                        </Text>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            icon={<SyncOutlined spin={isLoadingActivityLogs} />}
                            size="middle"
                            onClick={() => fetchActivityLogs()}
                            className="font-medium text-xs rounded"
                        >
                            Sync Cloud
                        </Button>
                        <Radio.Group
                            value={viewMode}
                            onChange={(e) => setViewMode(e.target.value)}
                            buttonStyle="solid"
                            className="font-mono text-xs"
                        >
                            <Radio.Button value="table">Table View</Radio.Button>
                            <Radio.Button value="timeline">Timeline View</Radio.Button>
                        </Radio.Group>
                    </div>
                </div>

                {/* Filters */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0f172a' : '#ffffff',
                    }}
                    styles={{
                        body: { padding: '16px' }
                    }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block font-mono">SEARCH QUERY</Text>
                            <Input
                                placeholder="Search by action, specialist, or project..."
                                prefix={<SearchOutlined className="text-gray-400" />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                allowClear
                            />
                        </div>
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block font-mono">EVENT CATEGORY FILTER</Text>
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
                                    { value: 'work_logged', label: 'Work / Task Logged' },
                                    { value: 'user_login', label: 'User Login' },
                                ]}
                            />
                        </div>
                    </div>
                </Card>

                {/* Content */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0f172a' : '#ffffff',
                    }}
                    styles={{
                        body: { padding: '16px' }
                    }}
                >
                    {viewMode === 'table' ? (
                        <Table
                            columns={columns}
                            dataSource={filteredLogs}
                            rowKey="id"
                            loading={isLoadingActivityLogs}
                            pagination={{ pageSize: 10 }}
                            className="overflow-x-auto"
                        />
                    ) : (
                        <div className="p-4">
                            {isLoadingActivityLogs && activityLogs.length === 0 ? (
                                <div className="text-center py-12">
                                    <Spin size="large" />
                                    <div className="text-xs font-mono text-slate-500 mt-2">Loading audit events from Firestore...</div>
                                </div>
                            ) : filteredLogs.length === 0 ? (
                                <div className="text-center py-12 text-slate-400 text-xs font-mono">
                                    No audit trail events matching current filter.
                                </div>
                            ) : (
                                <Timeline
                                    mode="left"
                                    items={filteredLogs.map((log) => ({
                                        color: getActivityColor(log.type),
                                        dot: getActivityIcon(log.type),
                                        children: (
                                            <div className="mb-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">{log.action}</span>
                                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                                        {String(log.type || 'event').replace(/_/g, ' ')}
                                                    </span>
                                                    <span className="text-[11px] font-mono text-slate-400">{log.time}</span>
                                                </div>
                                                <div className="text-xs text-slate-500 mt-0.5">
                                                    Specialist: <strong>{log.user}</strong> • Project: <em>{log.project}</em>
                                                </div>
                                            </div>
                                        ),
                                    }))}
                                />
                            )}
                        </div>
                    )}
                </Card>
            </div>
        </ErrorBoundary>
    );
}
