// ============================================
// Project Directory — Full Searchable & Filterable Catalog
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
    const { projects, isLoading, error, updateProject, removeProject, fetchProjects } = useProjectStore();

    // Filters state
    const [searchText, setSearchText] = useState('');
    const [domainFilter, setDomainFilter] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [priorityFilter, setPriorityFilter] = useState<string>('all');

    // Edit modal state
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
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

    const handleSaveEdit = async () => {
        try {
            const values = await editForm.validateFields();
            if (editingProject) {
                setIsSaving(true);
                await updateProject(editingProject.id, values);
                message.success('Project details updated in Firestore');
                setIsEditModalOpen(false);
                setEditingProject(null);
            }
        } catch (err: unknown) {
            const errorMsg = err instanceof Error ? err.message : 'Validation failed';
            message.error(errorMsg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await removeProject(id);
            message.success('Project removed from Firestore directory');
        } catch (err: unknown) {
            const errorMsg = err instanceof Error ? err.message : 'Failed to delete project';
            message.error(errorMsg);
        }
    };

    const renderStatusBadge = (status: ProjectStatus) => {
        switch (status) {
            case 'completed':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        COMPLETED
                    </span>
                );
            case 'in-progress':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                        IN PROGRESS
                    </span>
                );
            case 'pending':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                        PENDING
                    </span>
                );
            case 'draft':
            default:
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
                        DRAFT
                    </span>
                );
        }
    };

    const renderPriorityBadge = (priority: Priority) => {
        switch (priority) {
            case 'critical':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                        CRITICAL
                    </span>
                );
            case 'high':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400 border border-orange-200 dark:border-orange-800">
                        HIGH
                    </span>
                );
            case 'medium':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                        MEDIUM
                    </span>
                );
            case 'low':
            default:
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
                        LOW
                    </span>
                );
        }
    };

    const columns: ColumnsType<Project> = [
        {
            title: 'Project ID & Title',
            dataIndex: 'title',
            key: 'title',
            render: (text, record) => (
                <div className="flex flex-col cursor-pointer py-0.5" onClick={() => navigate(`/app/projects/${record.id}`)}>
                    <Text strong className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {text}
                    </Text>
                    <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
                        {record.projectId || `PRJ-${record.id.slice(0, 6).toUpperCase()}`}
                    </span>
                </div>
            ),
        },
        {
            title: 'Domain',
            dataIndex: 'domain',
            key: 'domain',
            render: (domain: Domain) => (
                <span className={`inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                    domain === 'engineering'
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900'
                        : 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-900'
                }`}>
                    {domain === 'engineering' ? 'ENGINEERING' : 'TEXTILE'}
                </span>
            ),
        },
        {
            title: 'Client / Org',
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
            title: 'Lead Engineer',
            dataIndex: 'engineer',
            key: 'engineer',
            render: (engineer, record) => (
                <div className="text-xs">
                    <div className="font-medium text-slate-700 dark:text-slate-300">{engineer || 'Unassigned'}</div>
                    {record.department && (
                        <div className="text-[11px] text-slate-400 font-mono">{record.department}</div>
                    )}
                </div>
            ),
            responsive: ['lg'],
        },
        {
            title: 'Priority',
            dataIndex: 'priority',
            key: 'priority',
            render: (priority: Priority) => renderPriorityBadge(priority),
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: ProjectStatus) => renderStatusBadge(status),
        },
        {
            title: 'Actions',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Space size="small">
                    <Button
                        type="default"
                        size="small"
                        icon={<EyeOutlined />}
                        aria-label={`View details for ${record.title}`}
                        className="text-xs border-slate-200 dark:border-slate-700"
                        onClick={() => navigate(`/app/projects/${record.id}`)}
                    >
                        View
                    </Button>
                    <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined className="text-slate-500" />}
                        aria-label={`Edit project ${record.title}`}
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
                        <Button type="text" danger size="small" icon={<DeleteOutlined />} aria-label={`Delete project ${record.title}`} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-8 space-y-5">
                {/* Header & Breadcrumb */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app" className="text-slate-500"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <span className="font-semibold text-slate-700 dark:text-slate-300">Project Directory</span> },
                            ]}
                            className="mb-1.5 text-xs"
                        />
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <Title level={3} style={{ margin: 0, fontWeight: 700, fontSize: '20px' }} className="text-slate-900 dark:text-slate-100">
                                Project Directory
                            </Title>
                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                                {projects.length} PROJECTS
                            </span>
                        </div>
                        <Text type="secondary" className="text-xs text-slate-500 dark:text-slate-400">
                            Active manufacturing inspection projects, parametric models, and compliance dossiers
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            icon={<ReloadOutlined />}
                            size="middle"
                            loading={isLoading}
                            onClick={async () => {
                                await fetchProjects();
                                message.success('Project directory refreshed from Firestore');
                            }}
                            className="text-xs"
                        >
                            Refresh
                        </Button>
                        <Button
                            type="primary"
                            icon={<PlusOutlined />}
                            size="middle"
                            onClick={() => navigate('/app/projects/new')}
                            className="bg-blue-600 hover:bg-blue-700 text-xs font-medium"
                        >
                            Create New Project
                        </Button>
                    </Space>
                </div>

                {/* Filter & Search Bar */}
                <Card
                    bordered={false}
                    style={{
                        borderRadius: 8,
                        background: isDark ? '#0F1726' : '#ffffff',
                        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                    styles={{ body: { padding: '16px 18px' } }}
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                            <Text type="secondary" className="text-[11px] uppercase font-semibold text-slate-400 block mb-1">Search Directory</Text>
                            <Input
                                placeholder="Search by name, ID, engineer..."
                                prefix={<SearchOutlined className="text-slate-400" />}
                                value={searchText}
                                onChange={(e) => setSearchText(e.target.value)}
                                allowClear
                                size="middle"
                                style={{ borderRadius: 6 }}
                            />
                        </div>

                        <div>
                            <Text type="secondary" className="text-[11px] uppercase font-semibold text-slate-400 block mb-1">Domain</Text>
                            <Select
                                value={domainFilter}
                                onChange={setDomainFilter}
                                className="w-full"
                                size="middle"
                                options={[
                                    { value: 'all', label: 'All Domains' },
                                    { value: 'engineering', label: 'Engineering R&D' },
                                    { value: 'textile', label: 'Textile R&D' },
                                ]}
                            />
                        </div>

                        <div>
                            <Text type="secondary" className="text-[11px] uppercase font-semibold text-slate-400 block mb-1">Status</Text>
                            <Select
                                value={statusFilter}
                                onChange={setStatusFilter}
                                className="w-full"
                                size="middle"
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
                            <Text type="secondary" className="text-[11px] uppercase font-semibold text-slate-400 block mb-1">Priority</Text>
                            <Select
                                value={priorityFilter}
                                onChange={setPriorityFilter}
                                className="w-full"
                                size="middle"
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
                    style={{
                        borderRadius: 8,
                        background: isDark ? '#0F1726' : '#ffffff',
                        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                    styles={{ body: { padding: '16px 0 0 0' } }}
                >
                    {filteredProjects.length === 0 && !isLoading ? (
                        <div className="py-12 text-center">
                            <Empty description={projects.length === 0 ? "No projects found in Firestore. Create your first project!" : "No projects match your search/filter criteria."} />
                            {projects.length === 0 ? (
                                <Button
                                    type="primary"
                                    className="mt-4 bg-blue-600"
                                    onClick={() => navigate('/app/projects/new')}
                                >
                                    Create First Project
                                </Button>
                            ) : (
                                <Button
                                    className="mt-4"
                                    size="small"
                                    onClick={() => {
                                        setSearchText('');
                                        setDomainFilter('all');
                                        setStatusFilter('all');
                                        setPriorityFilter('all');
                                    }}
                                >
                                    Clear Filters
                                </Button>
                            )}
                        </div>
                    ) : (
                        <Table
                            columns={columns}
                            dataSource={filteredProjects}
                            rowKey="id"
                            loading={isLoading}
                            pagination={{ pageSize: 10, showTotal: (total) => `Showing ${total} projects` }}
                            className="overflow-x-auto"
                            size="middle"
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
                        editForm.resetFields();
                    }}
                    okText="Save Changes"
                    width={640}
                    destroyOnClose={true}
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

