// ============================================
// Admin Portal Dashboard
// ============================================
import { useState, useMemo } from 'react';
import {
    Card,
    Typography,
    Tabs,
    Tag,
    Button,
    Breadcrumb,
    Space,
    Table,
    Row,
    Col,
    Alert,
    Progress,
    Statistic,
    Badge,
} from 'antd';
import {
    HomeOutlined,
    SafetyOutlined,
    UserOutlined,
    TeamOutlined,
    ProjectOutlined,
    ClockCircleOutlined,
    HistoryOutlined,
    FileTextOutlined,
    SettingOutlined,
    DashboardOutlined,
    ThunderboltOutlined,
    CheckCircleOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import { useManagementStore } from '@store/managementStore';
import { useAuthStore } from '@store/authStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import StatCard from '@components/common/StatCard';
import { APP_SHORT_NAME } from '@constants/index';

const { Title, Text, Paragraph } = Typography;

export default function AdminPortal() {
    const { isDark } = useTheme();
    const navigate = useNavigate();
    const { projects } = useProjectStore();
    const { employees, workLogs, timeLogs, activityLogs } = useManagementStore();
    const { user } = useAuthStore();

    const [activeTab, setActiveTab] = useState('overview');

    const totalHours = useMemo(() => {
        return workLogs.reduce((sum, log) => sum + (log.hours || 0), 0);
    }, [workLogs]);

    const systemStats = [
        { title: 'Registered Users', value: 8, icon: 'team', color: '#1677ff' },
        { title: 'Total R&D Projects', value: projects.length, icon: 'folder', color: '#0958d9' },
        { title: 'Roster Specialists', value: employees.length, icon: 'user', color: '#722ed1' },
        { title: 'Logged Work Hours', value: `${totalHours.toFixed(0)}h`, icon: 'clock', color: '#fa8c16' },
        { title: 'Audit Events', value: activityLogs.length, icon: 'safety', color: '#52c41a' },
        { title: 'AI Pipeline Engine', value: 'Online (Sim)', icon: 'thunderbolt', color: '#13c2c2' },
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
                        <Tag color="green" icon={<CheckCircleOutlined />}>Platform Active</Tag>
                        <Tag color="blue">Role: Admin</Tag>
                    </div>
                </div>

                {/* Demo Notice */}
                <Alert
                    message="Enterprise Administrative Console (Demo/Frontend Mode)"
                    description="This administrative interface allows inspecting and managing mock system registries, specialist allocations, and project throughput. Real-time Firebase RBAC and database synchronization will be bound in subsequent backend phases."
                    type="info"
                    showIcon
                    icon={<SafetyOutlined />}
                    closable
                />

                {/* System Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {systemStats.map((st, i) => (
                        <Card
                            key={i}
                            bordered={false}
                            className="text-center shadow-sm"
                            style={{
                                background: isDark ? '#141414' : '#ffffff',
                                borderColor: isDark ? '#303030' : '#f0f0f0',
                                borderRadius: 16,
                            }}
                            styles={{ body: { padding: '16px 8px' } }}
                        >
                            <Text type="secondary" className="text-[11px] block">{st.title}</Text>
                            <div className="text-xl font-bold mt-1" style={{ color: st.color }}>
                                {st.value}
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Admin Tabs */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                >
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        type="card"
                        items={[
                            {
                                key: 'overview',
                                label: 'Admin Overview',
                                icon: <DashboardOutlined />,
                                children: (
                                    <div className="space-y-6 pt-2">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 space-y-3">
                                                <Title level={5} style={{ margin: 0 }}>System Health & Readiness</Title>
                                                <div className="space-y-2 text-xs">
                                                    <div className="flex justify-between">
                                                        <span>OpenCV Edge Detection Kernel</span>
                                                        <Tag color="success">OPERATIONAL</Tag>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Gemini Multimodal Reasoning API</span>
                                                        <Tag color="success">ONLINE (MOCK)</Tag>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Three.js WebGL CAD Engine</span>
                                                        <Tag color="success">ENABLED</Tag>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span>Local Persistence Store</span>
                                                        <Tag color="processing">SYNCHRONIZED</Tag>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 space-y-3">
                                                <Title level={5} style={{ margin: 0 }}>Quick Administrative Launchers</Title>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <Button onClick={() => navigate('/app/employees')} icon={<TeamOutlined />}>
                                                        Manage Specialists
                                                    </Button>
                                                    <Button onClick={() => navigate('/app/projects')} icon={<ProjectOutlined />}>
                                                        Project Directory
                                                    </Button>
                                                    <Button onClick={() => navigate('/app/work-logs')} icon={<ClockCircleOutlined />}>
                                                        Audit Work Logs
                                                    </Button>
                                                    <Button onClick={() => navigate('/app/activity-logs')} icon={<HistoryOutlined />}>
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
                                label: 'Users & Roles',
                                icon: <UserOutlined />,
                                children: (
                                    <div className="space-y-4 pt-2">
                                        <Title level={5}>Active Platform Users</Title>
                                        <Table
                                            dataSource={[
                                                { id: '1', name: user?.name || 'Dr. Rajesh Kumar', email: user?.email || 'admin@ivd-aps.rnd.org', role: 'admin', status: 'active', lastLogin: 'Today, 09:00 AM' },
                                                { id: '2', name: 'Sarah Chen', email: 'sarah.chen@ivd-aps.rnd.org', role: 'researcher', status: 'active', lastLogin: 'Yesterday' },
                                                { id: '3', name: 'Priya Sharma', email: 'priya.sharma@ivd-aps.rnd.org', role: 'lead-engineer', status: 'active', lastLogin: '2 days ago' },
                                                { id: '4', name: 'Anil Verma', email: 'anil.verma@ivd-aps.rnd.org', role: 'qc-inspector', status: 'active', lastLogin: '3 days ago' },
                                            ]}
                                            rowKey="id"
                                            pagination={false}
                                            columns={[
                                                { title: 'User Name', dataIndex: 'name', key: 'name', render: (t) => <Text strong>{t}</Text> },
                                                { title: 'Email', dataIndex: 'email', key: 'email', render: (e) => <span className="font-mono text-xs">{e}</span> },
                                                { title: 'Access Role', dataIndex: 'role', key: 'role', render: (r) => <Tag color={r === 'admin' ? 'purple' : 'blue'} className="capitalize">{r}</Tag> },
                                                { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color="success">{s}</Tag> },
                                                { title: 'Last Active', dataIndex: 'lastLogin', key: 'lastLogin' },
                                            ]}
                                        />
                                    </div>
                                ),
                            },
                            {
                                key: 'modules',
                                label: 'Domain Modules',
                                icon: <SettingOutlined />,
                                children: (
                                    <div className="space-y-4 pt-2">
                                        <Title level={5}>Supported R&D Domain Modules (SDD Reference)</Title>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="p-4 rounded-xl border border-blue-500/30 bg-blue-500/5">
                                                <Text strong className="text-blue-500 block">1. Mechanical Components Module</Text>
                                                <Text type="secondary" className="text-xs">Parametric CAD Reconstruction, FEA Contact Stress, Thermal Load Simulation.</Text>
                                                <Tag color="blue" className="mt-2">Active</Tag>
                                            </div>
                                            <div className="p-4 rounded-xl border border-purple-500/30 bg-purple-500/5">
                                                <Text strong className="text-purple-500 block">2. Textile Quality Module</Text>
                                                <Text type="secondary" className="text-xs">Fabric Weave Anomaly Mapping, Filament Broken Pick Detection, Weft Skew Metrology.</Text>
                                                <Tag color="purple" className="mt-2">Active</Tag>
                                            </div>
                                            <div className="p-4 rounded-xl border border-cyan-500/30 bg-cyan-500/5">
                                                <Text strong className="text-cyan-500 block">3. Electronics / PCB Module (Specification)</Text>
                                                <Text type="secondary" className="text-xs">Solder bridge verification, component placement verification, missing IC detection.</Text>
                                                <Tag color="cyan" className="mt-2">Architecture Ready</Tag>
                                            </div>
                                            <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
                                                <Text strong className="text-emerald-500 block">4. Polymer & Composite Modules (Specification)</Text>
                                                <Text type="secondary" className="text-xs">Material degradation curves, interlaminar delamination analysis.</Text>
                                                <Tag color="green" className="mt-2">Architecture Ready</Tag>
                                            </div>
                                        </div>
                                    </div>
                                ),
                            },
                        ]}
                    />
                </Card>
            </div>
        </ErrorBoundary>
    );
}
