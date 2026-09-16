// ============================================
// Header Component
// ============================================
import { Layout, Input, Badge, Button, Dropdown, type MenuProps, Avatar, Typography, Tooltip } from 'antd';
import {
    MenuUnfoldOutlined,
    MenuFoldOutlined,
    SearchOutlined,
    BellOutlined,
    UserOutlined,
    SettingOutlined,
    LogoutOutlined,
    BulbOutlined,
    BulbFilled,
} from '@ant-design/icons';
import { useAuthStore } from '@store/authStore';
import { useTheme } from '@contexts/ThemeContext';
import { getInitials, getAvatarColor } from '@utils/index';
import { useNavigate } from 'react-router-dom';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

interface HeaderProps {
    collapsed: boolean;
    setCollapsed: (val: boolean) => void;
    isMobile: boolean;
}

export default function Header({ collapsed, setCollapsed, isMobile }: HeaderProps) {
    const { user, logout } = useAuthStore();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const userMenuItems: MenuProps['items'] = [
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: 'My Profile',
        },
        {
            key: 'settings',
            icon: <SettingOutlined />,
            label: 'Settings',
            onClick: () => navigate('/app/settings'),
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            icon: <LogoutOutlined style={{ color: '#ff4d4f' }} />,
            label: <span style={{ color: '#ff4d4f' }}>Logout</span>,
            onClick: handleLogout,
        },
    ];

    const notificationItems: MenuProps['items'] = [
        {
            key: '1',
            label: 'Analysis complete for Turbine Blade',
        },
        {
            key: '2',
            label: 'New CAD model generated',
        },
        {
            type: 'divider',
        },
        {
            key: 'all',
            label: <a className="text-center text-blue-500 block w-full">View all notifications</a>,
        },
    ];

    return (
        <AntHeader
            className="flex items-center justify-between px-4 lg:px-6 sticky top-0 z-50 backdrop-blur-xl transition-all duration-300"
            style={{
                background: isDark ? 'rgba(8, 17, 31, 0.75)' : 'rgba(255, 255, 255, 0.85)',
                borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
                boxShadow: isDark ? '0 4px 30px rgba(0, 0, 0, 0.5)' : '0 4px 20px rgba(0,0,0,0.03)',
                padding: '0 16px',
            }}
        >
            <div className="flex items-center gap-4 flex-1">
                <Button
                    type="text"
                    icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    onClick={() => setCollapsed(!collapsed)}
                    className="lg:hidden"
                />

                {!isMobile && (
                    <Input
                        placeholder="Search projects, domains, analysis..."
                        prefix={<SearchOutlined style={{ color: isDark ? '#595959' : '#bfbfbf' }} />}
                        style={{
                            maxWidth: 400,
                            borderRadius: 8,
                            background: isDark ? '#1f1f1f' : '#f5f5f5',
                            borderColor: 'transparent'
                        }}
                        size="large"
                    />
                )}
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
                {/* Theme Toggle */}
                <Tooltip title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}>
                    <Button
                        type="text"
                        shape="circle"
                        icon={isDark ? <BulbFilled style={{ color: '#faad14' }} /> : <BulbOutlined />}
                        onClick={toggleTheme}
                    />
                </Tooltip>

                {/* Notifications */}
                <Dropdown menu={{ items: notificationItems }} placement="bottomRight" trigger={['click']}>
                    <Badge count={2} size="small" style={{ backgroundColor: '#ff4d4f' }}>
                        <Button type="text" shape="circle" icon={<BellOutlined />} />
                    </Badge>
                </Dropdown>

                {/* User Profile */}
                {user && (
                    <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
                        <div className="flex items-center gap-2 cursor-pointer p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg transition-colors">
                            <Avatar
                                size="default"
                                style={{ backgroundColor: getAvatarColor(user.name) }}
                            >
                                {getInitials(user.name)}
                            </Avatar>
                            <div className="hidden sm:block">
                                <Text className="block text-sm font-medium leading-tight">{user.name}</Text>
                                <Text type="secondary" className="block text-xs leading-tight capitalize">{user.role}</Text>
                            </div>
                        </div>
                    </Dropdown>
                )}
            </div>
        </AntHeader>
    );
}
