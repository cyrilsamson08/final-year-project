// ============================================
// Work Logs Management Page — Connected to Firestore
// ============================================
import { useState, useMemo } from 'react';
import {
    Card,
    Table,
    Typography,
    Button,
    Input,
    Select,
    Modal,
    Form,
    Breadcrumb,
    Popconfirm,
    message,
} from 'antd';
import {
    SearchOutlined,
    PlusOutlined,
    DeleteOutlined,
    HomeOutlined,
    SyncOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useManagementStore } from '@store/managementStore';
import { useProjectStore } from '@store/projectStore';
import { useAuthStore } from '@store/authStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import StatCard from '@components/common/StatCard';
import type { ColumnsType } from 'antd/es/table';
import type { WorkLog } from '@app-types/index';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function WorkLogs() {
    const { isDark } = useTheme();
    const { user } = useAuthStore();
    const {
        workLogs,
        isLoadingWorkLogs,
        addWorkLog,
        deleteWorkLog,
        fetchWorkLogs,
        employees,
    } = useManagementStore();
    const { projects } = useProjectStore();

    const [searchText, setSearchText] = useState('');
    const [projectFilter, setProjectFilter] = useState('all');
    const [employeeFilter, setEmployeeFilter] = useState('all');

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [form] = Form.useForm();

    const filteredLogs = useMemo(() => {
        return workLogs.filter((log) => {
            const matchesSearch =
                searchText.trim() === '' ||
                log.task.toLowerCase().includes(searchText.toLowerCase()) ||
                log.description.toLowerCase().includes(searchText.toLowerCase()) ||
                log.employeeName.toLowerCase().includes(searchText.toLowerCase()) ||
                log.projectTitle.toLowerCase().includes(searchText.toLowerCase());

            const matchesProject = projectFilter === 'all' || log.projectId === projectFilter;
            const matchesEmployee = employeeFilter === 'all' || log.employeeName === employeeFilter;

            return matchesSearch && matchesProject && matchesEmployee;
        });
    }, [workLogs, searchText, projectFilter, employeeFilter]);

    const totalHours = useMemo(() => {
        return workLogs.reduce((sum, log) => sum + (Number(log.hours) || 0), 0);
    }, [workLogs]);

    const handleCreateLog = async () => {
        try {
            const values = await form.validateFields();
            setIsSaving(true);

            const targetProject = projects.find((p) => p.id === values.projectId);
            const targetEmployee = employees.find((e) => e.name === values.employeeName);

            const newLogPayload: Partial<WorkLog> = {
                employeeId: targetEmployee?.employeeId || 'EMP-1001',
                employeeName: values.employeeName,
                projectId: values.projectId,
                projectTitle: targetProject?.title || 'General R&D Task',
                date: values.date || new Date().toISOString().split('T')[0],
                startTime: values.startTime || '09:00',
                endTime: values.endTime || '13:00',
                hours: parseFloat(values.hours) || 4.0,
                task: values.task,
                description: values.description || '',
                status: values.status || 'approved',
            };

            await addWorkLog(newLogPayload, user?.uid);

            message.success('Work log created and synced to Firestore!');
            setIsAddModalOpen(false);
            form.resetFields();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to save work log';
            message.error(msg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteWorkLog(id);
            message.success('Work log removed from Firestore');
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to delete work log';
            message.error(msg);
        }
    };

    const columns: ColumnsType<WorkLog> = [
        {
            title: 'DATE',
            dataIndex: 'date',
            key: 'date',
            render: (date) => <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{date}</span>,
        },
        {
            title: 'SPECIALIST',
            dataIndex: 'employeeName',
            key: 'employeeName',
            render: (name) => <span className="font-semibold text-slate-900 dark:text-slate-100">{name}</span>,
        },
        {
            title: 'PROJECT',
            dataIndex: 'projectTitle',
            key: 'projectTitle',
            render: (title, record) => (
                <Link to={`/app/projects/${record.projectId}`} className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-xs">
                    {title}
                </Link>
            ),
        },
        {
            title: 'DURATION',
            dataIndex: 'hours',
            key: 'hours',
            render: (hours, record) => (
                <div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        {hours} HRS
                    </span>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">{record.startTime} - {record.endTime}</div>
                </div>
            ),
        },
        {
            title: 'TASK & DESCRIPTION',
            key: 'task',
            render: (_, record) => (
                <div>
                    <div className="font-medium text-xs text-slate-800 dark:text-slate-200">{record.task}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{record.description}</div>
                </div>
            ),
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${
                    status === 'approved'
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : status === 'submitted'
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                }`}>
                    {String(status || 'SUBMITTED').toUpperCase()}
                </span>
            ),
        },
        {
            title: 'ACTIONS',
            key: 'actions',
            align: 'right',
            fixed: 'right',
            width: 130,
            render: (_, record) => (
                <Popconfirm
                    title="Delete Log"
                    description="Are you sure you want to delete this log entry from Firestore?"
                    onConfirm={() => handleDelete(record.id)}
                    okText="Yes"
                    cancelText="No"
                >
                    <Button type="text" danger size="small" icon={<DeleteOutlined />} aria-label={`Delete work log for ${record.task}`} />
                </Popconfirm>
            ),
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
                                { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Work Logs</span> },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
                                Engineering Work Logs
                            </Title>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {totalHours.toFixed(1)} TOTAL HOURS
                            </span>
                        </div>
                        <Text type="secondary" className="text-sm mt-1 block">
                            Track engineering inspection hours, research procedures, and team allocation per project.
                        </Text>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            icon={<SyncOutlined spin={isLoadingWorkLogs} />}
                            size="middle"
                            onClick={() => fetchWorkLogs()}
                            className="font-medium text-xs rounded"
                        >
                            Sync Cloud
                        </Button>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="middle"
                            className="font-medium text-xs rounded"
                            onClick={() => {
                                form.resetFields();
                                setIsAddModalOpen(true);
                            }}
                        >
                            Log Project Work
                        </Button>
                    </div>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <StatCard
                        title="Total Logged Hours"
                        value={`${totalHours.toFixed(1)} hrs`}
                        color="#1677ff"
                        icon="clock"
                        change="+12.5 hrs"
                        trend="up"
                    />
                    <StatCard
                        title="Total Work Entries"
                        value={workLogs.length}
                        color="#52c41a"
                        icon="folder"
                        change="All Synchronized"
                        trend="up"
                    />
                    <StatCard
                        title="Active Projects Logged"
                        value={new Set(workLogs.map((w) => w.projectId)).size}
                        color="#fa8c16"
                        icon="appstore"
                        change="Active"
                        trend="up"
                    />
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
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block font-mono">SEARCH QUERY</Text>
                            <Input
                                placeholder="Search tasks, descriptions..."
                                prefix={<SearchOutlined className="text-gray-400" />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                allowClear
                            />
                        </div>
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Project Filter</Text>
                            <Select
                                value={projectFilter}
                                onChange={setProjectFilter}
                                className="w-full"
                                options={[
                                    { value: 'all', label: 'All Projects' },
                                    ...projects.map((p) => ({ value: p.id, label: p.title })),
                                ]}
                            />
                        </div>
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Employee Filter</Text>
                            <Select
                                value={employeeFilter}
                                onChange={setEmployeeFilter}
                                className="w-full"
                                options={[
                                    { value: 'all', label: 'All Specialists' },
                                    ...employees.map((e) => ({ value: e.name, label: e.name })),
                                ]}
                            />
                        </div>
                    </div>
                </Card>

                {/* Table */}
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
                        dataSource={filteredLogs}
                        rowKey="id"
                        loading={isLoadingWorkLogs}
                        pagination={{ pageSize: 10 }}
                        scroll={{ x: 'max-content' }}
                        className="overflow-x-auto"
                    />
                </Card>

                {/* Add Work Log Modal */}
                <Modal
                    title="Log Project Work Time"
                    open={isAddModalOpen}
                    onOk={handleCreateLog}
                    confirmLoading={isSaving}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        form.resetFields();
                    }}
                    okText="Submit to Firestore"
                    destroyOnClose={true}
                >
                    <Form form={form} layout="vertical" className="mt-4">
                        <Form.Item
                            name="projectId"
                            label="Associated Project"
                            rules={[{ required: true, message: 'Please select an associated project' }]}
                        >
                            <Select
                                placeholder="Select project"
                                options={projects.map((p) => ({ value: p.id, label: `${p.projectId} - ${p.title}` }))}
                            />
                        </Form.Item>

                        <Form.Item
                            name="employeeName"
                            label="Employee / Specialist"
                            rules={[{ required: true, message: 'Please select an employee' }]}
                        >
                            <Select
                                placeholder="Select employee"
                                options={employees.map((e) => ({ value: e.name, label: `${e.name} (${e.department})` }))}
                            />
                        </Form.Item>

                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="date" label="Date" initialValue={new Date().toISOString().split('T')[0]} rules={[{ required: true }]}>
                                <Input type="date" />
                            </Form.Item>
                            <Form.Item name="hours" label="Hours" initialValue="4.0" rules={[{ required: true }]}>
                                <Input type="number" step="0.5" />
                            </Form.Item>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="startTime" label="Start Time" initialValue="09:00">
                                <Input type="time" />
                            </Form.Item>
                            <Form.Item name="endTime" label="End Time" initialValue="13:00">
                                <Input type="time" />
                            </Form.Item>
                        </div>

                        <Form.Item name="task" label="Task Title" rules={[{ required: true, message: 'Task title is required' }]}>
                            <Input placeholder="e.g. LiDAR point cloud sensor synchronization" />
                        </Form.Item>

                        <Form.Item name="description" label="Description & Notes">
                            <TextArea rows={3} placeholder="Technical methodology, findings, and deviations..." />
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
