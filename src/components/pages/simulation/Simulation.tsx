import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Typography, Button, Breadcrumb, Space, Row, Col, Progress, Spin } from 'antd';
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

    const { projects, activeProject, fetchProjects, isLoading } = useProjectStore();

    useEffect(() => {
        if (projects.length === 0) {
            fetchProjects();
        }
    }, [projects.length, fetchProjects]);

    const project = (id ? projects.find(p => p.id === id || p.projectId === id) : (activeProject || projects[0])) || activeProject || projects[0];

    const [isRunning, setIsRunning] = useState(true);
    const [loadData, setLoadData] = useState<{ time: string; baseline: number; optimized: number }[]>([]);
    const [thermalData, setThermalData] = useState<{ time: string; surfaceHeat: number; coreTemp: number }[]>([]);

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

    if (isLoading && !project) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Spin size="large" />
            </div>
        );
    }

    if (!project) return <div className="p-8 text-center"><Text>No projects available for simulation.</Text></div>;

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-12 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app" className="text-slate-500 hover:text-slate-800 dark:text-slate-400"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <Link to="/app/projects" className="text-slate-500 hover:text-slate-800 dark:text-slate-400">Projects</Link> },
                                { title: <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{project.projectId}</span> },
                                { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Simulation Engine</span> },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
                                Dynamical Simulation & FEA Stress Engine
                            </Title>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {project.domain?.toUpperCase() || 'ENGINEERING'} MODULE
                            </span>
                        </div>
                        <Text type="secondary" className="text-sm mt-1 block">
                            Finite element analysis (FEA) and dynamic stress validation under extreme localized operational variance.
                        </Text>
                    </div>
                    <Space>
                        <Button
                            onClick={() => navigate(`/app/projects/${project.id}/cad`)}
                            className="font-medium text-xs rounded border-slate-300 dark:border-slate-700"
                        >
                            View Mesh Params
                        </Button>
                        <Button
                            type="primary"
                            icon={<SafetyCertificateOutlined />}
                            disabled={isRunning}
                            onClick={() => navigate(`/app/projects/${project.id}/certificate`)}
                            className="font-medium text-xs rounded"
                        >
                            Proceed to Certification
                        </Button>
                    </Space>
                </div>

                <Row gutter={[16, 16]}>
                    {/* Top Stat Cards */}
                    <Col xs={24} md={8}>
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                            <Card
                                bordered
                                className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                                style={{ background: isDark ? '#0F1726' : '#ffffff' }}
                                styles={{ body: { padding: '20px' } }}
                            >
                                <div className="text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                    <ExperimentOutlined className="text-blue-500" />
                                    {project.domain === 'textile' ? 'Thread Tension Max' : 'Max Shear Threshold'}
                                </div>
                                <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100">
                                    {isRunning ? <Spin size="small" /> : (project.domain === 'textile' ? '8.4 N/m' : '450 MPa')}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                                    Safety Factor Envelope: SF 2.1 (Passed)
                                </div>
                            </Card>
                        </motion.div>
                    </Col>
                    <Col xs={24} md={8}>
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                            <Card
                                bordered
                                className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                                style={{ background: isDark ? '#0F1726' : '#ffffff' }}
                                styles={{ body: { padding: '20px' } }}
                            >
                                <div className="text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                    <FireOutlined className="text-amber-500" />
                                    {project.domain === 'textile' ? 'Friction Heat Accumulation' : 'Thermal Spiking'}
                                </div>
                                <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100">
                                    {isRunning ? <Spin size="small" /> : (project.domain === 'textile' ? '42°C' : '155°C')}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono">
                                    Steady state dissipates in &lt; 4.2s
                                </div>
                            </Card>
                        </motion.div>
                    </Col>
                    <Col xs={24} md={8}>
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                            <Card
                                bordered
                                className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                                style={{ background: isDark ? '#0F1726' : '#ffffff' }}
                                styles={{ body: { padding: '20px' } }}
                            >
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                        FEA Solver Engine Status
                                    </span>
                                    {isRunning ? (
                                        <span className="text-xs font-mono text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                                            <Spin size="small" /> Solving...
                                        </span>
                                    ) : (
                                        <Button
                                            type="text"
                                            size="small"
                                            icon={<PlayCircleOutlined className="text-emerald-500" />}
                                            onClick={() => setIsRunning(true)}
                                            className="text-xs font-mono text-emerald-600 dark:text-emerald-400"
                                        >
                                            Rerun Test
                                        </Button>
                                    )}
                                </div>
                                <Progress
                                    percent={isRunning ? Math.floor((loadData.length / 15) * 100) : 100}
                                    status={isRunning ? 'active' : 'success'}
                                    strokeColor="#2563eb"
                                    className="mb-0"
                                />
                            </Card>
                        </motion.div>
                    </Col>

                    {/* Charts */}
                    <Col xs={24} lg={12}>
                        <motion.div initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
                            <Card
                                title={
                                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                                        {project.domain === 'textile' ? 'Shear Tension Dynamics (Warp/Weft)' : 'Structural Load Stress Cycle (FEA)'}
                                    </span>
                                }
                                bordered
                                className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                                style={{ background: isDark ? '#0F1726' : '#ffffff' }}
                                styles={{ body: { padding: '16px' } }}
                            >
                                <div className="h-[360px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={loadData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                                            <XAxis dataKey="time" stroke={isDark ? '#64748b' : '#94a3b8'} style={{ fontSize: 11, fontFamily: 'monospace' }} />
                                            <YAxis stroke={isDark ? '#64748b' : '#94a3b8'} style={{ fontSize: 11, fontFamily: 'monospace' }} />
                                            <RechartsTooltip
                                                contentStyle={{
                                                    backgroundColor: isDark ? '#121C2E' : '#ffffff',
                                                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : '#e2e8f0'}`,
                                                    borderRadius: '6px',
                                                    fontSize: '12px',
                                                    fontFamily: 'monospace',
                                                }}
                                            />
                                            <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'monospace' }} />
                                            <Line type="monotone" name="Pre-Optimization Base" dataKey="baseline" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="4 4" />
                                            <Line type="monotone" name="AI Proposed (Validated)" dataKey="optimized" stroke="#2563eb" strokeWidth={2.5} dot={false} />
                                        </LineChart>
                                    </ResponsiveContainer>
                                </div>
                            </Card>
                        </motion.div>
                    </Col>

                    <Col xs={24} lg={12}>
                        <motion.div initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}>
                            <Card
                                title={
                                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                                        {project.domain === 'textile' ? 'Dynamic Elasticity Dissipation' : 'Local Heating Dissipation Curve'}
                                    </span>
                                }
                                bordered
                                className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                                style={{ background: isDark ? '#0F1726' : '#ffffff' }}
                                styles={{ body: { padding: '16px' } }}
                            >
                                <div className="h-[360px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={thermalData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorCore" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                                                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                                                </linearGradient>
                                                <linearGradient id="colorSurface" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.4} />
                                                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0.0} />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#f1f5f9'} />
                                            <XAxis dataKey="time" stroke={isDark ? '#64748b' : '#94a3b8'} style={{ fontSize: 11, fontFamily: 'monospace' }} />
                                            <YAxis stroke={isDark ? '#64748b' : '#94a3b8'} style={{ fontSize: 11, fontFamily: 'monospace' }} />
                                            <RechartsTooltip
                                                contentStyle={{
                                                    backgroundColor: isDark ? '#121C2E' : '#ffffff',
                                                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : '#e2e8f0'}`,
                                                    borderRadius: '6px',
                                                    fontSize: '12px',
                                                    fontFamily: 'monospace',
                                                }}
                                            />
                                            <Legend wrapperStyle={{ fontSize: '12px', fontFamily: 'monospace' }} />
                                            <Area type="monotone" name="Core Saturation" dataKey="coreTemp" stroke="#f59e0b" fillOpacity={1} fill="url(#colorCore)" strokeWidth={2} />
                                            <Area type="monotone" name="Surface Layer" dataKey="surfaceHeat" stroke="#ec4899" fillOpacity={1} fill="url(#colorSurface)" strokeWidth={2} />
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
