// ============================================
// Project Directory — Full Searchable & Filterable Catalog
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
    Empty,
} from 'antd';
import {
    SearchOutlined,
    PlusOutlined,
    EyeOutlined,
    EditOutlined,
    DeleteOutlined,
    HomeOutlined,
    ReloadOutlined,
    FolderOpenOutlined,
    FilterOutlined,
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import type { ColumnsType } from 'antd/es/table';
import type { Project, Domain, Priority, ProjectStatus } from '@app-types/index';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function ProjectDirectory() {
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const { projects, updateProject, removeProject, resetToMock } = useProjectStore();

    // Filters state
    const [searchText, setSearchText] = useState('');
    const [domainFilter, setDomainFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [priorityFilter, setPriorityFilter] = useState<string>('all');

    // Edit modal state
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editForm] = Form.useForm();

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const matchesSearch =
                searchText.trim() === '' ||
                project.title.toLowerCase().includes(searchText.toLowerCase()) ||
                project.projectId.toLowerCase().includes(searchText.toLowerCase()) ||
                (project.client && project.client.toLowerCase().includes(searchText.toLowerCase())) ||
                (project.engineer && project.engineer.toLowerCase().includes(searchText.toLowerCase())) ||
                (project.department && project.department.toLowerCase().includes(searchText.toLowerCase()));

            const matchesDomain = domainFilter === 'all' || project.domain === domainFilter;
            const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
            const matchesPriority = priorityFilter === 'all' || project.priority === priorityFilter;

            return matchesSearch && matchesDomain && matchesStatus && matchesPriority;
        });
    }, [projects, searchText, domainFilter, statusFilter, priorityFilter]);

    const handleOpenEdit = (record: Project) => {
        setEditingProject(record);
        editForm.setFieldsValue({
            title: record.title,
            client: record.client,
            organization: record.organization,
            engineer: record.engineer,
            department: record.department,
            domain: record.domain,
            priority: record.priority,
            status: record.status,
            description: record.description,
        });
        setIsEditModalOpen(true);
    };

    const handleSaveEdit = () => {
        editForm.validateFields().then((values) => {
            if (editingProject) {
                updateProject(editingProject.id, {
                    ...values,
                    updatedAt: new Date().toISOString(),
                });
                message.success('Project details updated successfully');
                setIsEditModalOpen(false);
                setEditingProject(null);
            }
        });
    };

    const handleDelete = (id: string) => {
        removeProject(id);
        message.success('Project removed from directory');
    };

    const getStatusTag = (status: ProjectStatus) => {
        switch (status) {
            case 'completed':
                return <Tag color="success">Completed</Tag>;
            case 'in-progress':
                return <Tag color="processing">In Progress</Tag>;
            case 'pending':
                return <Tag color="warning">Pending Scan</Tag>;
            case 'draft':
                return <Tag color="default">Draft</Tag>;
            default:
                return <Tag>{status}</Tag>;
        }
    };

    const getPriorityTag = (priority: Priority) => {
        const colors = {
            critical: '#ff4d4f',
            high: '#fa8c16',
            medium: '#faad14',
            low: '#52c41a',
        };
        return <Tag color={colors[priority]} className="capitalize font-semibold">{priority}</Tag>;
    };

    const columns: ColumnsType<Project> = [
        {
            title: 'Project ID & Name',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <div className="flex flex-col cursor-pointer group" onClick={() => navigate(`/app/projects/${record.id}`)}>
                    <Text strong className="group-hover:text-blue-500 transition-colors">
                        {text}
                    </Text>
                    <Text type="secondary" className="text-xs font-mono">
                        {record.projectId}
                    </Text>
                </div>
            ),
        },
        {
            title: 'Domain',
            dataIndex: 'domain',
            key: 'domain',
            render: (domain: Domain) => (
                <Tag color={domain === 'engineering' ? 'blue' : 'purple'} className="capitalize font-medium">
                    {domain} R&D
                </Tag>
            ),
        },
        {
            title: 'Client / Organization',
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
            responsive: ['md'],
        },
        {
            title: 'Lead Engineer',
            dataIndex: 'engineer',
            key: 'engineer',
            render: (engineer, record) => (
                <div>
                    <div>{engineer || 'Unassigned'}</div>
                    {record.department && (
                        <div className="text-xs text-gray-400">{record.department}</div>
                    )}
                </div>
            ),
            responsive: ['lg'],
        },
        {
            title: 'Priority',
            dataIndex: 'priority',
            key: 'priority',
            render: (priority: Priority) => getPriorityTag(priority),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: ProjectStatus) => getStatusTag(status),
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
                        View
                    </Button>
                    <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleOpenEdit(record)}
                    />
                    <Popconfirm
                        title="Delete Project"
                        description="Are you sure you want to remove this project?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Yes"
                        cancelText="No"
                        okButtonProps={{ danger: true }}
                    >
                        <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-10 space-y-6">
                {/* Header & Breadcrumb */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: 'Project Directory' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Project Directory
                            </Title>
                            <Tag color="blue" className="font-semibold px-2.5 py-0.5">
                                {projects.length} Total Projects
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Complete catalog of active R&D specimen inspections, parametric models, and audit logs.
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            icon={<ReloadOutlined />}
                            onClick={() => {
                                resetToMock();
                                message.info('Reset projects to default demo dataset');
                            }}
                        >
                            Reset Demo Data
                        </Button>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="large"
                            onClick={() => navigate('/app/projects/new')}
                            style={{ background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)' }}
                        >
                            Create New Project
                        </Button>
                    </Space>
                </div>

                {/* Filter & Search Bar */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 16,
                    }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Search Query</Text>
                            <Input
                                placeholder="Search by name, ID, client, engineer..."
                                prefix={<SearchOutlined className="text-gray-400" />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                allowClear
                            />
                        </div>

                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Domain Filter</Text>
                            <Select
                                value={domainFilter}
                                onChange={setDomainFilter}
                                className="w-full"
                                options={[
                                    { value: 'all', label: 'All Domains' },
                                    { value: 'engineering', label: 'Engineering R&D' },
                                    { value: 'textile', label: 'Textile R&D' },
                                ]}
                            />
                        </div>

                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Status Filter</Text>
                            <Select
                                value={statusFilter}
                                onChange={setStatusFilter}
                                className="w-full"
                                options={[
                                    { value: 'all', label: 'All Statuses' },
                                    { value: 'in-progress', label: 'In Progress' },
                                    { value: 'completed', label: 'Completed' },
                                    { value: 'pending', label: 'Pending' },
                                    { value: 'draft', label: 'Draft' },
                                ]}
                            />
                        </div>

                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Priority Filter</Text>
                            <Select
                                value={priorityFilter}
                                onChange={setPriorityFilter}
                                className="w-full"
                                options={[
                                    { value: 'all', label: 'All Priorities' },
                                    { value: 'critical', label: 'Critical' },
                                    { value: 'high', label: 'High' },
                                    { value: 'medium', label: 'Medium' },
                                    { value: 'low', label: 'Low' },
                                ]}
                            />
                        </div>
                    </div>
                </Card>

                {/* Projects Table */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 16,
                    }}
                >
                    {filteredProjects.length === 0 ? (
                        <div className="py-12 text-center">
                            <Empty description="No projects match your search/filter criteria." />
                            <Button
                                className="mt-4"
                                onClick={() => {
                                    setSearchText('');
                                    setDomainFilter('all');
                                    setStatusFilter('all');
                                    setPriorityFilter('all');
                                }}
                            >
                                Clear Filters
                            </Button>
                        </div>
                    ) : (
                        <Table
                            columns={columns}
                            dataSource={filteredProjects}
                            rowKey="id"
                            pagination={{ pageSize: 10, showTotal: (total) => `Showing ${total} projects` }}
                            className="overflow-x-auto"
                        />
                    )}
                </Card>

                {/* Edit Project Modal */}
                <Modal
                    title="Edit Project Configuration"
                    open={isEditModalOpen}
                    onOk={handleSaveEdit}
                    onCancel={() => {
                        setIsEditModalOpen(false);
                        setEditingProject(null);
                    }}
                    okText="Save Changes"
                    width={640}
                >
                    <Form form={editForm} layout="vertical" className="mt-4">
                        <Form.Item name="title" label="Project Title" rules={[{ required: true, message: 'Title is required' }]}>
                            <Input />
                        </Form.Item>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Form.Item name="client" label="Client Name">
                                <Input />
                            </Form.Item>
                            <Form.Item name="organization" label="Organization / Lab">
                                <Input />
                            </Form.Item>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Form.Item name="engineer" label="Lead Engineer">
                                <Input />
                            </Form.Item>
                            <Form.Item name="department" label="Department">
                                <Input />
                            </Form.Item>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <Form.Item name="domain" label="Domain">
                                <Select
                                    options={[
                                        { value: 'engineering', label: 'Engineering' },
                                        { value: 'textile', label: 'Textile' },
                                    ]}
                                />
                            </Form.Item>
                            <Form.Item name="priority" label="Priority">
                                <Select
                                    options={[
                                        { value: 'low', label: 'Low' },
                                        { value: 'medium', label: 'Medium' },
                                        { value: 'high', label: 'High' },
                                        { value: 'critical', label: 'Critical' },
                                    ]}
                                />
                            </Form.Item>
                            <Form.Item name="status" label="Status">
                                <Select
                                    options={[
                                        { value: 'draft', label: 'Draft' },
                                        { value: 'in-progress', label: 'In Progress' },
                                        { value: 'completed', label: 'Completed' },
                                        { value: 'pending', label: 'Pending' },
                                    ]}
                                />
                            </Form.Item>
                        </div>

                        <Form.Item name="description" label="Project Description">
                            <TextArea rows={3} />
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
