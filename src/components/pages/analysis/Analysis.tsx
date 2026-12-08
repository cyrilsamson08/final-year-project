import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Typography, Button, Steps, Breadcrumb, Skeleton, Tag, Progress } from 'antd';
import { HomeOutlined, ApiOutlined, PartitionOutlined, CheckCircleFilled } from '@ant-design/icons';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';

const { Title, Text } = Typography;

export default function Analysis() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const { projects } = useProjectStore();
    const project = (id ? projects.find(p => p.id === id || p.projectId === id) : projects[0]) || projects[0];

    const [loadingPhase, setLoadingPhase] = useState(0); // 0: connecting, 1: streaming, 2: complete
    const [streamedText, setStreamedText] = useState('');

    const engineeringText = "Based on the visual topological scan, the component exhibits a primary structural framework consisting of die-cast aluminum alloy (likely A380 based on pitting characteristics). \n\nThe overall geometry is sound, maintaining a 99.2% dimensional tolerance against standard ISO specs. However, near the central articulation joint, there are micro-variations in surface albedo indicative of potential shear stress fatigue. \n\nMaterial composition appears homogeneous with no major casting voids detected in this immediate layer.";

    const textileText = "Topological scan initiated on fabric specimen. The primary weave structure is identified as a 3/1 twill construction (likely polyester-cotton blend). \n\nThe overall yarn density is consistent across 98% of the surface area. However, in the upper-left quadrant, there is a localized reduction in warp-yarn tension, leading to a subtle skew in the diagonal wale pattern. \n\nColor variation is minimal, indicating even dye absorption, but minor broken filaments are detected near the selvedge.";

    const fullText = project?.domain === 'textile' ? textileText : engineeringText;

    useEffect(() => {
        // 1. Simulate API handshake
        const connectingTimer = setTimeout(() => {
            setLoadingPhase(1);
        }, 1500);

        // 2. Simulate streaming text directly from Gemini
        let i = 0;
        let streamInterval: any;
        if (loadingPhase === 1) {
            streamInterval = setInterval(() => {
                setStreamedText(fullText.substring(0, i));
                i += 3;
                if (i >= fullText.length) {
                    clearInterval(streamInterval);
                    setLoadingPhase(2);
                }
            }, 20); // typing speed
        }

        return () => {
            clearTimeout(connectingTimer);
            clearInterval(streamInterval);
        };
    }, [loadingPhase, fullText]);

    if (!project) return <div className="p-8 text-center"><Text>Project not found</Text></div>;

    const targetProjectId = project.id || id || '';

    return (
        <ErrorBoundary>
            <div className="max-w-5xl mx-auto pb-10">
                <Breadcrumb
                    items={[
                        { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                        { title: <Link to="/app/projects">Projects</Link> },
                        { title: project.projectId },
                        { title: 'AI Analysis' },
                    ]}
                    className="mb-6"
                />

                <div className="flex justify-between items-end mb-6">
                    <div>
                        <Title level={2} style={{ margin: 0, fontWeight: 700 }}>Gemini Subsystem Analysis</Title>
                        <Text type="secondary">Initial large-language-model topographical interpretation of uploaded materials.</Text>
                    </div>
                    {loadingPhase === 2 && (
                        <Button type="primary" onClick={() => navigate(`/app/projects/${targetProjectId}/analysis`)}>
                            Continue to Full Analysis Pipeline
                        </Button>
                    )}
                </div>

                <Steps
                    current={1}
                    className="mb-10"
                    items={[
                        { title: 'Upload Specimen' },
                        { title: 'AI Analysis' },
                        { title: 'Fault Detection' },
                        { title: 'Recommendations' },
                    ]}
                />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Console Output */}
                    <div className="lg:col-span-2">
                        <Card
                            bordered
                            className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                            style={{
                                borderRadius: 8,
                                background: isDark ? '#0F1726' : '#ffffff',
                                minHeight: 400
                            }}
                        >
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
                                <ApiOutlined className={`text-xl ${loadingPhase < 2 ? 'text-blue-500 animate-pulse' : 'text-green-500'}`} />
                                <Text strong className="tracking-widest uppercase text-xs">Gemini 2.5 Pro Vision Pipeline</Text>
                                {loadingPhase === 2 && <Tag color="green" className="ml-auto">Analysis Complete</Tag>}
                            </div>

                            <div className={`font-mono text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                <AnimatePresence mode="wait">
                                    {loadingPhase === 0 ? (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                            <Text type="secondary" className="animate-pulse">Establishing secure connection to tensor engine...</Text>
                                            <Skeleton active paragraph={{ rows: 6 }} className="mt-4" />
                                        </motion.div>
                                    ) : (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                            {streamedText.split('\n').map((line, i) => (
                                                <div key={i} className="mb-4">{line}</div>
                                            ))}
                                            {loadingPhase === 1 && <span className="inline-block w-2 h-4 bg-blue-500 animate-pulse ml-1" />}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </Card>
                    </div>

                    {/* Quick Metrics */}
                    <div className="space-y-6">
                        <Card
                            bordered
                            className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                            style={{
                                borderRadius: 8,
                                background: isDark ? '#0F1726' : '#ffffff',
                            }}
                        >
                            <Title level={5} className="flex items-center gap-2 mb-6">
                                <PartitionOutlined /> Topological Meta
                            </Title>

                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <Text className="text-xs">{project?.domain === 'textile' ? 'Thread Integrity' : 'Surface Integrity'}</Text>
                                        <Text className="text-xs font-bold">{project?.domain === 'textile' ? '98%' : '92%'}</Text>
                                    </div>
                                    <Progress percent={project?.domain === 'textile' ? 98 : 92} size="small" status={loadingPhase === 2 ? 'normal' : 'active'} strokeColor="#1677ff" showInfo={false} />
                                </div>
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <Text className="text-xs">{project?.domain === 'textile' ? 'Dye Consistency' : 'Thermal Signature'}</Text>
                                        <Text className="text-xs font-bold">Safe</Text>
                                    </div>
                                    <Progress percent={100} size="small" status={loadingPhase === 2 ? 'success' : 'active'} strokeColor="#52c41a" showInfo={false} />
                                </div>
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <Text className="text-xs">{project?.domain === 'textile' ? 'Warp Tension Risk' : 'Shear Stress Risk'}</Text>
                                        <Text className="text-xs font-bold text-amber-500">Elevated</Text>
                                    </div>
                                    <Progress percent={68} size="small" status={loadingPhase === 2 ? 'exception' : 'active'} strokeColor="#faad14" showInfo={false} />
                                </div>
                            </div>
                        </Card>

                        {loadingPhase === 2 && (
                            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                                    <div className="flex items-start gap-3">
                                        <CheckCircleFilled className="text-blue-500 text-lg mt-0.5" />
                                        <div>
                                            <Text strong className="block text-blue-700 dark:text-blue-400">Context Established</Text>
                                            <Text className="text-xs text-blue-600 dark:text-blue-300">The LLM has successfully mapped the geometric context. Proceed to OpenCV to run pixel-level defect tracking.</Text>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    );
}
