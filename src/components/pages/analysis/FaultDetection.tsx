import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Typography, Button, Steps, Breadcrumb, Spin, Badge, Tag, Skeleton } from 'antd';
import { HomeOutlined, ScanOutlined, NodeIndexOutlined, SettingOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';

const { Title, Text } = Typography;

export default function FaultDetection() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const { projects } = useProjectStore();
    const project = projects.find(p => p.id === id);

    const [isScanning, setIsScanning] = useState(true);
    const [layersFinished, setLayersFinished] = useState(0);

    useEffect(() => {
        if (layersFinished < 3) {
            const timer = setTimeout(() => {
                setLayersFinished(prev => prev + 1);
            }, 1500);
            return () => clearTimeout(timer);
        } else {
            setIsScanning(false);
        }
    }, [layersFinished]);

    if (!project) return <div className="p-8 text-center"><Text>Project not found</Text></div>;

    const engineeringFaults = [
        { id: 'f1', type: 'Micro-crack', severity: 'High', location: 'X:452, Y:128', color: '#ff4d4f', desc: 'Stress fracture propagating along shear line.' },
        { id: 'f2', type: 'Corrosion', severity: 'Medium', location: 'X:93, Y:882', color: '#faad14', desc: 'Galvanic corrosion detected on surface layer.' },
        { id: 'f3', type: 'Porosity', severity: 'Low', location: 'X:211, Y:340', color: '#1677ff', desc: 'Minimal bubbling from casting process.' },
    ];

    const textileFaults = [
        { id: 't1', type: 'Broken Yarn', severity: 'High', location: 'X:83, Y:711', color: '#ff4d4f', desc: 'Snapped warp filament spanning 4cm.' },
        { id: 't2', type: 'Oil Stain', severity: 'Medium', location: 'X:552, Y:302', color: '#faad14', desc: 'Hydrocarbon contamination during weaving.' },
        { id: 't3', type: 'Missed Pick', severity: 'Low', location: 'X:112, Y:550', color: '#1677ff', desc: 'Weft insertion failure for a single cycle.' },
    ];

    const faults = project?.domain === 'textile' ? textileFaults : engineeringFaults;

    return (
        <ErrorBoundary>
            <div className="max-w-6xl mx-auto pb-10">
                <Breadcrumb
                    items={[
                        { title: <Link to="/app" className="text-slate-500 hover:text-slate-800 dark:text-slate-400"><HomeOutlined className="mr-1" /> Home</Link> },
                        { title: <Link to="/app/projects" className="text-slate-500 hover:text-slate-800 dark:text-slate-400">Projects</Link> },
                        { title: <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{project.projectId}</span> },
                        { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Fault Detection</span> },
                    ]}
                    className="mb-6"
                />

                <div className="flex justify-between items-end mb-6">
                    <div>
                        <Title level={2} style={{ margin: 0 }}>OpenCV Computer Vision</Title>
                        <Text type="secondary">Pixel-perfect edge detection and structural anomaly mapping.</Text>
                    </div>
                    {!isScanning && (
                        <Button type="primary" size="large" onClick={() => navigate(`/app/projects/${id}/analysis`)}>
                            Continue to Analysis Pipeline
                        </Button>
                    )}
                </div>

                <Steps
                    current={2}
                    className="mb-10"
                    items={[
                        { title: 'Upload Specimen' },
                        { title: 'AI Analysis' },
                        { title: 'Fault Detection' },
                        { title: 'Recommendations' },
                    ]}
                />

                <Card
                    bordered={false}
                    style={{
                        borderRadius: 12,
                        background: isDark ? '#0F1726' : '#ffffff',
                        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.05)',
                    }}
                    styles={{ body: { padding: 0 } }}
                    className="overflow-hidden"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-4 min-h-[500px]">
                        {/* Viewport */}
                        <div className="col-span-3 bg-black relative flex items-center justify-center p-8 overflow-hidden min-h-[400px]">

                            {isScanning && (
                                <div className="absolute inset-0 z-20 bg-blue-900/20 flex flex-col items-center justify-center backdrop-blur-sm transition-all">
                                    <Spin size="large" />
                                    <Title level={4} className="mt-4 text-white">Running Vision Kernels...</Title>
                                    <Text className="text-white/70">Scanning layer {layersFinished + 1} of 3</Text>
                                </div>
                            )}

                            {/* Simulation Base Graphic */}
                            <motion.div
                                className="relative w-full max-w-2xl aspect-video border border-[#303030] rounded backdrop-blur-md flex items-center justify-center"
                                animate={{ opacity: isScanning ? 0.3 : 1 }}
                            >
                                {/* Wireframe Mock */}
                                <svg className="w-full h-full opacity-30 object-contain text-blue-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                                    <rect x="10" y="20" width="80" height="60" rx="5" />
                                    <circle cx="50" cy="50" r="20" />
                                    <path d="M10,20 L50,50 L90,20" />
                                </svg>

                                {/* Simulated Faults appearing on Top */}
                                {!isScanning && faults.map((f, i) => (
                                    <motion.div
                                        key={f.id}
                                        initial={{ scale: 0, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        transition={{ delay: i * 0.3, type: "spring" }}
                                        className="absolute flex items-center justify-center"
                                        style={{
                                            top: `${20 + (i * 25)}%`,
                                            left: `${30 + (i * 15)}%`
                                        } as any}
                                    >
                                        <div className="h-6 w-6 rounded-full border-2 absolute animate-ping" style={{ borderColor: f.color }} />
                                        <div className="h-4 w-4 rounded-full border-2 z-10 m-auto flex items-center justify-center backdrop-blur-sm" style={{ borderColor: f.color, background: `${f.color}40` }}>
                                            <span className="text-[8px] font-bold text-white">{i + 1}</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </motion.div>

                            {/* Overlay stats */}
                            <div className="absolute top-4 left-4 flex gap-2">
                                <Tag className="bg-black/50 text-white border-gray-700 backdrop-blur-md">
                                    <ScanOutlined className="mr-1 text-blue-400" /> Canny Edge Mode
                                </Tag>
                                <Tag className="bg-black/50 text-white border-gray-700 backdrop-blur-md">
                                    <SettingOutlined className="mr-1 text-blue-400" /> Confidence: 94.2%
                                </Tag>
                            </div>
                        </div>

                        {/* Sidebar Data */}
                        <div className={`p-6 border-l ${isDark ? 'border-slate-800 bg-[#0B1120]' : 'border-gray-200 bg-gray-50'}`}>
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-200 dark:border-slate-800">
                                <NodeIndexOutlined className="text-xl text-blue-500" />
                                <Title level={5} style={{ margin: 0 }}>Identified Faults</Title>
                            </div>

                            {isScanning ? (
                                <div className="space-y-4">
                                    <Skeleton active paragraph={{ rows: 2 }} />
                                    <Skeleton active paragraph={{ rows: 2 }} />
                                </div>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {faults.map((f, index) => (
                                        <div key={f.id} className="p-4 rounded-lg bg-white dark:bg-[#121C2E] border border-gray-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                                            <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: f.color }} />
                                            <div className="flex justify-between items-start mb-2 pl-2">
                                                <Text strong>{index + 1}. {f.type}</Text>
                                                <Badge color={f.color} text={f.severity} />
                                            </div>
                                            <Text className="text-xs text-secondary block pl-2 mb-1">{f.desc}</Text>
                                            <Text className="text-[10px] text-gray-400 block pl-2 font-mono">LOC: {f.location}</Text>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            </div>
        </ErrorBoundary>
    );
}
