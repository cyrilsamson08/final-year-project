// ============================================
// Settings & Platform Configuration Page
// ============================================
import { useState } from 'react';
import {
    Card,
    Typography,
    Form,
    Input,
    Button,
    Switch,
    Breadcrumb,
    Avatar,
    Divider,
    Tag,
    message,
} from 'antd';
import {
    HomeOutlined,
    UserOutlined,
    SettingOutlined,
    InfoCircleOutlined,
    SaveOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useAuthStore } from '@store/authStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { APP_NAME, APP_SHORT_NAME, APP_VERSION } from '@constants/index';

const { Title, Text } = Typography;

export default function Settings() {
    const { isDark, toggleTheme } = useTheme();
    const { user, setAuth } = useAuthStore();
    const [form] = Form.useForm();

    const [notifications, setNotifications] = useState({
        emailAlerts: true,
        scanComplete: true,
        defectWarning: true,
        auditLogDigest: false,
    });

    const handleSaveProfile = () => {
        form.validateFields().then((values) => {
            if (user) {
                setAuth({ ...user, name: values.name, email: values.email, department: values.department }, 'demo-token');
                message.success('Profile preferences updated successfully');
            }
        });
    };

    return (
        <ErrorBoundary>
            <div className="max-w-5xl mx-auto pb-12 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: 'Settings' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Platform & Profile Settings
                            </Title>
                            <Tag color="blue">{APP_SHORT_NAME}</Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Manage user profile, laboratory department assignments, and notification preferences.
                        </Text>
                    </div>
                </div>

                {/* Profile Card */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0F1726' : '#ffffff',
                        borderRadius: 8,
                    }}
                    styles={{
                        body: { padding: '20px' }
                    }}
                    title={<span className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2"><UserOutlined /> Specialist Profile</span>}
                >
                    <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
                        <Avatar size={64} className="bg-blue-600 text-white font-mono text-lg font-bold rounded">
                            {user?.name ? user.name.split(' ').map((n) => n[0]).join('') : 'DR'}
                        </Avatar>
                        <div>
                            <Title level={4} style={{ margin: 0, fontWeight: 700 }}>{user?.name || 'Dr. Rajesh Kumar'}</Title>
                            <Text type="secondary" className="block text-xs font-mono">{user?.email || 'rajesh.kumar@ivd-aps.rnd.org'}</Text>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 mt-2 uppercase">
                                Role: {user?.role || 'Principal Specialist'}
                            </span>
                        </div>
                    </div>

                    <Form
                        form={form}
                        layout="vertical"
                        initialValues={{
                            name: user?.name || 'Dr. Rajesh Kumar',
                            email: user?.email || 'rajesh.kumar@ivd-aps.rnd.org',
                            department: user?.department || 'Mechanical Engineering R&D',
                        }}
                    >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Form.Item name="name" label={<span className="text-xs font-mono font-medium">FULL NAME</span>} rules={[{ required: true }]}>
                                <Input className="rounded" />
                            </Form.Item>
                            <Form.Item name="email" label={<span className="text-xs font-mono font-medium">WORK EMAIL</span>} rules={[{ required: true, type: 'email' }]}>
                                <Input className="rounded" />
                            </Form.Item>
                        </div>
                        <Form.Item name="department" label={<span className="text-xs font-mono font-medium">ASSIGNED LABORATORY / DEPARTMENT</span>}>
                            <Input className="rounded" />
                        </Form.Item>
                        <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveProfile} className="font-medium text-xs rounded">
                            Save Profile Changes
                        </Button>
                    </Form>
                </Card>

                {/* Preferences & Appearance Card */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0F1726' : '#ffffff',
                        borderRadius: 8,
                    }}
                    styles={{
                        body: { padding: '20px' }
                    }}
                    title={<span className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2"><SettingOutlined /> Appearance & System Display</span>}
                >
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-2">
                            <div>
                                <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 block">Dark Laboratory Theme Mode</span>
                                <span className="text-xs text-slate-500 dark:text-slate-400">Toggle high-contrast dark laboratory mode for CAD & 3D point cloud visualization.</span>
                            </div>
                            <Switch checked={isDark} onChange={toggleTheme} />
                        </div>
                        <Divider style={{ margin: '8px 0' }} />
                        <div className="flex justify-between items-center py-2">
                            <div>
                                <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 block">Automated Diagnostic Alerts</span>
                                <span className="text-xs text-slate-500 dark:text-slate-400">Receive instant banner notifications when Gemini detects high-severity shear cracks.</span>
                            </div>
                            <Switch
                                checked={notifications.defectWarning}
                                onChange={(c) => setNotifications((p) => ({ ...p, defectWarning: c }))}
                            />
                        </div>
                    </div>
                </Card>

                {/* Platform Information Card */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0F1726' : '#ffffff',
                        borderRadius: 8,
                    }}
                    styles={{
                        body: { padding: '20px' }
                    }}
                    title={<span className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2"><InfoCircleOutlined /> Specification & Version Metadata</span>}
                >
                    <div className="space-y-3 text-xs">
                        <div>
                            <span className="font-mono text-slate-500 dark:text-slate-400 font-semibold block uppercase">PROJECT TITLE</span>
                            <div className="font-mono text-blue-600 dark:text-blue-400 font-bold mt-1 text-xs">{APP_NAME}</div>
                        </div>
                        <Divider style={{ margin: '8px 0' }} />
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="font-mono text-slate-500 dark:text-slate-400 font-semibold block uppercase">BUILD VERSION</span>
                                <div className="font-mono font-bold text-slate-800 dark:text-slate-200 mt-1">{APP_VERSION}</div>
                            </div>
                            <div>
                                <span className="font-mono text-slate-500 dark:text-slate-400 font-semibold block uppercase">ARCHITECTURE STATE</span>
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-50 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 mt-1 font-semibold">
                                    FRONTEND DEMONSTRATION MODE
                                </span>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </ErrorBoundary>
    );
}
