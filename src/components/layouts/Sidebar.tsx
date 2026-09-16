// ============================================
// Sidebar Component — IVD-APS Navigation
// ============================================
import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu, Typography, Button, Avatar } from 'antd';
import {
    DashboardOutlined,
    FolderOpenOutlined,
    PlusSquareOutlined,
    ExperimentOutlined,
    ScanOutlined,
    RobotOutlined,
    BoxPlotOutlined,
    RadarChartOutlined,
    FileDoneOutlined,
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

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        {
            key: 'dashboard',
            icon: <DashboardOutlined />,
            label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/dashboard">Dashboard</NavLink>,
        },
        {
            key: 'projects-group',
            label: 'PROJECTS',
            type: 'group' as const,
            children: [
                {
                    key: 'projects-list',
                    icon: <FolderOpenOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/projects">All Projects</NavLink>,
                },
                {
                    key: 'projects-new',
                    icon: <PlusSquareOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/projects/new">New Project</NavLink>,
                },
            ],
        },
        {
            key: 'domains-group',
            label: 'DOMAINS',
            type: 'group' as const,
            children: [
                {
                    key: 'engineering',
                    icon: <ExperimentOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/engineering">Engineering R&D</NavLink>,
                },
                {
                    key: 'textile',
                    icon: <ScanOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/textile">Textile R&D</NavLink>,
                },
            ],
        },
        {
            key: 'analysis-group',
            label: 'ANALYSIS',
            type: 'group' as const,
            children: [
                {
                    key: 'analysis',
                    icon: <RobotOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/analysis">AI Workspace</NavLink>,
                },
                {
                    key: 'cad',
                    icon: <BoxPlotOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/cad">CAD Models</NavLink>,
                },
                {
                    key: 'simulation',
                    icon: <RadarChartOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/simulation">Simulations</NavLink>,
                },
                {
                    key: 'reports',
                    icon: <FileDoneOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/reports">Reports</NavLink>,
                },
                {
                    key: 'analytics',
                    icon: <DotChartOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/analytics">Analytics</NavLink>,
                },
            ],
        },
        {
            key: 'management-group',
            label: 'MANAGEMENT',
            type: 'group' as const,
            children: [
                {
                    key: 'employees',
                    icon: <TeamOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/employees">Employees</NavLink>,
                },
                {
                    key: 'work-logs',
                    icon: <ClockCircleOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/work-logs">Work Logs</NavLink>,
                },
                {
                    key: 'time-logs',
                    icon: <FieldTimeOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/time-logs">Time Logs</NavLink>,
                },
                {
                    key: 'activity-logs',
                    icon: <HistoryOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/activity-logs">Activity Logs</NavLink>,
                },
                {
                    key: 'admin',
                    icon: <SafetyOutlined />,
                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/admin">Admin Portal</NavLink>,
                },
            ],
        },
    ];

    const getSelectedKeys = () => {
        const path = location.pathname;
        if (path === '/app/dashboard') return ['dashboard'];
        if (path.startsWith('/app/projects/new')) return ['projects-new'];
        if (path.startsWith('/app/projects')) return ['projects-list'];
        if (path.startsWith('/app/engineering')) return ['engineering'];
        if (path.startsWith('/app/textile')) return ['textile'];
        if (path.startsWith('/app/analysis')) return ['analysis'];
        if (path.startsWith('/app/cad')) return ['cad'];
        if (path.startsWith('/app/simulation')) return ['simulation'];
        if (path.startsWith('/app/reports')) return ['reports'];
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
            borderRight: `1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'}`,
            background: isDark ? '#08111F' : '#ffffff',
            display: isMobile && collapsed ? 'none' : 'block',
        } as React.CSSProperties,
    };

    return (
        <>
            {isMobile && !collapsed && (
                <div
                    className="fixed inset-0 bg-black/50 z-[999] backdrop-blur-sm"
                    onClick={onClose}
                />
            )}

            <Sider {...siderProps}>
                <div className="flex flex-col h-full">
                    {/* Logo Area */}
                    <div
                        className="h-16 flex items-center justify-between px-4 flex-shrink-0"
                        style={{
                            borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'}`,
                        }}
                    >
                        <motion.div
                            initial={false}
                            animate={{ width: collapsed && !isMobile ? 0 : 'auto', opacity: collapsed && !isMobile ? 0 : 1 }}
                            className="flex items-center gap-2.5 overflow-hidden cursor-pointer"
                            onClick={() => navigate('/app/dashboard')}
                        >
                            <div
                                className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-white font-black text-xs"
                                style={{ background: 'linear-gradient(135deg, #0ea5e9, #2563eb)', boxShadow: '0 4px 15px rgba(2, 132, 199, 0.4)' }}
                            >
                                IVD
                            </div>
                            <div className="flex flex-col overflow-hidden">
                                <Text className="font-bold text-[13px] leading-tight whitespace-nowrap">
                                    {APP_SHORT_NAME}
                                </Text>
                                <span className="text-[10px] text-gray-400 leading-none whitespace-nowrap">
                                    AI R&D Platform
                                </span>
                            </div>
                        </motion.div>

                        {(isMobile || !collapsed) && (
                            <Button
                                type="text"
                                icon={<MenuFoldOutlined />}
                                onClick={() => setCollapsed(!collapsed)}
                                className="flex-shrink-0 text-gray-400 hover:text-white"
                            />
                        )}

                        {collapsed && !isMobile && (
                            <div className="w-full flex justify-center">
                                <Button type="text" icon={<MenuUnfoldOutlined />} onClick={() => setCollapsed(false)} />
                            </div>
                        )}
                    </div>

                    {/* User Mini Profile */}
                    {user && (
                        <div
                            className={`p-3.5 flex-shrink-0 ${collapsed ? 'flex justify-center' : ''}`}
                            style={{ borderBottom: `1px solid ${isDark ? '#303030' : '#f0f0f0'}` }}
                        >
                            <div className="flex items-center gap-3 w-full">
                                <Avatar
                                    style={{ backgroundColor: getAvatarColor(user.name), flexShrink: 0 }}
                                    size={collapsed && !isMobile ? 'small' : 'default'}
                                >
                                    {getInitials(user.name)}
                                </Avatar>
                                {(!collapsed || isMobile) && (
                                    <div className="flex flex-col overflow-hidden w-full min-w-0">
                                        <Text strong className="truncate text-xs">{user.name}</Text>
                                        <Text type="secondary" className="truncate text-[10px] capitalize">{user.role || 'Specialist'}</Text>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Menu Items */}
                    <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar py-2">
                        <Menu
                            theme={isDark ? 'dark' : 'light'}
                            mode="inline"
                            selectedKeys={getSelectedKeys()}
                            items={menuItems}
                            style={{ borderRight: 0, background: 'transparent' }}
                        />
                    </div>

                    {/* Footer Actions */}
                    <div
                        className="p-2 flex-shrink-0"
                        style={{ borderTop: `1px solid ${isDark ? '#303030' : '#f0f0f0'}` }}
                    >
                        <Menu
                            theme={isDark ? 'dark' : 'light'}
                            mode="inline"
                            selectable={false}
                            items={[
                                {
                                    key: 'settings',
                                    icon: <SettingOutlined />,
                                    label: <NavLink onClick={isMobile ? onClose : undefined} to="/app/settings">Settings</NavLink>,
                                },
                                {
                                    key: 'logout',
                                    icon: <LogoutOutlined style={{ color: '#ff4d4f' }} />,
                                    label: <span style={{ color: '#ff4d4f' }}>Logout</span>,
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
