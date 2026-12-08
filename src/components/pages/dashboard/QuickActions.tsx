// ============================================
// Quick Actions Component — Enterprise Shortcuts
// ============================================
import { Card, Typography, Button } from 'antd';
import { useTheme } from '@contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import {
    PlusOutlined,
    ExperimentOutlined,
    RobotOutlined,
    BoxPlotOutlined,
    PlayCircleOutlined,
    SafetyCertificateOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';

const { Title, Text } = Typography;

export default function QuickActions() {
    const { isDark } = useTheme();
    const navigate = useNavigate();

    const actions = [
        { title: 'New Project', icon: <PlusOutlined />, color: '#2563eb', path: '/app/projects/new' },
        { title: 'AI Workspace', icon: <RobotOutlined />, color: '#0284c7', path: '/app/analysis' },
        { title: 'Engineering R&D', icon: <ExperimentOutlined />, color: '#6366f1', path: '/app/engineering' },
        { title: '3D CAD Viewer', icon: <BoxPlotOutlined />, color: '#f59e0b', path: '/app/cad' },
        { title: 'FEA Simulation', icon: <PlayCircleOutlined />, color: '#10b981', path: '/app/simulation' },
        { title: 'Certificates', icon: <SafetyCertificateOutlined />, color: '#ec4899', path: '/app/certificates' },
    ];

    return (
        <Card
            bordered={false}
            style={{
                borderRadius: 8,
                background: isDark ? '#0F1726' : '#ffffff',
                border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
            }}
            styles={{ body: { padding: '18px' } }}
        >
            <div className="mb-3">
                <Title level={5} style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
                    Quick R&D Actions
                </Title>
                <Text type="secondary" className="text-xs">
                    Direct access to analysis and simulation pipelines
                </Text>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {actions.map((action, idx) => (
                    <motion.div
                        key={action.title}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.03 }}
                    >
                        <button
                            type="button"
                            className="w-full p-3 flex flex-col items-center justify-center gap-2 rounded-lg transition-all text-center cursor-pointer min-h-[88px] hover:border-blue-300 dark:hover:border-blue-700/80 hover:shadow-sm"
                            style={{
                                background: isDark ? '#0B1120' : '#f8fafc',
                                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
                            }}
                            onClick={() => navigate(action.path)}
                        >
                            <div
                                className="w-9 h-9 rounded-md flex items-center justify-center text-base flex-shrink-0"
                                style={{
                                    background: isDark ? `${action.color}20` : `${action.color}12`,
                                    color: action.color,
                                    border: `1px solid ${action.color}30`
                                }}
                            >
                                {action.icon}
                            </div>
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 leading-tight">
                                {action.title}
                            </span>
                        </button>
                    </motion.div>
                ))}
            </div>
        </Card>
    );
}

