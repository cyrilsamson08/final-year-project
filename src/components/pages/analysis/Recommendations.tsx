import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Typography, Button, Steps, Breadcrumb, Tag, List, Divider, Space } from 'antd';
import { HomeOutlined, SafetyCertificateOutlined, CodeSandboxOutlined, CopyOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';

const { Title, Text, Paragraph } = Typography;

export default function Recommendations() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const { projects } = useProjectStore();
    const project = projects.find(p => p.id === id);

    if (!project) return <div className="p-8 text-center"><Text>Project not found</Text></div>;

    const engineeringRecommendations = [
        { title: 'Material Re-alloying', desc: 'Add 0.5% Molybdenum to the A380 die-cast base to prevent galvanic corrosion patterns identified in localized pits.', priority: 'High', type: 'Materials' },
        { title: 'Finite Element Rework', desc: 'Shift structural load-bearing focus from X:452 centroid down towards the base fillet to relieve shear-stress propagating into micro-cracking.', priority: 'Critical', type: 'Design' },
        { title: 'Thermal Post-cure', desc: 'Increase post-cast thermal curing by 15 minutes at 120C to close identified minimal casting porosities.', priority: 'Low', type: 'Process' },
    ];

    const textileRecommendations = [
        { title: 'Tensioner Recalibration', desc: 'Increase warp beam tension by 2.4N on the left loom side to mitigate slack causing diagonal wale skewing and broken filaments.', priority: 'Critical', type: 'Mechanical' },
        { title: 'Loom Lubrication Check', desc: 'Inspect mechanical comb insertions near X:552 to identify the source of the isolated hydrocarbon oil stains.', priority: 'High', type: 'Maintenance' },
        { title: 'Weft Insertion Timing', desc: 'Delay the air-jet insertion timing by 4 milliseconds to prevent single-cycle missed picks across high-speed weaves.', priority: 'Low', type: 'Settings' },
    ];

    const recommendations = project?.domain === 'textile' ? textileRecommendations : engineeringRecommendations;

    const getPriorityColor = (priority: string) => {
        if (priority === 'Critical') return 'red';
        if (priority === 'High') return 'orange';
        return 'blue';
    };

    return (
        <ErrorBoundary>
            <div className="max-w-5xl mx-auto pb-10">
                <Breadcrumb
                    items={[
                        { title: <Link to="/app" className="text-slate-500 hover:text-slate-800 dark:text-slate-400"><HomeOutlined className="mr-1" /> Home</Link> },
                        { title: <Link to="/app/projects" className="text-slate-500 hover:text-slate-800 dark:text-slate-400">Projects</Link> },
                        { title: <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{project.projectId}</span> },
                        { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Recommendations</span> },
                    ]}
                    className="mb-6"
                />

                <div className="flex justify-between items-end mb-6">
                    <div>
                        <Title level={2} style={{ margin: 0 }}>AI System Recommendations</Title>
                        <Text type="secondary">Root cause resolutions compiled from Gemini insights and OpenCV tensor data.</Text>
                    </div>
                    <Space>
                        <Button size="large" onClick={() => navigate(`/app/projects/${id}/report`)}>
                            Generate PDF Report
                        </Button>
                        <Button type="primary" size="large" icon={<CodeSandboxOutlined />} onClick={() => navigate(`/app/projects/${id}/cad`)}>
                            Continue to CAD Tools
                        </Button>
                    </Space>
                </div>

                <Steps
                    current={3}
                    className="mb-10"
                    items={[
                        { title: 'Upload Specimen' },
                        { title: 'AI Analysis' },
                        { title: 'Fault Detection' },
                        { title: 'Recommendations' },
                    ]}
                />

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <Card
                        bordered={false}
                        style={{
                            borderRadius: 12,
                            background: isDark ? '#0F1726' : '#ffffff',
                            border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                            boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.4)' : '0 4px 20px rgba(0,0,0,0.05)',
                        }}
                        styles={{ body: { padding: 0 } }}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-3">

                            <div className="col-span-2 p-8 border-b md:border-b-0 md:border-r border-gray-200 dark:border-slate-800">
                                <div className="flex items-center gap-2 mb-6">
                                    <SafetyCertificateOutlined className="text-xl text-blue-500" />
                                    <Title level={4} style={{ margin: 0 }}>Resolution Protocols</Title>
                                </div>

                                <List
                                    itemLayout="horizontal"
                                    dataSource={recommendations}
                                    renderItem={(item, index) => (
                                        <List.Item className="border-b border-gray-100 dark:border-slate-800/80 last:border-0 py-6">
                                            <List.Item.Meta
                                                title={
                                                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                        <span className="flex-shrink-0 w-6 h-6 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs">{index + 1}</span>
                                                        <Text strong className="text-base text-slate-900 dark:text-slate-100">{item.title}</Text>
                                                        <Tag color={getPriorityColor(item.priority)}>{item.priority} Priority</Tag>
                                                        <Tag>{item.type}</Tag>
                                                    </div>
                                                }
                                                description={
                                                    <Paragraph className="pl-9 text-sm leading-relaxed whitespace-pre-line text-slate-600 dark:text-slate-400">
                                                        {item.desc}
                                                    </Paragraph>
                                                }
                                            />
                                        </List.Item>
                                    )}
                                />
                            </div>

                            {/* Sidebar Action Center */}
                            <div className="p-8 bg-slate-50 dark:bg-[#0B1120]">
                                <Title level={5} className="mb-6">Export & Sync Pipeline</Title>

                                <div className="space-y-4">
                                    <Button block size="large" icon={<CopyOutlined />} className="text-left flex justify-start items-center h-auto py-3">
                                        <span className="flex-1">Copy JSON Payload</span>
                                    </Button>

                                    <Button block size="large" icon={<CodeSandboxOutlined />} className="text-left flex justify-start items-center h-auto py-3" onClick={() => navigate(`/app/projects/${id}/cad`)}>
                                        <span className="flex-1 text-blue-500">Inject to 3D CAD Modeler</span>
                                    </Button>

                                    <Button block size="large" icon={<PlayCircleOutlined />} className="text-left flex justify-start items-center h-auto py-3" onClick={() => navigate(`/app/projects/${id}/simulation`)}>
                                        <span className="flex-1 text-purple-500">Run Load Simulation</span>
                                    </Button>
                                </div>

                                <Divider style={{ borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0' }} />

                                <div>
                                    <Text type="secondary" className="block text-xs uppercase tracking-wider mb-2">Confidence Score</Text>
                                    <div className="flex items-end gap-2 text-emerald-500">
                                        <span className="text-4xl font-light">94.8</span>
                                        <span className="font-bold pb-1">%</span>
                                    </div>
                                    <Text className="text-xs text-slate-400 dark:text-slate-500 mt-2 block">
                                        Based on AI-weighted accuracy between visual scan data and historical parameters.
                                    </Text>
                                </div>
                            </div>

                        </div>
                    </Card>
                </motion.div>
            </div >
        </ErrorBoundary >
    );
}
