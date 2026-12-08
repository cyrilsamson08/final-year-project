// ============================================
// Sidebar Component — IVD-APS Navigation
// ============================================
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Typography, Button, Avatar } from 'antd';
import {
    DashboardOutlined,
    FolderOpenOutlined,
    ExperimentOutlined,
    ScanOutlined,
    RobotOutlined,
    BoxPlotOutlined,
    RadarChartOutlined,
    FileDoneOutlined,
    SafetyCertificateOutlined,
    DotChartOutlined,
    TeamOutlined,
    ClockCircleOutlined,
    HistoryOutlined,
    SafetyOutlined,
    SettingOutlined,
    LogoutOutlined,
    MenuUnfoldOutlined,
    MenuFoldOutlined,
    FieldTimeOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useAuthStore } from '@store/authStore';
import { useTheme } from '@contexts/ThemeContext';
import { getInitials, getAvatarColor } from '@utils/index';
import { isAdmin } from '@utils/roles';
import { APP_SHORT_NAME } from '@constants/index';

const { Sider } = Layout;
const { Text } = Typography;

interface SidebarProps {
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
    isMobile: boolean;
    onClose: () => void;
}

export default function Sidebar({ collapsed, setCollapsed, isMobile, onClose }: SidebarProps) {
    const { user, logout } = useAuthStore();
    const { isDark } = useTheme();
    const location = useLocation();
    const navigate = useNavigate();

    const isUserAdmin = isAdmin(user);

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    const menuItems = [
        {
            key: 'dashboard',
            icon: <DashboardOutlined style={{ fontSize: '15px' }} />,
            label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/dashboard" className="font-medium">Dashboard</NavLink>,
        },
        {
            key: 'workspace-group',
            label: <span className="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">WORKSPACE</span>,
            type: 'group' as const,
            children: [
                {
                    key: 'projects',
                    icon: <FolderOpenOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/projects">Projects</NavLink>,
                },
                {
                    key: 'engineering',
                    icon: <ExperimentOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/engineering">Engineering R&D</NavLink>,
                },
                {
                    key: 'textile',
                    icon: <ScanOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/textile">Textile R&D</NavLink>,
                },
                {
                    key: 'analysis',
                    icon: <RobotOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/analysis">AI Workspace</NavLink>,
                },
            ],
        },
        {
            key: 'analysis-group',
            label: <span className="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">ANALYSIS</span>,
            type: 'group' as const,
            children: [
                {
                    key: 'cad',
                    icon: <BoxPlotOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/cad">CAD Models</NavLink>,
                },
                {
                    key: 'simulation',
                    icon: <RadarChartOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/simulation">Simulation</NavLink>,
                },
                {
                    key: 'reports',
                    icon: <FileDoneOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/reports">Reports</NavLink>,
                },
                {
                    key: 'certificates',
                    icon: <SafetyCertificateOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/certificates">Certificates</NavLink>,
                },
                {
                    key: 'analytics',
                    icon: <DotChartOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/analytics">Analytics</NavLink>,
                },
            ],
        },
        {
            key: 'workforce-group',
            label: <span className="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">WORKFORCE</span>,
            type: 'group' as const,
            children: [
                {
                    key: 'employees',
                    icon: <TeamOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/employees">Employees</NavLink>,
                },
                {
                    key: 'work-logs',
                    icon: <ClockCircleOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/work-logs">Work Logs</NavLink>,
                },
                {
                    key: 'time-logs',
                    icon: <FieldTimeOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/time-logs">Time Logs</NavLink>,
                },
            ],
        },
        {
            key: 'admin-group',
            label: <span className="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-slate-500 uppercase">ADMIN</span>,
            type: 'group' as const,
            children: [
                ...(isUserAdmin ? [{
                    key: 'admin',
                    icon: <SafetyOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/admin">Admin Portal</NavLink>,
                }] : []),
                {
                    key: 'activity-logs',
                    icon: <HistoryOutlined style={{ fontSize: '15px' }} />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/activity-logs">Activity Logs</NavLink>,
                },
            ],
        },
    ];

    const getSelectedKeys = () => {
        const path = location.pathname;
        if (path === '/app/dashboard' || path === '/app') return ['dashboard'];
        if (path.startsWith('/app/projects')) return ['projects'];
        if (path.startsWith('/app/engineering')) return ['engineering'];
        if (path.startsWith('/app/textile')) return ['textile'];
        if (path.startsWith('/app/analysis')) return ['analysis'];
        if (path.startsWith('/app/cad')) return ['cad'];
        if (path.startsWith('/app/simulation')) return ['simulation'];
        if (path.startsWith('/app/reports')) return ['reports'];
        if (path.startsWith('/app/certificates')) return ['certificates'];
        if (path.startsWith('/app/analytics')) return ['analytics'];
        if (path.startsWith('/app/employees')) return ['employees'];
        if (path.startsWith('/app/work-logs')) return ['work-logs'];
        if (path.startsWith('/app/time-logs')) return ['time-logs'];
        if (path.startsWith('/app/activity-logs')) return ['activity-logs'];
        if (path.startsWith('/app/admin')) return ['admin'];
        return [];
    };

    const siderProps = {
        trigger: null,
        collapsible: true,
        collapsed: isMobile ? false : collapsed,
        width: 260,
        collapsedWidth: 80,
        theme: (isDark ? 'dark' : 'light') as 'light' | 'dark',
        style: {
            height: '100vh',
            position: isMobile ? 'fixed' : 'sticky',
            left: 0,
            top: 0,
            bottom: 0,
            zIndex: 1000,
            borderRight: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
            background: isDark ? '#0b1120' : '#ffffff',
            display: isMobile && collapsed ? 'none' : 'block',
        } as React.CSSProperties,
    };

    return (
        <>
            {isMobile && !collapsed && (
                <div
                    className="fixed inset-0 bg-slate-900/60 z-[999] backdrop-blur-sm transition-opacity"
                    onClick={onClose}
                />
            )}

            <Sider {...siderProps}>
                <div className="flex flex-col h-full select-none">
                    {/* Clean Text-Based Header */}
                    <div
                        className="h-16 flex items-center justify-between px-4 flex-shrink-0"
                        style={{
                            borderBottom: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        }}
                    >
                        <motion.div
                            initial={false}
                            animate={{ width: collapsed && !isMobile ? 0 : 'auto', opacity: collapsed && !isMobile ? 0 : 1 }}
                            className="flex items-center overflow-hidden cursor-pointer"
                            onClick={() => navigate('/app/dashboard')}
                        >
                            <div className="flex flex-col overflow-hidden">
                                <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-base tracking-tight text-blue-600 dark:text-blue-400">
                                        {APP_SHORT_NAME}
                                    </span>
                                    <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-semibold bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                                        R&D
                                    </span>
                                </div>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight whitespace-nowrap">
                                    Vision Diagnostics System
                                </span>
                            </div>
                        </motion.div>

                        {(isMobile || !collapsed) && (
                            <Button
                                type="text"
                                size="small"
                                icon={<MenuFoldOutlined />}
                                onClick={() => setCollapsed(!collapsed)}
                                className="flex-shrink-0 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                            />
                        )}

                        {collapsed && !isMobile && (
                            <div className="w-full flex justify-center">
                                <Button
                                    type="text"
                                    size="small"
                                    icon={<MenuUnfoldOutlined />}
                                    onClick={() => setCollapsed(false)}
                                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                />
                            </div>
                        )}
                    </div>

                    {/* User Mini Profile */}
                    {user && (
                        <div
                            className={`p-3 flex-shrink-0 ${collapsed && !isMobile ? 'flex justify-center' : ''}`}
                            style={{ borderBottom: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid #f1f5f9' }}
                        >
                            <div className="flex items-center gap-2.5 w-full bg-slate-50 dark:bg-[#070B14] p-2 rounded-lg border border-slate-100 dark:border-slate-800/80">
                                <Avatar
                                    style={{ backgroundColor: getAvatarColor(user.name), flexShrink: 0 }}
                                    size={collapsed && !isMobile ? 'small' : 'default'}
                                >
                                    {getInitials(user.name)}
                                </Avatar>
                                {(!collapsed || isMobile) && (
                                    <div className="flex flex-col overflow-hidden w-full min-w-0">
                                        <Text strong className="truncate text-xs text-slate-800 dark:text-slate-200">{user.name}</Text>
                                        <Text type="secondary" className="truncate text-[10px] uppercase font-mono tracking-wide text-slate-500 dark:text-slate-400">{user.role || 'Research Specialist'}</Text>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Menu Items */}
                    <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden py-1 px-1 custom-scrollbar">
                        <Menu
                            theme={isDark ? 'dark' : 'light'}
                            mode="inline"
                            selectedKeys={getSelectedKeys()}
                            items={menuItems}
                            style={{ borderRight: 0, background: 'transparent' }}
                        />
                    </div>

                    {/* Footer Actions / System */}
                    <div
                        className="p-2 flex-shrink-0"
                        style={{ borderTop: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0' }}
                    >
                        <Menu
                            theme={isDark ? 'dark' : 'light'}
                            mode="inline"
                            selectable={false}
                            items={[
                                {
                                    key: 'settings',
                                    icon: <SettingOutlined style={{ fontSize: '15px' }} />,
                                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/settings">Settings</NavLink>,
                                },
                                {
                                    key: 'logout',
                                    icon: <LogoutOutlined style={{ color: '#ef4444', fontSize: '15px' }} />,
                                    label: <span style={{ color: '#ef4444' }}>Logout</span>,
                                    onClick: handleLogout,
                                },
                            ]}
                            style={{ borderRight: 0, background: 'transparent' }}
                        />
                    </div>
                </div>
            </Sider>
        </>
    );
}

