// ============================================
// Admin Portal Dashboard — Connected to Firestore Users & RBAC
// ============================================
import { useState, useEffect, useMemo } from 'react';
import {
    Card,
    Typography,
    Tabs,
    Tag,
    Button,
    Breadcrumb,
    Space,
    Table,
    Modal,
    Form,
    Select,
    Input,
    message,
    Alert,
} from 'antd';
import {
    HomeOutlined,
    SafetyOutlined,
    UserOutlined,
    TeamOutlined,
    ProjectOutlined,
    ClockCircleOutlined,
    HistoryOutlined,
    SettingOutlined,
    DashboardOutlined,
    CheckCircleOutlined,
    EditOutlined,
    SyncOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import { useManagementStore } from '@store/managementStore';
import { useAuthStore } from '@store/authStore';
import { userService } from '@services/userService';
import { activityLogService } from '@services/activityLogService';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { APP_SHORT_NAME } from '@constants/index';
import type { ColumnsType } from 'antd/es/table';
import type { User } from '@app-types/index';

const { Title, Text } = Typography;

export default function AdminPortal() {
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const { projects } = useProjectStore();
    const { employees, workLogs, activityLogs } = useManagementStore();
    const { user: currentUser } = useAuthStore();

    const [activeTab, setActiveTab] = useState('overview');
    const [users, setUsers] = useState<User[]>([]);
    const [isLoadingUsers, setIsLoadingUsers] = useState(true);
    const [userError, setUserError] = useState<string | null>(null);

    // Edit User Modal
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [form] = Form.useForm();

    // Subscribe to Firestore users collection in real-time
    useEffect(() => {
        setIsLoadingUsers(true);
        setUserError(null);

        const unsubscribe = userService.subscribeUsers(
            (fetchedUsers) => {
                setUsers(fetchedUsers);
                setIsLoadingUsers(false);
                setUserError(null);
            },
            (error) => {
                console.error('Failed to load users from Firestore:', error);
                setUserError(error.message || 'Permission denied or failed to load users.');
                setIsLoadingUsers(false);
            }
        );

        return () => {
            unsubscribe();
        };
    }, []);

    const fetchUsersManual = async () => {
        setIsLoadingUsers(true);
        setUserError(null);
        try {
            const fetched = await userService.getUsers();
            setUsers(fetched);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch users';
            setUserError(msg);
        } finally {
            setIsLoadingUsers(false);
        }
    };

    const totalHours = useMemo(() => {
        return workLogs.reduce((sum, log) => sum + (Number(log.hours) || 0), 0);
    }, [workLogs]);

    const systemStats = [
        { title: 'Registered Users', value: users.length, icon: 'team', color: '#1677ff' },
        { title: 'Total R&D Projects', value: projects.length, icon: 'folder', color: '#0958d9' },
        { title: 'Roster Specialists', value: employees.length, icon: 'user', color: '#722ed1' },
        { title: 'Logged Work Hours', value: `${totalHours.toFixed(0)}h`, icon: 'clock', color: '#fa8c16' },
        { title: 'Audit Events', value: activityLogs.length, icon: 'safety', color: '#52c41a' },
        { title: 'AI Pipeline Engine', value: 'Online (Sim)', icon: 'thunderbolt', color: '#13c2c2' },
    ];

    const handleOpenEdit = (userItem: User) => {
        setEditingUser(userItem);
        form.setFieldsValue({
            name: userItem.name,
            email: userItem.email,
            role: userItem.role,
            status: userItem.status || 'ACTIVE',
            department: userItem.department || 'Research & Development',
        });
        setIsEditModalOpen(true);
    };

    const handleSaveUser = async () => {
        if (!editingUser) return;
        try {
            const values = await form.validateFields();
            setIsSaving(true);

            const roleChanged = values.role !== editingUser.role;
            const statusChanged = values.status !== editingUser.status;

            await userService.updateUser(editingUser.id || editingUser.uid || '', {
                name: values.name,
                role: values.role,
                status: values.status,
                department: values.department,
            });

            // Record activity log for audit trail
            if (roleChanged || statusChanged) {
                const changes = [
                    roleChanged ? `Role: ${editingUser.role} → ${values.role}` : '',
                    statusChanged ? `Status: ${editingUser.status} → ${values.status}` : '',
                ].filter(Boolean).join(', ');

                activityLogService.createActivityLog({
                    user: currentUser?.name || 'Administrator',
                    action: `Admin updated user permissions (${changes}) for ${editingUser.email}`,
                    project: 'Access Control',
                    type: 'work_logged',
                    time: 'Just now',
                }, currentUser?.uid).catch((e) => console.warn('Activity log error:', e));
            }

            message.success('User credentials & role updated in Firestore');
            setIsEditModalOpen(false);
            setEditingUser(null);
            form.resetFields();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to update user';
            message.error(msg);
        } finally {
            setIsSaving(false);
        }
    };

    const getRoleColor = (role: string) => {
        const upper = role.toUpperCase();
        if (upper === 'ADMIN') return 'purple';
        if (upper === 'PROJECT_MANAGER') return 'blue';
        if (upper === 'ENGINEER' || upper === 'LEAD_ENGINEER') return 'cyan';
        return 'geekblue';
    };

    const columns: ColumnsType<User> = [
        {
            title: 'USER NAME',
            dataIndex: 'name',
            key: 'name',
            render: (name, record) => (
                <div className="flex flex-col">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs">{name}</span>
                    <span className="text-[11px] text-slate-400 font-mono">{record.department || 'R&D Department'}</span>
                </div>
            ),
        },
        {
            title: 'EMAIL',
            dataIndex: 'email',
            key: 'email',
            render: (e) => <span className="font-mono text-xs text-slate-600 dark:text-slate-400">{e}</span>,
        },
        {
            title: 'ACCESS ROLE',
            dataIndex: 'role',
            key: 'role',
            render: (role: string) => (
                <Tag color={getRoleColor(role)} className="font-mono text-[11px] uppercase font-semibold">
                    {role}
                </Tag>
            ),
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${
                    status?.toUpperCase() === 'ACTIVE'
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800'
                }`}>
                    {status?.toUpperCase() || 'ACTIVE'}
                </span>
            ),
        },
        {
            title: 'CREATED DATE',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (d) => <span className="text-xs font-mono text-slate-500">{d ? d.slice(0, 10) : '2026-09-20'}</span>,
        },
        {
            title: 'ACTIONS',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Space size="small">
                    <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined className="text-slate-500 hover:text-blue-600" />}
                        aria-label={`Edit role and permissions for ${record.name}`}
                        onClick={() => handleOpenEdit(record)}
                    >
                        Edit Role
                    </Button>
                </Space>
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
                                { title: 'Administration' },
                                { title: 'Admin Portal' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                {APP_SHORT_NAME} Enterprise Admin Portal
                            </Title>
                            <Tag color="purple" className="font-semibold px-2.5 py-0.5">
                                Administrator Control
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Platform oversight, specialist allocations, system audits, and global configuration.
                        </Text>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            icon={<SyncOutlined spin={isLoadingUsers} />}
                            size="middle"
                            onClick={fetchUsersManual}
                            className="font-medium text-xs rounded"
                        >
                            Sync Cloud
                        </Button>
                        <Tag color="green" icon={<CheckCircleOutlined />}>Platform Active</Tag>
                        <Tag color="purple">Role: {String(currentUser?.role || 'ADMIN').toUpperCase()}</Tag>
                    </div>
                </div>

                {/* Industrial Notice Banner */}
                <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 flex items-start gap-3">
                    <SafetyOutlined className="text-blue-600 dark:text-blue-400 mt-0.5 text-base flex-shrink-0" />
                    <div>
                        <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                            Enterprise Administrative Console (R&D System Oversight)
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                            Administrative hub for monitoring domain modules, specialist role assignments, work logs, and immutable audit trails.
                        </div>
                    </div>
                </div>

                {/* System Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {systemStats.map((st, i) => (
                        <Card
                            key={i}
                            bordered
                            className="text-center shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                            style={{
                                background: isDark ? '#0F1726' : '#ffffff',
                                borderRadius: 8,
                            }}
                            styles={{ body: { padding: '16px 8px' } }}
                        >
                            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">{st.title}</span>
                            <div className="text-xl font-bold font-mono mt-1" style={{ color: st.color }}>
                                {st.value}
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Error Banner if Firestore failed */}
                {userError && (
                    <Alert
                        type="error"
                        message="Firestore Connection Error"
                        description={userError}
                        showIcon
                        closable
                    />
                )}

                {/* Admin Tabs */}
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
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        type="card"
                        className="font-mono text-xs"
                        items={[
                            {
                                key: 'overview',
                                label: 'System Overview',
                                icon: <DashboardOutlined />,
                                children: (
                                    <div className="space-y-6 pt-2 font-sans">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/50 dark:bg-slate-900/30">
                                                <Title level={5} style={{ margin: 0, fontWeight: 700 }}>System Health & Pipeline Engines</Title>
                                                <div className="space-y-2 text-xs font-mono">
                                                    <div className="flex justify-between items-center py-1 border-b border-slate-200/50 dark:border-slate-800/50">
                                                        <span className="text-slate-700 dark:text-slate-300">OpenCV Edge Detection Kernel</span>
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">OPERATIONAL</span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-1 border-b border-slate-200/50 dark:border-slate-800/50">
                                                        <span className="text-slate-700 dark:text-slate-300">Gemini Reasoning API</span>
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">ONLINE</span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-1 border-b border-slate-200/50 dark:border-slate-800/50">
                                                        <span className="text-slate-700 dark:text-slate-300">Three.js WebGL CAD Engine</span>
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">ACTIVE</span>
                                                    </div>
                                                    <div className="flex justify-between items-center py-1">
                                                        <span className="text-slate-700 dark:text-slate-300">Firestore Cloud Database</span>
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">SYNCHRONIZED</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/50 dark:bg-slate-900/30">
                                                <Title level={5} style={{ margin: 0, fontWeight: 700 }}>Quick Administrative Launchers</Title>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <Button onClick={() => navigate('/app/employees')} icon={<TeamOutlined />} className="text-xs font-medium rounded border-slate-300 dark:border-slate-700 text-left">
                                                        Manage Specialists
                                                    </Button>
                                                    <Button onClick={() => navigate('/app/projects')} icon={<ProjectOutlined />} className="text-xs font-medium rounded border-slate-300 dark:border-slate-700 text-left">
                                                        Project Directory
                                                    </Button>
                                                    <Button onClick={() => navigate('/app/work-logs')} icon={<ClockCircleOutlined />} className="text-xs font-medium rounded border-slate-300 dark:border-slate-700 text-left">
                                                        Audit Work Logs
                                                    </Button>
                                                    <Button onClick={() => navigate('/app/activity-logs')} icon={<HistoryOutlined />} className="text-xs font-medium rounded border-slate-300 dark:border-slate-700 text-left">
                                                        Activity Audit
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'users',
                                label: `Users & Roles (${users.length})`,
                                icon: <UserOutlined />,
                                children: (
                                    <div className="space-y-4 pt-2 font-sans">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div>
                                                <Title level={5} style={{ margin: 0, fontWeight: 700 }}>Active Platform Users & Access Roles</Title>
                                                <Text type="secondary" className="text-xs">
                                                    Real-time user accounts managed via Firestore <code className="text-xs">users</code> collection.
                                                </Text>
                                            </div>
                                        </div>

                                        <Table
                                            dataSource={users}
                                            rowKey={(record) => record.id || record.uid || record.email}
                                            columns={columns}
                                            loading={isLoadingUsers}
                                            pagination={{ pageSize: 10 }}
                                            scroll={{ x: 'max-content' }}
                                        />
                                    </div>
                                ),
                            },
                            {
                                key: 'modules',
                                label: 'Domain Modules',
                                icon: <SettingOutlined />,
                                children: (
                                    <div className="space-y-4 pt-2 font-sans">
                                        <Title level={5} style={{ margin: 0, fontWeight: 700 }}>Supported R&D Domain Modules (SDD Reference)</Title>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                                <span className="font-bold text-blue-600 dark:text-blue-400 block text-xs">1. Mechanical Components Module</span>
                                                <span className="text-slate-600 dark:text-slate-400 text-xs mt-1 block">Parametric CAD Reconstruction, FEA Contact Stress, Thermal Load Simulation.</span>
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 mt-2 font-semibold">ACTIVE</span>
                                            </div>
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                                <span className="font-bold text-purple-600 dark:text-purple-400 block text-xs">2. Textile Quality Module</span>
                                                <span className="text-slate-600 dark:text-slate-400 text-xs mt-1 block">Fabric Weave Anomaly Mapping, Filament Broken Pick Detection, Weft Skew Metrology.</span>
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 mt-2 font-semibold">ACTIVE</span>
                                            </div>
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                                <span className="font-bold text-cyan-600 dark:text-cyan-400 block text-xs">3. Electronics / PCB Module (Specification)</span>
                                                <span className="text-slate-600 dark:text-slate-400 text-xs mt-1 block">Solder bridge verification, component placement verification, missing IC detection.</span>
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 mt-2 font-semibold">ARCHITECTURE READY</span>
                                            </div>
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                                <span className="font-bold text-emerald-600 dark:text-emerald-400 block text-xs">4. Polymer & Composite Modules (Specification)</span>
                                                <span className="text-slate-600 dark:text-slate-400 text-xs mt-1 block">Material degradation curves, interlaminar delamination analysis.</span>
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 mt-2 font-semibold">ARCHITECTURE READY</span>
                                            </div>
                                        </div>
                                    </div>
                                ),
                            },
                        ]}
                    />
                </Card>

                {/* Edit User Modal */}
                <Modal
                    title={`Edit User Access: ${editingUser?.name || 'User'}`}
                    open={isEditModalOpen}
                    onOk={handleSaveUser}
                    confirmLoading={isSaving}
                    onCancel={() => {
                        setIsEditModalOpen(false);
                        setEditingUser(null);
                        form.resetFields();
                    }}
                    okText="Save to Firestore"
                    destroyOnClose={true}
                >
                    <Form form={form} layout="vertical" className="mt-4">
                        <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
                            <Input />
                        </Form.Item>

                        <Form.Item name="email" label="Email Address">
                            <Input disabled />
                        </Form.Item>

                        <Form.Item name="department" label="Department">
                            <Input />
                        </Form.Item>

                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="role" label="Access Role" rules={[{ required: true }]}>
                                <Select
                                    options={[
                                        { value: 'ADMIN', label: 'ADMIN (Full Access)' },
                                        { value: 'PROJECT_MANAGER', label: 'PROJECT_MANAGER' },
                                        { value: 'RESEARCHER', label: 'RESEARCHER' },
                                        { value: 'ENGINEER', label: 'ENGINEER' },
                                        { value: 'VIEWER', label: 'VIEWER' },
                                    ]}
                                />
                            </Form.Item>

                            <Form.Item name="status" label="Account Status" rules={[{ required: true }]}>
                                <Select
                                    options={[
                                        { value: 'ACTIVE', label: 'ACTIVE' },
                                        { value: 'INACTIVE', label: 'INACTIVE (Disabled)' },
                                    ]}
                                />
                            </Form.Item>
                        </div>
                    </Form>
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
