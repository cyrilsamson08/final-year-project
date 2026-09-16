// ============================================
// Dashboard Main Page — IVD-APS Platform
// ============================================
import { useState, useEffect } from 'react';
import { Typography, Breadcrumb, Tag, Alert } from 'antd';
import { HomeOutlined, ExperimentOutlined, ThunderboltOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

// Components
import ErrorBoundary from '@components/common/ErrorBoundary';
import LoadingSkeleton from '@components/common/LoadingSkeleton';
import StatsGrid from './StatsGrid';
import Charts from './Charts';
import QuickActions from './QuickActions';
import RecentProjects from './RecentProjects';
import NotificationsPanel from './NotificationsPanel';
import { APP_SHORT_NAME, APP_TAGLINE } from '@constants/index';

const { Title, Text } = Typography;

export default function Dashboard() {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 600);

        return () => clearTimeout(timer);
    }, []);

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
                transition={{ duration: 0.3 }}
                className="max-w-7xl mx-auto pb-8 space-y-6"
            >
                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: 'Dashboard' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                {APP_SHORT_NAME} Command Center
                            </Title>
                            <Tag color="cyan" className="font-semibold px-2 py-0.5 uppercase tracking-wide">
                                Demo Mode
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            {APP_TAGLINE}
                        </Text>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-500/10 px-3 py-1.5 rounded-full self-start sm:self-auto">
                        <ThunderboltOutlined className="text-amber-500 animate-pulse" />
                        <span>Realtime Mock Pipeline Active</span>
                    </div>
                </div>

                {/* Demo Notice Alert */}
                <Alert
                    message="Interactive Mock / Demo Environment"
                    description="All AI defect detections, Gemini engineering interpretations, CAD models, and FEA simulations are running in frontend simulated mode. Project creation and management logs are persisted to local browser storage."
                    type="info"
                    showIcon
                    icon={<InfoCircleOutlined />}
                    closable
                    className="border border-blue-500/20"
                />

                {/* Stats Grid */}
                <StatsGrid />

                {/* Charts Section */}
                <Charts />

                {/* Third Row: Projects, Quick Actions, Notifications */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <RecentProjects />
                    </div>
                    <div className="space-y-6">
                        <QuickActions />
                        <NotificationsPanel />
                    </div>
                </div>
            </motion.div>
        </ErrorBoundary>
    );
}

