// ============================================
// Statistic Card Component — Industrial Engineering Card
// ============================================
import { Card, Typography } from 'antd';
import { motion } from 'framer-motion';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import * as AntIcons from '@ant-design/icons';

const { Text } = Typography;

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
    switch (iconName) {
        case 'folder': return <AntIcons.FolderOpenOutlined style={{ fontSize: 18, color }} />;
        case 'tool': return <AntIcons.ToolOutlined style={{ fontSize: 18, color }} />;
        case 'experiment': return <AntIcons.ExperimentOutlined style={{ fontSize: 18, color }} />;
        case 'robot': return <AntIcons.RobotOutlined style={{ fontSize: 18, color }} />;
        case 'appstore': return <AntIcons.AppstoreOutlined style={{ fontSize: 18, color }} />;
        case 'thunderbolt': return <AntIcons.ThunderboltOutlined style={{ fontSize: 18, color }} />;
        case 'safety': return <AntIcons.SafetyCertificateOutlined style={{ fontSize: 18, color }} />;
        case 'clock': return <AntIcons.ClockCircleOutlined style={{ fontSize: 18, color }} />;
        default: return <AntIcons.DashboardOutlined style={{ fontSize: 18, color }} />;
    }
};

export default function StatCard({ title, value, change, trend, color, icon, delay = 0 }: StatCardProps) {
    const { isDark } = useTheme();

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay, ease: 'easeOut' }}
        >
            <Card
                bordered={false}
                className="overflow-hidden relative transition-all duration-150 hover:border-slate-300 dark:hover:border-slate-700"
                style={{
                    borderRadius: 8,
                    background: isDark ? '#0F1726' : '#ffffff',
                    border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                    boxShadow: isDark
                        ? '0 1px 3px rgba(0,0,0,0.3)'
                        : '0 1px 3px rgba(0,0,0,0.04)',
                }}
                styles={{ body: { padding: '16px 18px' } }}
            >
                <div className="flex items-start justify-between">
                    <div>
                        <Text className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                            {title}
                        </Text>
                        <div className="text-2xl font-bold font-mono tracking-tight text-slate-900 dark:text-slate-100 my-1">
                            {value}
                        </div>

                        <div className="flex items-center gap-1.5 mt-2">
                            <span
                                className={`inline-flex items-center text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                                    trend === 'up'
                                        ? isDark ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : isDark ? 'bg-rose-950/60 text-rose-400 border border-rose-800' : 'bg-rose-50 text-rose-700 border border-rose-200'
                                }`}
                            >
                                {trend === 'up' ? <ArrowUpOutlined className="mr-0.5 text-[9px]" /> : <ArrowDownOutlined className="mr-0.5 text-[9px]" />}
                                {change}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-500">vs prev cycle</span>
                        </div>
                    </div>

                    <div
                        className="w-9 h-9 rounded-md flex items-center justify-center flex-shrink-0"
                        style={{
                            background: isDark ? `${color}18` : `${color}10`,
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

