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
    Space,
    Avatar,
    Divider,
    Tag,
    message,
    Select,
} from 'antd';
import {
    HomeOutlined,
    UserOutlined,
    SettingOutlined,
    BellOutlined,
    SafetyCertificateOutlined,
    InfoCircleOutlined,
    SaveOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useAuthStore } from '@store/authStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { APP_NAME, APP_SHORT_NAME, APP_VERSION } from '@constants/index';

const { Title, Text, Paragraph } = Typography;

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
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                    title={<span className="font-bold flex items-center gap-2"><UserOutlined /> Specialist Profile</span>}
                >
                    <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
                        <Avatar size={72} style={{ backgroundColor: '#1677ff', fontSize: 24 }}>
                            {user?.name ? user.name.split(' ').map((n) => n[0]).join('') : 'DR'}
                        </Avatar>
                        <div>
                            <Title level={4} style={{ margin: 0 }}>{user?.name || 'Dr. Rajesh Kumar'}</Title>
                            <Text type="secondary" className="block text-xs font-mono">{user?.email || 'rajesh.kumar@ivd-aps.rnd.org'}</Text>
                            <Tag color="purple" className="mt-2 capitalize">Role: {user?.role || 'Principal Specialist'}</Tag>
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
                            <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
                                <Input />
                            </Form.Item>
                            <Form.Item name="email" label="Work Email" rules={[{ required: true, type: 'email' }]}>
                                <Input />
                            </Form.Item>
                        </div>
                        <Form.Item name="department" label="Assigned Laboratory / Department">
                            <Input />
                        </Form.Item>
                        <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveProfile}>
                            Save Profile Changes
                        </Button>
                    </Form>
                </Card>

                {/* Preferences & Appearance Card */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                    title={<span className="font-bold flex items-center gap-2"><SettingOutlined /> Appearance & System Display</span>}
                >
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-2">
                            <div>
                                <Text strong className="block">Dark Theme Mode</Text>
                                <Text type="secondary" className="text-xs">Toggle high-contrast dark laboratory mode for CAD & 3D point cloud visualization.</Text>
                            </div>
                            <Switch checked={isDark} onChange={toggleTheme} />
                        </div>
                        <Divider style={{ margin: '8px 0' }} />
                        <div className="flex justify-between items-center py-2">
                            <div>
                                <Text strong className="block">Automated Diagnostic Alerts</Text>
                                <Text type="secondary" className="text-xs">Receive instant banner notifications when Gemini detects high-severity shear cracks.</Text>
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
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                    title={<span className="font-bold flex items-center gap-2"><InfoCircleOutlined /> Specification & Version Metadata</span>}
                >
                    <div className="space-y-2 text-xs">
                        <div>
                            <Text strong>Project Title:</Text>
                            <div className="font-mono text-blue-500 mt-0.5">{APP_NAME}</div>
                        </div>
                        <Divider style={{ margin: '8px 0' }} />
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Text type="secondary">Build Version:</Text>
                                <div className="font-mono font-bold">{APP_VERSION}</div>
                            </div>
                            <div>
                                <Text type="secondary">Architecture State:</Text>
                                <Tag color="cyan">Frontend Demonstration Mode</Tag>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </ErrorBoundary>
    );
}
