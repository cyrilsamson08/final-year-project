// ============================================
// Header Component — IVD-APS Enterprise Header
// ============================================
import { Layout, Input, Badge, Button, Dropdown, type MenuProps, Avatar, Typography, Tooltip, Popover } from 'antd';
import {
    MenuUnfoldOutlined,
    MenuFoldOutlined,
    SearchOutlined,
    BellOutlined,
    SettingOutlined,
    LogoutOutlined,
    BulbOutlined,
    BulbFilled,
    CheckCircleOutlined,
    WarningOutlined,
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
        navigate('/login', { replace: true });
    };

    const userMenuItems: MenuProps['items'] = [
        {
            key: 'user-info',
            label: (
                <div className="py-1 px-1">
                    <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{user?.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">{user?.email}</div>
                    <div className="mt-1 inline-block text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                        {user?.role || 'Specialist'}
                    </div>
                </div>
            ),
            disabled: true,
        },
        {
            type: 'divider',
        },
        {
            key: 'settings',
            icon: <SettingOutlined />,
            label: 'System Settings',
            onClick: () => navigate('/app/settings'),
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            icon: <LogoutOutlined style={{ color: '#ef4444' }} />,
            label: <span style={{ color: '#ef4444' }}>Sign Out</span>,
            onClick: handleLogout,
        },
    ];

    const notificationItems: MenuProps['items'] = [
        {
            key: 'header-title',
            label: (
                <div className="flex items-center justify-between pb-1 pt-0.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-semibold text-xs tracking-wider uppercase text-slate-600 dark:text-slate-300">System Notifications</span>
                    <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400">2 NEW</span>
                </div>
            ),
            disabled: true,
        },
        {
            key: '1',
            label: (
                <div className="py-1 flex items-start gap-2 max-w-[280px]">
                    <CheckCircleOutlined className="text-emerald-500 mt-0.5 flex-shrink-0" />
                    <div>
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug">
                            FEA Simulation converged for Turbine Blade #PRJ-01
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">2 mins ago</div>
                    </div>
                </div>
            ),
            onClick: () => navigate('/app/simulation'),
        },
        {
            key: '2',
            label: (
                <div className="py-1 flex items-start gap-2 max-w-[280px]">
                    <WarningOutlined className="text-amber-500 mt-0.5 flex-shrink-0" />
                    <div>
                        <div className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug">
                            Micro-crack detected in Gear Inspection batch #TX-44
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">18 mins ago</div>
                    </div>
                </div>
            ),
            onClick: () => navigate('/app/analysis'),
        },
        {
            type: 'divider',
        },
        {
            key: 'activity',
            label: <span className="text-center text-blue-600 dark:text-blue-400 text-xs block w-full font-medium">Open Activity Logs</span>,
            onClick: () => navigate('/app/activity-logs'),
        },
    ];

    const mobileSearchContent = (
        <div className="p-1 w-64">
            <Input
                placeholder="Search projects, CAD, logs..."
                prefix={<SearchOutlined style={{ color: isDark ? '#64748b' : '#94a3b8' }} />}
                autoFocus
                size="small"
                style={{
                    borderRadius: 6,
                    fontSize: '12px',
                }}
            />
        </div>
    );

    return (
        <AntHeader
            className="flex items-center justify-between px-3 sm:px-4 lg:px-6 sticky top-0 z-50 backdrop-blur-md transition-colors duration-200"
            style={{
                background: isDark ? 'rgba(11, 17, 32, 0.85)' : 'rgba(255, 255, 255, 0.9)',
                borderBottom: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                padding: '0 16px',
                height: '64px',
                lineHeight: '64px',
            }}
        >
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 pr-2">
                <Button
                    type="text"
                    icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                    onClick={() => setCollapsed(!collapsed)}
                    aria-label="Toggle navigation menu"
                    className="lg:hidden text-slate-600 dark:text-slate-300 flex-shrink-0"
                />

                {!isMobile ? (
                    <div className="relative max-w-md w-full">
                        <Input
                            placeholder="Search projects, CAD models, inspections... (Ctrl+K)"
                            prefix={<SearchOutlined style={{ color: isDark ? '#64748b' : '#94a3b8' }} />}
                            style={{
                                borderRadius: 6,
                                background: isDark ? '#070B14' : '#f8fafc',
                                borderColor: isDark ? 'rgba(255,255,255,0.12)' : '#e2e8f0',
                                color: isDark ? '#f1f5f9' : '#0f172a',
                                fontSize: '13px',
                            }}
                            size="middle"
                        />
                    </div>
                ) : (
                    <Popover content={mobileSearchContent} trigger="click" placement="bottomLeft">
                        <Button
                            type="text"
                            shape="circle"
                            icon={<SearchOutlined className="text-slate-600 dark:text-slate-300" />}
                            aria-label="Open search dialog"
                        />
                    </Popover>
                )}
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
                {/* Theme Toggle */}
                <Tooltip title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}>
                    <Button
                        type="text"
                        shape="circle"
                        icon={isDark ? <BulbFilled style={{ color: '#f59e0b' }} /> : <BulbOutlined className="text-slate-600" />}
                        onClick={toggleTheme}
                        aria-label="Toggle theme"
                    />
                </Tooltip>

                {/* Notifications */}
                <Dropdown menu={{ items: notificationItems }} placement="bottomRight" trigger={['click']}>
                    <Badge count={2} size="small" style={{ backgroundColor: '#ef4444' }}>
                        <Button
                            type="text"
                            shape="circle"
                            icon={<BellOutlined className="text-slate-600 dark:text-slate-300" />}
                            aria-label="Open notifications"
                        />
                    </Badge>
                </Dropdown>

                {/* User Profile */}
                {user && (
                    <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
                        <div
                            role="button"
                            tabIndex={0}
                            aria-label="User account menu"
                            className="flex items-center gap-2 cursor-pointer p-1.5 hover:bg-slate-100 dark:hover:bg-[#121C2E] rounded-md transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
                        >
                            <Avatar
                                size="small"
                                style={{ backgroundColor: getAvatarColor(user.name) }}
                            >
                                {getInitials(user.name)}
                            </Avatar>
                            <div className="hidden sm:flex flex-col text-left">
                                <Text className="block text-xs font-semibold leading-tight text-slate-800 dark:text-slate-100">{user.name}</Text>
                                <Text type="secondary" className="block text-[10px] leading-tight font-mono uppercase text-slate-500 dark:text-slate-400">{user.role || 'Specialist'}</Text>
                            </div>
                        </div>
                    </Dropdown>
                )}
            </div>
        </AntHeader>
    );
}

