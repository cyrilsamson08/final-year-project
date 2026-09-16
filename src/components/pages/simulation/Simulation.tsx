import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Typography, Button, Breadcrumb, Space, Statistic, Row, Col, Progress, Spin } from 'antd';
import { HomeOutlined, FireOutlined, ExperimentOutlined, PlayCircleOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';

const { Title, Text } = Typography;

// Mock Data Generators for charts
const generateLoadData = () => {
    return Array.from({ length: 15 }).map((_, i) => ({
        time: `0.${i}s`,
        baseline: Math.sin(i * 0.4) * 50 + 100,
        optimized: Math.sin(i * 0.4) * 30 + 90,
    }));
};

const generateThermalData = () => {
    return Array.from({ length: 15 }).map((_, i) => ({
        time: `0.${i}s`,
        surfaceHeat: Math.pow(i, 1.5) * 2 + 20,
        coreTemp: Math.pow(i, 1.2) * 1.5 + 20,
    }));
};

export default function Simulation() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();

    const { projects } = useProjectStore();
    const project = projects.find(p => p.id === id);

    const [isRunning, setIsRunning] = useState(true);
    const [loadData, setLoadData] = useState<any[]>([]);
    const [thermalData, setThermalData] = useState<any[]>([]);

    useEffect(() => {
        if (isRunning) {
            let tick = 0;
            const baseLoad = generateLoadData();
            const baseThermal = generateThermalData();

            const interval = setInterval(() => {
                tick++;
                setLoadData(baseLoad.slice(0, tick));
                setThermalData(baseThermal.slice(0, tick));

                if (tick >= 15) {
                    setIsRunning(false);
                    clearInterval(interval);
                }
            }, 300);

            return () => clearInterval(interval);
        }
    }, [isRunning]);

    if (!project) return <div className="p-8 text-center"><Text>Project not found</Text></div>;

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-10">
                <Breadcrumb
                    items={[
                        { href: '/app', title: <HomeOutlined /> },
                        { href: '/app/projects', title: 'Projects' },
                        { title: project.projectId },
                        { title: 'Simulation Engine' },
                    ]}
                    className="mb-6"
                />

                <div className="flex justify-between items-end mb-6">
                    <div>
                        <Title level={2} style={{ margin: 0 }}>Dynamical Simulation Engine</Title>
                        <Text type="secondary">Stress testing the AI recommended topology under extreme localized variance.</Text>
                    </div>
                    <Space>
                        <Button size="large" onClick={() => navigate(`/app/projects/${id}/cad`)}>View Mesh Params</Button>
                        <Button type="primary" size="large" icon={<SafetyCertificateOutlined />} disabled={isRunning} onClick={() => navigate(`/app/projects/${id}/certificate`)}>
                            Proceed to Certification
                        </Button>
                    </Space>
                </div>

                <Row gutter={[24, 24]}>
                    {/* Top Stat Cards */}
                    <Col xs={24} md={8}>
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                            <Card bordered={false} className="shadow-sm dark:bg-[#141414] dark:border-[#303030]">
                                <Statistic
                                    title={<span className="flex items-center gap-2"><ExperimentOutlined /> {project.domain === 'textile' ? 'Thread Tension Max' : 'Max Shear Threshold'}</span>}
                                    value={isRunning ? '...' : (project.domain === 'textile' ? '8.4 N/m' : '450 MPa')}
                                    valueStyle={{ color: isRunning ? '#8c8c8c' : '#3f8600' }}
                                />
                            </Card>
                        </motion.div>
                    </Col>
                    <Col xs={24} md={8}>
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                            <Card bordered={false} className="shadow-sm dark:bg-[#141414] dark:border-[#303030]">
                                <Statistic
                                    title={<span className="flex items-center gap-2"><FireOutlined /> {project.domain === 'textile' ? 'Friction Heat Accumulation' : 'Thermal Spiking'}</span>}
                                    value={isRunning ? '...' : (project.domain === 'textile' ? '42°C' : '155°C')}
                                    valueStyle={{ color: isRunning ? '#8c8c8c' : '#faad14' }}
                                />
                            </Card>
                        </motion.div>
                    </Col>
                    <Col xs={24} md={8}>
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                            <Card bordered={false} className="shadow-sm dark:bg-[#141414] dark:border-[#303030]">
                                <div className="flex justify-between items-center mb-2">
                                    <Text type="secondary">System Status</Text>
                                    {isRunning ? <Spin size="small" /> : <PlayCircleOutlined className="text-green-500" onClick={() => setIsRunning(true)} style={{ cursor: 'pointer' }} />}
                                </div>
                                <Progress percent={isRunning ? Math.floor((loadData.length / 15) * 100) : 100} status={isRunning ? 'active' : 'success'} strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }} />
                            </Card>
                        </motion.div>
                    </Col>

                    {/* Charts */}
                    <Col xs={24} lg={12}>
                        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
                            <Card title={project.domain === 'textile' ? 'Shear Tension (Warp/Weft)' : 'Structural Load Stress Cycle'} bordered={false} className="shadow-sm dark:bg-[#141414] dark:border-[#303030]">
                                <div className="h-[400px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={loadData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#303030' : '#f0f0f0'} />
                                            <XAxis dataKey="time" stroke={isDark ? '#666' : '#999'} />
                                            <YAxis stroke={isDark ? '#666' : '#999'} />
                                            <RechartsTooltip
                                                contentStyle={{ backgroundColor: isDark ? '#1f1f1f' : '#fff', border: `1px solid ${isDark ? '#303030' : '#f0f0f0'}` }}
                                            />
                                            <Legend />
                                            <Line type="monotone" name="Pre-Optimization" dataKey="baseline" stroke="#ff4d4f" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                                            <Line type="monotone" name="AI Proposed (Safe)" dataKey="optimized" stroke="#1677ff" strokeWidth={3} dot={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        </motion.div>
                    </Col>

                    <Col xs={24} lg={12}>
                        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}>
                            <Card title={project.domain === 'textile' ? 'Dynamic Elasticity Dissipation' : 'Local Heating Dissipation'} bordered={false} className="shadow-sm dark:bg-[#141414] dark:border-[#303030]">
                                <div className="h-[400px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={thermalData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorCore" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#faad14" stopOpacity={0.8} />
                                                    <stop offset="95%" stopColor="#faad14" stopOpacity={0} />
                                                </linearGradient>
                                                <linearGradient id="colorSurface" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#eb2f96" stopOpacity={0.8} />
                                                    <stop offset="95%" stopColor="#eb2f96" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#303030' : '#f0f0f0'} />
                                            <XAxis dataKey="time" stroke={isDark ? '#666' : '#999'} />
                                            <YAxis stroke={isDark ? '#666' : '#999'} />
                                            <RechartsTooltip
                                                contentStyle={{ backgroundColor: isDark ? '#1f1f1f' : '#fff', border: `1px solid ${isDark ? '#303030' : '#f0f0f0'}` }}
                                            />
                                            <Legend />
                                            <Area type="monotone" name="Core Saturation" dataKey="coreTemp" stroke="#faad14" fillOpacity={1} fill="url(#colorCore)" />
                                            <Area type="monotone" name="Surface Layer" dataKey="surfaceHeat" stroke="#eb2f96" fillOpacity={1} fill="url(#colorSurface)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        </motion.div>
                    </Col>
                </Row>
            </div>
        </ErrorBoundary>
    );
}
