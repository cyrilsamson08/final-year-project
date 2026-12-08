// ============================================
// Employees & Specialists Directory
// ============================================
import { useState, useMemo } from 'react';
import {
    Card,
    Table,
    Typography,
    Button,
    Input,
    Select,
    Space,
    Modal,
    Form,
    Breadcrumb,
    Popconfirm,
    message,
    Avatar,
} from 'antd';
import {
    SearchOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    HomeOutlined,
    UserOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useManagementStore } from '@store/managementStore';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import type { ColumnsType } from 'antd/es/table';
import type { Employee } from '@app-types/index';

const { Title, Text } = Typography;

export default function Employees() {
    const { isDark } = useTheme();
    const { employees, isLoadingEmployees, addEmployee, updateEmployee, deleteEmployee } = useManagementStore();
    const { projects } = useProjectStore();

    const [searchText, setSearchText] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('all');

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [form] = Form.useForm();

    const filteredEmployees = useMemo(() => {
        return employees.filter((emp) => {
            const matchesSearch =
                searchText.trim() === '' ||
                emp.name.toLowerCase().includes(searchText.toLowerCase()) ||
                emp.employeeId.toLowerCase().includes(searchText.toLowerCase()) ||
                emp.email.toLowerCase().includes(searchText.toLowerCase()) ||
                emp.designation.toLowerCase().includes(searchText.toLowerCase());

            const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;

            return matchesSearch && matchesDept;
        });
    }, [employees, searchText, departmentFilter]);

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            setIsSaving(true);
            if (editingEmployee) {
                await updateEmployee(editingEmployee.id, values);
                message.success('Specialist details updated in Firestore');
            } else {
                await addEmployee({
                    name: values.name.trim(),
                    email: values.email.trim(),
                    department: values.department,
                    designation: values.designation.trim(),
                    role: values.role || 'researcher',
                    status: values.status || 'active',
                    assignedProjects: values.assignedProjects || [],
                    phone: values.phone || '+1 (555) 000-1234',
                });
                message.success('New specialist added to Firestore roster');
            }
            setIsAddModalOpen(false);
            setEditingEmployee(null);
            form.resetFields();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Validation or save failed';
            message.error(msg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteEmployee(id);
            message.success('Specialist removed from Firestore roster');
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to delete specialist';
            message.error(msg);
        }
    };

    const handleOpenEdit = (emp: Employee) => {
        setEditingEmployee(emp);
        form.setFieldsValue(emp);
        setIsAddModalOpen(true);
    };

    const columns: ColumnsType<Employee> = [
        {
            title: 'SPECIALIST & ID',
            dataIndex: 'name',
            key: 'name',
            render: (name, record) => (
                <div className="flex items-center gap-3">
                    <Avatar className="bg-blue-600 text-white font-mono text-xs font-semibold rounded" icon={<UserOutlined />}>
                        {name.split(' ').map((n: string) => n[0]).join('')}
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">{name}</span>
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{record.employeeId}</span>
                    </div>
                </div>
            ),
        },
        {
            title: 'EMAIL',
            dataIndex: 'email',
            key: 'email',
            render: (email) => <span className="text-xs font-mono text-slate-600 dark:text-slate-400">{email}</span>,
        },
        {
            title: 'DEPARTMENT',
            dataIndex: 'department',
            key: 'department',
            render: (dept) => (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {dept}
                </span>
            ),
        },
        {
            title: 'DESIGNATION & ROLE',
            key: 'designation',
            render: (_, record) => (
                <div>
                    <div className="text-xs font-medium text-slate-800 dark:text-slate-200">{record.designation}</div>
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 mt-0.5">
                        {record.role.replace('-', ' ')}
                    </span>
                </div>
            ),
        },
        {
            title: 'ASSIGNED PROJECTS',
            dataIndex: 'assignedProjects',
            key: 'assignedProjects',
            render: (assigned: string[]) => (
                <div className="flex flex-wrap gap-1 max-w-xs">
                    {assigned && assigned.length > 0 ? (
                        assigned.map((p, i) => (
                            <span key={i} className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                {p.length > 22 ? `${p.slice(0, 20)}...` : p}
                            </span>
                        ))
                    ) : (
                        <span className="text-xs text-slate-400 font-mono">None</span>
                    )}
                </div>
            ),
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${
                    status === 'active'
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : status === 'on-leave'
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}>
                    {status.replace('-', ' ').toUpperCase()}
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
                <Space size="small">
                    <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined className="text-slate-500 hover:text-blue-600" />}
                        aria-label={`Edit specialist ${record.name}`}
                        onClick={() => handleOpenEdit(record)}
                    />
                    <Popconfirm
                        title="Remove Specialist"
                        description="Remove this specialist from active roster?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button type="text" danger size="small" icon={<DeleteOutlined />} aria-label={`Delete specialist ${record.name}`} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const departments = ['Mechanical Engineering', 'Materials Science', 'Textile Technology', 'Quality Control', 'Powertrain R&D', 'Textile Testing'];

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
                                { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Specialists Roster</span> },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
                                Specialists & Engineering Roster
                            </Title>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {employees.length} SPECIALISTS
                            </span>
                        </div>
                        <Text type="secondary" className="text-sm mt-1 block">
                            Manage lab researchers, quality control engineers, and assigned project allocations.
                        </Text>
                    </div>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        size="middle"
                        className="font-medium text-xs rounded"
                        onClick={() => {
                            setEditingEmployee(null);
                            form.resetFields();
                            setIsAddModalOpen(true);
                        }}
                    >
                        Add Specialist
                    </Button>
                </div>

                {/* Filters */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0F1726' : '#ffffff',
                        borderRadius: 8,
                    }}
                    styles={{
                        body: { padding: '16px' }
                    }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block font-mono">SEARCH QUERY</Text>
                            <Input
                                placeholder="Search by name, ID, email, title..."
                                prefix={<SearchOutlined className="text-gray-400" />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                allowClear
                            />
                        </div>
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Department</Text>
                            <Select
                                value={departmentFilter}
                                onChange={setDepartmentFilter}
                                className="w-full"
                                options={[
                                    { value: 'all', label: 'All Departments' },
                                    ...departments.map((d) => ({ value: d, label: d })),
                                ]}
                            />
                        </div>
                    </div>
                </Card>

                {/* Table */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0F1726' : '#ffffff',
                        borderRadius: 8,
                    }}
                    styles={{
                        body: { padding: '16px' }
                    }}
                >
                    <Table
                        columns={columns}
                        dataSource={filteredEmployees}
                        rowKey="id"
                        loading={isLoadingEmployees}
                        pagination={{ pageSize: 10 }}
                        scroll={{ x: 'max-content' }}
                    />
                </Card>

                {/* Add/Edit Modal */}
                <Modal
                    title={editingEmployee ? 'Edit Specialist Details' : 'Add New R&D Specialist'}
                    open={isAddModalOpen}
                    confirmLoading={isSaving}
                    onOk={handleSave}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setEditingEmployee(null);
                        form.resetFields();
                    }}
                    okText="Save"
                    destroyOnClose={true}
                >
                    <Form form={form} layout="vertical" className="mt-4">
                        <Form.Item name="name" label="Full Name" rules={[{ required: true, message: 'Name is required' }]}>
                            <Input placeholder="e.g. Dr. Jane Smith" />
                        </Form.Item>
                        <Form.Item name="email" label="Work Email" rules={[{ required: true, type: 'email' }]}>
                            <Input placeholder="jane.smith@ivd-aps.rnd.org" />
                        </Form.Item>
                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="department" label="Department" rules={[{ required: true }]}>
                                <Select options={departments.map((d) => ({ value: d, label: d }))} />
                            </Form.Item>
                            <Form.Item name="designation" label="Designation" rules={[{ required: true }]}>
                                <Input placeholder="e.g. Senior Researcher" />
                            </Form.Item>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="role" label="Role" initialValue="researcher">
                                <Select
                                    options={[
                                        { value: 'lead-engineer', label: 'Lead Engineer' },
                                        { value: 'researcher', label: 'Researcher' },
                                        { value: 'qc-inspector', label: 'QC Inspector' },
                                        { value: 'cad-specialist', label: 'CAD Specialist' },
                                        { value: 'viewer', label: 'Viewer' },
                                    ]}
                                />
                            </Form.Item>
                            <Form.Item name="status" label="Status" initialValue="active">
                                <Select
                                    options={[
                                        { value: 'active', label: 'Active' },
                                        { value: 'on-leave', label: 'On Leave' },
                                        { value: 'inactive', label: 'Inactive' },
                                    ]}
                                />
                            </Form.Item>
                        </div>
                        <Form.Item name="assignedProjects" label="Assigned Projects">
                            <Select
                                mode="multiple"
                                placeholder="Select assigned projects"
                                options={projects.map((p) => ({ value: p.title, label: p.title }))}
                            />
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
