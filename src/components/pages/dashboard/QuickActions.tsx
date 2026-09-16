// ============================================
// Quick Actions Component
// ============================================
import { Card, Typography, Button } from 'antd';
import { useTheme } from '@contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import {
    PlusOutlined,
    UploadOutlined,
    RobotOutlined,
    BoxPlotOutlined,
    PlayCircleOutlined,
    FileProtectOutlined,
} from '@ant-design/icons';
import { motion } from 'framer-motion';

const { Title } = Typography;

export default function QuickActions() {
    const { isDark } = useTheme();
    const navigate = useNavigate();

    const actions = [
        { title: 'New Project', icon: <PlusOutlined />, color: '#1677ff', path: '/app/projects/new' },
        { title: 'Upload Image', icon: <UploadOutlined />, color: '#722ed1', path: '/app/projects' }, // Mocking upload for now
        { title: 'Run Analysis', icon: <RobotOutlined />, color: '#13c2c2', path: '/app/analysis' },
        { title: 'Generate CAD', icon: <BoxPlotOutlined />, color: '#fa8c16', path: '/app/cad' },
        { title: 'Simulation', icon: <PlayCircleOutlined />, color: '#52c41a', path: '/app/simulation' },
        { title: 'Certificate', icon: <FileProtectOutlined />, color: '#eb2f96', path: '/app/certificates' },
    ];

    return (
        <Card
            bordered={false}
            style={{
                borderRadius: 16,
                background: isDark ? '#1f1f1f' : '#ffffff',
                boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.05)',
                height: '100%',
            }}
        >
            <Title level={4} style={{ marginBottom: 24, fontSize: 16 }}>
                Quick Actions
            </Title>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                {actions.map((action, idx) => (
                    <motion.div
                        key={action.title}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                    >
                        <Button
                            className="w-full h-auto py-4 flex flex-col items-center gap-2 border-0"
                            style={{
                                background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
                                borderRadius: 12,
                            }}
                            onClick={() => navigate(action.path)}
                        >
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                                style={{
                                    background: isDark ? `${action.color}20` : `${action.color}15`,
                                    color: action.color,
                                }}
                            >
                                {action.icon}
                            </div>
                            <span className={`text-xs font-medium ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                {action.title}
                            </span>
                        </Button>
                    </motion.div>
                ))
                }
            </div >
        </Card >
    );
}
