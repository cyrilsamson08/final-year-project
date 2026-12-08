// ============================================
// Dashboard Main Page — IVD-APS Platform
// ============================================
import { useState, useEffect } from 'react';
import { Typography, Breadcrumb, Tag, Alert, Card } from 'antd';
import {
    HomeOutlined,
    ThunderboltOutlined,
    InfoCircleOutlined,
    TeamOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    SafetyCertificateOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

// Components & Stores
import ErrorBoundary from '@components/common/ErrorBoundary';
import LoadingSkeleton from '@components/common/LoadingSkeleton';
import StatsGrid from './StatsGrid';
import Charts from './Charts';
import QuickActions from './QuickActions';
import RecentProjects from './RecentProjects';
import NotificationsPanel from './NotificationsPanel';
import { useManagementStore } from '@store/managementStore';
import { useTheme } from '@contexts/ThemeContext';
import { APP_NAME, APP_SHORT_NAME, APP_TAGLINE } from '@constants/index';

const { Title, Text } = Typography;

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const { isDark } = useTheme();
    const { employees, timeLogs, activeTimer } = useManagementStore();

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 400);

        return () => clearTimeout(timer);
    }, []);

    const activeEmployeesCount = employees.filter((e) => e.status === 'active').length;
    const totalHoursLogged = Math.round(
        timeLogs.reduce((acc, log) => acc + (log.durationMinutes || 0), 0) / 60
    );

    if (loading) {
        return (
            <div className="space-y-6 max-w-7xl mx-auto">
                <div className="mb-4">
                    <LoadingSkeleton type="card" count={1} />
                </div>
                <LoadingSkeleton type="card" count={8} />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <LoadingSkeleton type="chart" />
                    <LoadingSkeleton type="chart" />
                </div>
            </div>
        );
    }

    return (
        <ErrorBoundary>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="max-w-7xl mx-auto pb-8 space-y-6"
            >
                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app" className="text-slate-500"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <span className="font-semibold text-slate-700 dark:text-slate-300">Command Center</span> },
                            ]}
                            className="mb-1.5 text-xs"
                        />
                        <div className="flex items-center gap-2.5 flex-wrap">
                            <Title level={3} style={{ margin: 0, fontWeight: 700, fontSize: '20px' }} className="text-slate-900 dark:text-slate-100">
                                {APP_SHORT_NAME} Command Center
                            </Title>
                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                                ENTERPRISE R&D
                            </span>
                        </div>
                        <Text type="secondary" className="text-xs text-slate-500 dark:text-slate-400">
                            {APP_NAME}
                        </Text>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 rounded-md self-start sm:self-auto">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Realtime Inspection Pipeline Active</span>
                    </div>
                </div>

                {/* Demo Notice Alert */}
                <Alert
                    message={
                        <span className="font-semibold text-xs text-blue-950 dark:text-blue-100">
                            Interactive Industrial R&D / AI Inspection Demonstration
                        </span>
                    }
                    description={
                        <span className="text-xs text-blue-800 dark:text-blue-300/90 leading-relaxed block mt-0.5">
                            All 9 stages of the vision diagnostic pipeline (AI classification, defect detection, Gemini interpretation, parametric CAD reconstruction, and FEA simulation) run interactively with local persistence.
                        </span>
                    }
                    type="info"
                    showIcon
                    icon={<InfoCircleOutlined className="text-blue-600 dark:text-blue-400 mt-0.5 text-base" />}
                    closable
                    className="border border-blue-200 dark:border-blue-800/70 bg-blue-50/70 dark:bg-[#0B1A30]/80 rounded-lg p-3.5 backdrop-blur-sm"
                />

                {/* Primary Stats Grid */}
                <StatsGrid />

                {/* Workforce & Operations Summary Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div
                        className="p-3.5 rounded-lg shadow-sm flex items-center gap-3 transition-all hover:border-slate-300 dark:hover:border-slate-700"
                        style={{
                            background: isDark ? '#0F1726' : '#ffffff',
                            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        }}
                    >
                        <div
                            className="w-9 h-9 rounded-md flex items-center justify-center text-sm flex-shrink-0"
                            style={{
                                background: isDark ? 'rgba(37, 99, 235, 0.15)' : '#eff6ff',
                                color: isDark ? '#60a5fa' : '#2563eb',
                                border: isDark ? '1px solid rgba(37, 99, 235, 0.3)' : '1px solid #bfdbfe',
                            }}
                        >
                            <TeamOutlined />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wider truncate">Total Workforce</div>
                            <div className="text-base font-bold font-mono text-slate-900 dark:text-slate-100">{employees.length} Engineers</div>
                        </div>
                    </div>

                    <div
                        className="p-3.5 rounded-lg shadow-sm flex items-center gap-3 transition-all hover:border-slate-300 dark:hover:border-slate-700"
                        style={{
                            background: isDark ? '#0F1726' : '#ffffff',
                            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        }}
                    >
                        <div
                            className="w-9 h-9 rounded-md flex items-center justify-center text-sm flex-shrink-0"
                            style={{
                                background: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ecfdf5',
                                color: isDark ? '#34d399' : '#059669',
                                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #a7f3d0',
                            }}
                        >
                            <CheckCircleOutlined />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wider truncate">Active Staff</div>
                            <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400">{activeEmployeesCount} Active</div>
                        </div>
                    </div>

                    <div
                        className="p-3.5 rounded-lg shadow-sm flex items-center gap-3 transition-all hover:border-slate-300 dark:hover:border-slate-700"
                        style={{
                            background: isDark ? '#0F1726' : '#ffffff',
                            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        }}
                    >
                        <div
                            className="w-9 h-9 rounded-md flex items-center justify-center text-sm flex-shrink-0"
                            style={{
                                background: isDark ? 'rgba(147, 51, 234, 0.15)' : '#f5f3ff',
                                color: isDark ? '#c084fc' : '#7c3aed',
                                border: isDark ? '1px solid rgba(147, 51, 234, 0.3)' : '1px solid #ddd6fe',
                            }}
                        >
                            <ClockCircleOutlined />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wider truncate">Hours Logged</div>
                            <div className="text-base font-bold font-mono text-slate-900 dark:text-slate-100">{totalHoursLogged} Hours</div>
                        </div>
                    </div>

                    <div
                        className="p-3.5 rounded-lg shadow-sm flex items-center gap-3 transition-all hover:border-slate-300 dark:hover:border-slate-700"
                        style={{
                            background: isDark ? '#0F1726' : '#ffffff',
                            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        }}
                    >
                        <div
                            className="w-9 h-9 rounded-md flex items-center justify-center text-sm flex-shrink-0"
                            style={{
                                background: isDark ? 'rgba(245, 158, 11, 0.15)' : '#fffbeb',
                                color: isDark ? '#fbbf24' : '#d97706',
                                border: isDark ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid #fde68a',
                            }}
                        >
                            <SafetyCertificateOutlined />
                        </div>
                        <div className="min-w-0">
                            <div className="text-[10px] uppercase font-semibold text-slate-500 dark:text-slate-400 tracking-wider truncate">Shift Status</div>
                            <div className="text-base font-bold font-mono text-slate-900 dark:text-slate-100 truncate">
                                {activeTimer?.isRunning ? '1 Live Session' : 'Shift Operational'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <Charts />

                {/* Third Row: Projects, Quick Actions, Notifications */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2 space-y-5">
                        <RecentProjects />
                    </div>
                    <div className="space-y-5">
                        <QuickActions />
                        <NotificationsPanel />
                    </div>
                </div>
            </motion.div>
        </ErrorBoundary>
    );
}


