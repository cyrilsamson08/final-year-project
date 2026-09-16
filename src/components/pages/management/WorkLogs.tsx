// ============================================
// Work Logs Management Page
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
    Modal,
    Form,
    Breadcrumb,
    Popconfirm,
    message,
    Row,
    Col,
    Statistic,
} from 'antd';
import {
    SearchOutlined,
    PlusOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    DeleteOutlined,
    HomeOutlined,
    FilterOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useManagementStore } from '@store/managementStore';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import StatCard from '@components/common/StatCard';
import type { ColumnsType } from 'antd/es/table';
import type { WorkLog } from '@app-types/index';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function WorkLogs() {
    const { isDark } = useTheme();
    const { workLogs, addWorkLog, deleteWorkLog, employees, addActivityLog } = useManagementStore();
    const { projects } = useProjectStore();

    const [searchText, setSearchText] = useState('');
    const [projectFilter, setProjectFilter] = useState('all');
    const [employeeFilter, setEmployeeFilter] = useState('all');

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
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
        return workLogs.reduce((sum, log) => sum + (log.hours || 0), 0);
    }, [workLogs]);

    const handleCreateLog = () => {
        form.validateFields().then((values) => {
            const targetProject = projects.find((p) => p.id === values.projectId);
            const targetEmployee = employees.find((e) => e.name === values.employeeName);

            const newLog: WorkLog = {
                id: `wl-${Date.now()}`,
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
                createdAt: new Date().toISOString(),
            };

            addWorkLog(newLog);

            addActivityLog({
                id: `act-${Date.now()}`,
                user: newLog.employeeName,
                action: `Logged ${newLog.hours}h work`,
                project: newLog.projectTitle,
                projectId: newLog.projectId,
                type: 'work_logged',
                time: 'Just now',
                timestamp: new Date().toISOString(),
            });

            message.success('Work log created and linked to project!');
            setIsAddModalOpen(false);
            form.resetFields();
        });
    };

    const columns: ColumnsType<WorkLog> = [
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            render: (date) => <span className="font-mono text-xs">{date}</span>,
        },
        {
            title: 'Employee',
            dataIndex: 'employeeName',
            key: 'employeeName',
            render: (name) => <Text strong>{name}</Text>,
        },
        {
            title: 'Associated Project',
            dataIndex: 'projectTitle',
            key: 'projectTitle',
            render: (title, record) => (
                <Link to={`/app/projects/${record.projectId}`} className="text-blue-500 hover:underline">
                    {title}
                </Link>
            ),
        },
        {
            title: 'Hours',
            dataIndex: 'hours',
            key: 'hours',
            render: (hours, record) => (
                <div>
                    <Tag color="blue" className="font-semibold">{hours} hrs</Tag>
                    <div className="text-[10px] text-gray-400 mt-0.5">{record.startTime} - {record.endTime}</div>
                </div>
            ),
        },
        {
            title: 'Task & Description',
            key: 'task',
            render: (_, record) => (
                <div>
                    <div className="font-medium text-sm">{record.task}</div>
                    <div className="text-xs text-gray-400 line-clamp-1">{record.description}</div>
                </div>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'approved' ? 'success' : status === 'submitted' ? 'processing' : 'warning'} className="capitalize">
                    {status}
                </Tag>
            ),
        },
        {
            title: 'Actions',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Popconfirm
                    title="Delete Log"
                    description="Are you sure you want to delete this log entry?"
                    onConfirm={() => {
                        deleteWorkLog(record.id);
                        message.success('Work log removed');
                    }}
                    okText="Yes"
                    cancelText="No"
                >
                    <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                </Popconfirm>
            ),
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
                                { title: 'Work Logs' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                R&D Work Logs
                            </Title>
                            <Tag color="blue" className="font-semibold px-2.5 py-0.5">
                                {totalHours.toFixed(1)} Total Logged Hours
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Track engineering inspection hours, research procedures, and team allocation per project.
                        </Text>
                    </div>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        size="large"
                        onClick={() => {
                            form.resetFields();
                            setIsAddModalOpen(true);
                        }}
                        style={{ background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)' }}
                    >
                        Log Project Work
                    </Button>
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
                        change="All Approved"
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
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 16,
                    }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Search Query</Text>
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
                        pagination={{ pageSize: 10 }}
                        className="overflow-x-auto"
                    />
                </Card>

                {/* Add Work Log Modal */}
                <Modal
                    title="Log Project Work Time"
                    open={isAddModalOpen}
                    onOk={handleCreateLog}
                    onCancel={() => setIsAddModalOpen(false)}
                    okText="Submit Log"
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
