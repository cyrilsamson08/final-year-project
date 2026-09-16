// ============================================
// Statistic Card Component
// ============================================
import { Card, Typography } from 'antd';
import { motion } from 'framer-motion';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import * as PhosphorIcons from '@ant-design/icons';

const { Text, Title } = Typography;

interface StatCardProps {
    title: string;
    value: string | number;
    change: string;
    trend: 'up' | 'down';
    color: string;
    icon: string;
    delay?: number;
}

const mapIcon = (iconName: string, color: string) => {
    // Mapping simplified string keys to actual Ant icons
    switch (iconName) {
        case 'folder': return <PhosphorIcons.FolderOpenOutlined style={{ fontSize: 24, color }} />;
        case 'tool': return <PhosphorIcons.ToolOutlined style={{ fontSize: 24, color }} />;
        case 'experiment': return <PhosphorIcons.ExperimentOutlined style={{ fontSize: 24, color }} />;
        case 'robot': return <PhosphorIcons.RobotOutlined style={{ fontSize: 24, color }} />;
        case 'appstore': return <PhosphorIcons.AppstoreOutlined style={{ fontSize: 24, color }} />;
        case 'thunderbolt': return <PhosphorIcons.ThunderboltOutlined style={{ fontSize: 24, color }} />;
        case 'safety': return <PhosphorIcons.SafetyCertificateOutlined style={{ fontSize: 24, color }} />;
        case 'clock': return <PhosphorIcons.ClockCircleOutlined style={{ fontSize: 24, color }} />;
        default: return <PhosphorIcons.DashboardOutlined style={{ fontSize: 24, color }} />;
    }
};

export default function StatCard({ title, value, change, trend, color, icon, delay = 0 }: StatCardProps) {
    const { isDark } = useTheme();

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay, ease: 'easeOut' }}
        >
            <Card
                bordered={false}
                className="overflow-hidden relative group transition-all duration-300 hover:-translate-y-1"
                style={{
                    borderRadius: 20,
                    background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff',
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}`,
                    boxShadow: isDark
                        ? '0 10px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
                        : '0 4px 24px rgba(0,0,0,0.02), inset 0 1px 0 rgba(255,255,255,1)',
                }}
                styles={{ body: { padding: '20px 24px' } }}
            >
                <div className="flex items-start justify-between relative z-10">
                    <div>
                        <Text type="secondary" className="text-xs uppercase tracking-wider font-semibold" style={{ color: isDark ? 'rgba(255,255,255,0.5)' : '#64748B' }}>
                            {title}
                        </Text>
                        <Title level={3} style={{ margin: '4px 0 8px 0', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A', fontSize: '28px' }}>
                            {value}
                        </Title>

                        <div className="flex items-center gap-2 mt-3">
                            <span
                                className={`flex items-center text-[11px] font-bold px-2 py-0.5 rounded-md ${trend === 'up'
                                    ? isDark ? 'bg-green-500/10 text-green-400' : 'bg-green-50 text-green-600'
                                    : isDark ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'
                                    }`}
                            >
                                {trend === 'up' ? <ArrowUpOutlined className="mr-1" /> : <ArrowDownOutlined className="mr-1" />}
                                {change}
                            </span>
                            <Text type="secondary" className="text-[11px] font-medium" style={{ color: isDark ? 'rgba(255,255,255,0.3)' : '#94A3B8' }}>vs last month</Text>
                        </div>
                    </div>

                    <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                        style={{
                            background: isDark ? `${color}15` : `${color}10`,
                            border: `1px solid ${color}30`
                        }}
                    >
                        {mapIcon(icon, color)}
                    </div>
                </div>
            </Card>
        </motion.div>
    );
}
