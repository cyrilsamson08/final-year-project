// ============================================
// Employees & Specialists Directory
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
    Avatar,
} from 'antd';
import {
    SearchOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    HomeOutlined,
    UserOutlined,
    TeamOutlined,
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
    const { employees, addEmployee, updateEmployee, deleteEmployee } = useManagementStore();
    const { projects } = useProjectStore();

    const [searchText, setSearchText] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('all');

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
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

    const handleSave = () => {
        form.validateFields().then((values) => {
            if (editingEmployee) {
                updateEmployee(editingEmployee.id, values);
                message.success('Employee details updated');
            } else {
                const newEmp: Employee = {
                    id: `emp-${Date.now()}`,
                    employeeId: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
                    name: values.name,
                    email: values.email,
                    department: values.department,
                    designation: values.designation,
                    role: values.role || 'researcher',
                    status: values.status || 'active',
                    assignedProjects: values.assignedProjects || [],
                    joinedDate: new Date().toISOString().split('T')[0],
                    phone: values.phone || '+1 (555) 000-1234',
                };
                addEmployee(newEmp);
                message.success('New employee added to roster');
            }
            setIsAddModalOpen(false);
            setEditingEmployee(null);
            form.resetFields();
        });
    };

    const handleOpenEdit = (emp: Employee) => {
        setEditingEmployee(emp);
        form.setFieldsValue(emp);
        setIsAddModalOpen(true);
    };

    const columns: ColumnsType<Employee> = [
        {
            title: 'Employee ID & Name',
            dataIndex: 'name',
            key: 'name',
            render: (name, record) => (
                <div className="flex items-center gap-3">
                    <Avatar style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />}>
                        {name.split(' ').map((n: string) => n[0]).join('')}
                    </Avatar>
                    <div className="flex flex-col">
                        <Text strong>{name}</Text>
                        <Text type="secondary" className="text-xs font-mono">{record.employeeId}</Text>
                    </div>
                </div>
            ),
        },
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            render: (email) => <Text copyable className="text-xs font-mono">{email}</Text>,
        },
        {
            title: 'Department',
            dataIndex: 'department',
            key: 'department',
            render: (dept) => <Tag color="blue">{dept}</Tag>,
        },
        {
            title: 'Designation & Role',
            key: 'designation',
            render: (_, record) => (
                <div>
                    <div>{record.designation}</div>
                    <Tag color="cyan" className="capitalize text-[10px] mt-0.5">{record.role.replace('-', ' ')}</Tag>
                </div>
            ),
        },
        {
            title: 'Assigned Projects',
            dataIndex: 'assignedProjects',
            key: 'assignedProjects',
            render: (assigned: string[]) => (
                <div className="flex flex-wrap gap-1 max-w-xs">
                    {assigned && assigned.length > 0 ? (
                        assigned.map((p, i) => (
                            <Tag key={i} color="geekblue" className="text-[10px]">
                                {p.length > 22 ? `${p.slice(0, 20)}...` : p}
                            </Tag>
                        ))
                    ) : (
                        <Text type="secondary" className="text-xs">None</Text>
                    )}
                </div>
            ),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'active' ? 'success' : status === 'on-leave' ? 'warning' : 'default'} className="capitalize">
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
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleOpenEdit(record)}
                    />
                    <Popconfirm
                        title="Remove Employee"
                        description="Remove this employee from directory?"
                        onConfirm={() => deleteEmployee(record.id)}
                        okText="Yes"
                        cancelText="No"
                    >
                        <Button type="text" danger size="small" icon={<DeleteOutlined />} />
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
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: 'Management' },
                                { title: 'Employees' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Employees & R&D Specialists
                            </Title>
                            <Tag color="blue" className="font-semibold px-2.5 py-0.5">
                                {employees.length} Specialists
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Manage lab engineers, quality control analysts, and assigned research portfolios.
                        </Text>
                    </div>

                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        size="large"
                        onClick={() => {
                            setEditingEmployee(null);
                            form.resetFields();
                            setIsAddModalOpen(true);
                        }}
                        style={{ background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)' }}
                    >
                        Add Specialist
                    </Button>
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Search Query</Text>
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
                        dataSource={filteredEmployees}
                        rowKey="id"
                        pagination={{ pageSize: 10 }}
                        className="overflow-x-auto"
                    />
                </Card>

                {/* Add/Edit Modal */}
                <Modal
                    title={editingEmployee ? 'Edit Specialist Details' : 'Add New R&D Specialist'}
                    open={isAddModalOpen}
                    onOk={handleSave}
                    onCancel={() => {
                        setIsAddModalOpen(false);
                        setEditingEmployee(null);
                    }}
                    okText="Save"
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
