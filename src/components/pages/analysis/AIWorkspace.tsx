// ============================================
// AI Project Workspace — End-to-End IVD-APS Pipeline
// ============================================
import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Card,
    Typography,
    Button,
    Steps,
    Breadcrumb,
    Tag,
    Progress,
    Alert,
    Descriptions,
    Badge,
    Space,
    Select,
    Row,
    Col,
    Divider,
    message,
} from 'antd';
import {
    HomeOutlined,
    CloudUploadOutlined,
    RobotOutlined,
    ScanOutlined,
    ExperimentOutlined,
    PartitionOutlined,
    BoxPlotOutlined,
    RadarChartOutlined,
    BulbOutlined,
    FileDoneOutlined,
    PlayCircleOutlined,
    CheckCircleFilled,
    SyncOutlined,
    InfoCircleOutlined,
    ArrowRightOutlined,
    WarningOutlined,
    SafetyCertificateOutlined,
} from '@ant-design/icons';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';

const { Title, Text, Paragraph } = Typography;

export default function AIWorkspace() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const { projects } = useProjectStore();

    const project = useMemo(() => {
        if (!id) return projects[0];
        return projects.find((p) => p.id === id || p.projectId === id) || projects[0];
    }, [projects, id]);

    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [isRunningAuto, setIsRunningAuto] = useState(false);
    const [stepStatuses, setStepStatuses] = useState<Record<number, 'pending' | 'processing' | 'completed' | 'failed'>>({
        0: 'completed',
        1: 'completed',
        2: 'completed',
        3: 'processing',
        4: 'pending',
        5: 'pending',
        6: 'pending',
        7: 'pending',
        8: 'pending',
    });

    const isMechanical = project?.domain === 'engineering';

    const pipelineStages = [
        { title: 'Upload Component', key: 'upload', icon: <CloudUploadOutlined /> },
        { title: 'AI Classification', key: 'classification', icon: <RobotOutlined /> },
        { title: 'Defect Detection', key: 'defects', icon: <ScanOutlined /> },
        { title: 'Gemini Interpretation', key: 'interpretation', icon: <ExperimentOutlined /> },
        { title: 'Domain Selection', key: 'domain_routing', icon: <PartitionOutlined /> },
        { title: 'CAD Reconstruction', key: 'cad', icon: <BoxPlotOutlined />, optional: !isMechanical },
        { title: 'FEA Simulation', key: 'simulation', icon: <RadarChartOutlined />, optional: !isMechanical },
        { title: 'AI Recommendation', key: 'recommendations', icon: <BulbOutlined /> },
        { title: 'Report & Certificate', key: 'report', icon: <FileDoneOutlined /> },
    ];

    const handleRunNextStep = () => {
        if (currentStepIndex < pipelineStages.length - 1) {
            setStepStatuses((prev) => ({
                ...prev,
                [currentStepIndex]: 'completed',
                [currentStepIndex + 1]: 'processing',
            }));
            setCurrentStepIndex((prev) => prev + 1);
            message.info(`Executing stage: ${pipelineStages[currentStepIndex + 1].title}`);
        } else {
            setStepStatuses((prev) => ({ ...prev, [currentStepIndex]: 'completed' }));
            message.success('Full IVD-APS pipeline completed successfully!');
        }
    };

    const handleRunFullSequence = () => {
        setIsRunningAuto(true);
        let step = 0;
        const interval = setInterval(() => {
            step++;
            if (step < pipelineStages.length) {
                setCurrentStepIndex(step);
                setStepStatuses((prev) => ({
                    ...prev,
                    [step - 1]: 'completed',
                    [step]: 'processing',
                }));
            } else {
                setStepStatuses((prev) => ({
                    ...prev,
                    [pipelineStages.length - 1]: 'completed',
                }));
                setIsRunningAuto(false);
                clearInterval(interval);
                message.success('IVD-APS multi-stage analysis completed!');
            }
        }, 800);
    };

    if (!project) {
        return (
            <div className="py-20 text-center">
                <Text>No active projects found. Please create a project first.</Text>
            </div>
        );
    }

    const getBadgeStatus = (status: 'pending' | 'processing' | 'completed' | 'failed') => {
        switch (status) {
            case 'completed':
                return <Tag color="success" icon={<CheckCircleFilled />}>Completed</Tag>;
            case 'processing':
                return <Tag color="processing" icon={<SyncOutlined spin />}>Processing</Tag>;
            case 'failed':
                return <Tag color="error">Failed</Tag>;
            default:
                return <Tag color="default">Pending</Tag>;
        }
    };

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-12 space-y-6">
                {/* Breadcrumbs & Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <Link to="/app/projects">Projects</Link> },
                                { title: <Link to={`/app/projects/${project.id}`}>{project.projectId}</Link> },
                                { title: 'AI Workspace' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex flex-wrap items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                AI Project Workspace
                            </Title>
                            <Tag color="cyan" className="font-semibold">
                                IVD-APS 9-Stage Pipeline
                            </Tag>
                            <Tag color={isMechanical ? 'blue' : 'purple'} className="capitalize">
                                {project.domain} Mode
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Real-time diagnostics combining OpenCV edge extraction, Gemini generative engineering interpretation, and conditional simulation.
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            type="primary"
                            icon={<PlayCircleOutlined />}
                            size="large"
                            loading={isRunningAuto}
                            onClick={handleRunFullSequence}
                            style={{ background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)' }}
                        >
                            Run Automated Sequence
                        </Button>
                        <Button
                            size="large"
                            icon={<ArrowRightOutlined />}
                            onClick={handleRunNextStep}
                        >
                            Step Forward
                        </Button>
                    </Space>
                </div>

                {/* Demo Banner */}
                <Alert
                    message="Demo / Simulated AI Pipeline Environment"
                    description="This workspace demonstrates the full IVD-APS continuous pipeline. Live computer vision inference, Gemini multimodal reasoning, parametric CAD synthesis, and FEA calculations are simulated in client-side interactive mode."
                    type="info"
                    showIcon
                    icon={<InfoCircleOutlined />}
                    closable
                />

                {/* Pipeline Progression Stepper */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                >
                    <div className="overflow-x-auto pb-2">
                        <Steps
                            current={currentStepIndex}
                            onChange={setCurrentStepIndex}
                            size="small"
                            className="min-w-[800px]"
                            items={pipelineStages.map((stg, i) => ({
                                title: stg.title,
                                icon: stg.icon,
                                subTitle: getBadgeStatus(stepStatuses[i] || 'pending'),
                                description: stg.optional ? '(Mechanical Only)' : undefined,
                            }))}
                        />
                    </div>
                </Card>

                {/* Active Diagnostic Viewport */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left 2 Cols: Visual Canvas & Detection Output */}
                    <div className="lg:col-span-2 space-y-6">
                        <Card
                            bordered={false}
                            className="shadow-sm overflow-hidden"
                            style={{
                                background: isDark ? '#141414' : '#ffffff',
                                borderColor: isDark ? '#303030' : '#f0f0f0',
                                borderRadius: 20,
                            }}
                            title={
                                <div className="flex justify-between items-center py-1">
                                    <div className="flex items-center gap-2">
                                        <ScanOutlined className="text-blue-500" />
                                        <span className="font-bold text-base">
                                            Stage {currentStepIndex + 1}: {pipelineStages[currentStepIndex].title}
                                        </span>
                                    </div>
                                    {getBadgeStatus(stepStatuses[currentStepIndex] || 'pending')}
                                </div>
                            }
                        >
                            {/* Step 0: Upload Component */}
                            {currentStepIndex === 0 && (
                                <div className="space-y-4 text-center py-8">
                                    <CloudUploadOutlined className="text-5xl text-blue-500 mb-2" />
                                    <Title level={4}>Component Ingestion Verified</Title>
                                    <Text type="secondary" className="max-w-md mx-auto block">
                                        Specimen image and LiDAR 3D spatial points successfully ingested into IVD-APS platform layer for {project.title}.
                                    </Text>
                                    <div className="mt-4 p-4 rounded-xl max-w-sm mx-auto bg-gray-50 dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 text-left text-xs font-mono">
                                        <div>Target: {project.title}</div>
                                        <div>Resolution: 3840 x 2160 (4K Optical)</div>
                                        <div>Depth Channels: LiDAR Point Cloud (1.2M points)</div>
                                    </div>
                                </div>
                            )}

                            {/* Step 1: AI Classification */}
                            {currentStepIndex === 1 && (
                                <div className="space-y-4">
                                    <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 max-h-80 flex items-center justify-center bg-black/10">
                                        <img
                                            src={project.imageUrl || 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=600&q=80'}
                                            alt="Specimen"
                                            className="w-full object-cover max-h-80"
                                        />
                                        <div className="absolute top-4 left-4 bg-black/75 text-white px-3 py-1.5 rounded-lg text-xs backdrop-blur-md">
                                            Auto-Identified Domain: <strong className="uppercase text-blue-400">{project.domain}</strong>
                                        </div>
                                    </div>
                                    <Descriptions bordered column={2} size="small">
                                        <Descriptions.Item label="Identified Class">{isMechanical ? 'Die-Cast Metal / Superalloy' : 'High-density Technical Weave'}</Descriptions.Item>
                                        <Descriptions.Item label="Confidence">
                                            <Tag color="green" className="font-bold">96.8% Match</Tag>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Assigned Module">{isMechanical ? 'Mechanical Engineering Module' : 'Fabric Quality Module'}</Descriptions.Item>
                                        <Descriptions.Item label="Orchestrator Routing">Automatic (No human override needed)</Descriptions.Item>
                                    </Descriptions>
                                </div>
                            )}

                            {/* Step 2: Defect Detection */}
                            {currentStepIndex === 2 && (
                                <div className="space-y-4">
                                    <div className="relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 max-h-80 bg-black flex items-center justify-center">
                                        <img
                                            src={project.imageUrl || 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=600&q=80'}
                                            alt="Annotated Defect"
                                            className="w-full object-cover opacity-80"
                                        />
                                        {/* Overlay bounding boxes */}
                                        <div className="absolute top-[35%] left-[25%] w-24 h-16 border-2 border-red-500 rounded bg-red-500/20 flex items-start justify-start p-1 animate-pulse">
                                            <span className="bg-red-600 text-white text-[10px] px-1 font-bold">Defect #1: Micro-crack</span>
                                        </div>
                                        <div className="absolute top-[55%] left-[60%] w-20 h-20 border-2 border-amber-500 rounded bg-amber-500/20 flex items-start justify-start p-1">
                                            <span className="bg-amber-600 text-white text-[10px] px-1 font-bold">Defect #2: Surface Skew</span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                                            <Text strong className="text-red-500 block text-xs">Defect #1: Surface Micro-Fracture</Text>
                                            <Text type="secondary" className="text-xs">Location: X:142 Y:88 | Severity: High | Conf: 94.2%</Text>
                                        </div>
                                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                                            <Text strong className="text-amber-500 block text-xs">Defect #2: Localized Pitting</Text>
                                            <Text type="secondary" className="text-xs">Location: X:310 Y:210 | Severity: Moderate | Conf: 88.7%</Text>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Gemini Interpretation */}
                            {currentStepIndex === 3 && (
                                <div className="space-y-4">
                                    <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 space-y-3">
                                        <div className="flex items-center gap-2">
                                            <ExperimentOutlined className="text-blue-500 text-lg" />
                                            <Title level={5} style={{ margin: 0 }}>Generative Engineering Interpretation (Gemini)</Title>
                                        </div>
                                        <Paragraph className="text-sm font-serif leading-relaxed text-gray-700 dark:text-gray-200">
                                            "Multimodal reasoning indicates that the detected micro-fissure at coordinate X:142 Y:88 is aligned with the principal shear trajectory of the component. While surface pitting at X:310 is cosmetic, the shear root defect warrants localized parametric re-machining before mechanical load testing."
                                        </Paragraph>
                                    </div>
                                    <Descriptions bordered column={2} size="small">
                                        <Descriptions.Item label="Material Integrity Score">88 / 100</Descriptions.Item>
                                        <Descriptions.Item label="Risk Category"><Tag color="orange">Medium Risk</Tag></Descriptions.Item>
                                        <Descriptions.Item label="Root Cause Hypothesis">Thermal contraction rate differential during die casting cycle.</Descriptions.Item>
                                        <Descriptions.Item label="Corrective Action">Perform 0.2mm surface skimming along root flange.</Descriptions.Item>
                                    </Descriptions>
                                </div>
                            )}

                            {/* Step 4: Domain Selection */}
                            {currentStepIndex === 4 && (
                                <div className="space-y-4 py-4">
                                    <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-600/10 to-purple-600/10 border border-blue-500/20 text-center space-y-2">
                                        <PartitionOutlined className="text-4xl text-blue-500" />
                                        <Title level={4} style={{ margin: 0 }}>Engineering Workflow Orchestrator</Title>
                                        <Text type="secondary" className="block text-xs">
                                            Automatic routing dispatched component into: <strong>{isMechanical ? 'Mechanical CAD & FEA Engine' : 'Fabric Weave Metrology Engine'}</strong>
                                        </Text>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className={`p-4 rounded-xl border ${isMechanical ? 'border-blue-500 bg-blue-50/20' : 'border-gray-200 opacity-60'}`}>
                                            <Text strong className="block mb-1">Mechanical Engine</Text>
                                            <Text type="secondary" className="text-xs">Parametric CAD generation + FEA stress analysis.</Text>
                                            {isMechanical && <Tag color="blue" className="mt-2">Active Route</Tag>}
                                        </div>
                                        <div className={`p-4 rounded-xl border ${!isMechanical ? 'border-purple-500 bg-purple-50/20' : 'border-gray-200 opacity-60'}`}>
                                            <Text strong className="block mb-1">Textile Metrology Engine</Text>
                                            <Text type="secondary" className="text-xs">Warp/weft tension verification + dye consistency.</Text>
                                            {!isMechanical && <Tag color="purple" className="mt-2">Active Route</Tag>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 5: CAD Reconstruction */}
                            {currentStepIndex === 5 && (
                                <div className="space-y-4">
                                    {isMechanical ? (
                                        <>
                                            <div className="h-64 w-full rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 bg-black/10 relative">
                                                <Canvas
                                                    camera={{ position: [0, 2, 5], fov: 45 }}
                                                    style={{ width: '100%', height: '100%', display: 'block' }}
                                                >
                                                    <ambientLight intensity={0.8} />
                                                    <directionalLight position={[5, 10, 5]} intensity={1.5} />
                                                    <OrbitControls autoRotate enableZoom={true} />
                                                    <mesh position={[0, 0, 0]}>
                                                        <torusKnotGeometry args={[0.9, 0.28, 100, 16]} />
                                                        <meshStandardMaterial color="#3b82f6" roughness={0.3} metalness={0.7} />
                                                    </mesh>
                                                </Canvas>
                                                <div className="absolute top-3 left-3 bg-black/70 text-white text-xs px-2.5 py-1 rounded-full">
                                                    Parametric STEP Reconstruction (Three.js)
                                                </div>
                                            </div>
                                            <Descriptions bordered column={2} size="small">
                                                <Descriptions.Item label="Geometric Tolerance">99.4% ISO Match</Descriptions.Item>
                                                <Descriptions.Item label="Reconstructed Format">STEP / IGES / Mesh</Descriptions.Item>
                                            </Descriptions>
                                        </>
                                    ) : (
                                        <Alert
                                            message="Conditional Pipeline Notice"
                                            description="Parametric 3D CAD Reconstruction is conditionally bypassed for Textile domain specimens as geometric reconstruction is not required."
                                            type="info"
                                            showIcon
                                        />
                                    )}
                                </div>
                            )}

                            {/* Step 6: Simulation */}
                            {currentStepIndex === 6 && (
                                <div className="space-y-4">
                                    {isMechanical ? (
                                        <>
                                            <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <Text strong>FEA Contact Stress Tolerance</Text>
                                                    <Tag color="green">Safety Factor: 2.15 (Pass)</Tag>
                                                </div>
                                                <Progress percent={86} strokeColor="#52c41a" />
                                            </div>
                                            <Descriptions bordered column={2} size="small">
                                                <Descriptions.Item label="Max Stress">285 MPa</Descriptions.Item>
                                                <Descriptions.Item label="Deformation">0.08 mm</Descriptions.Item>
                                                <Descriptions.Item label="Thermal Bound">Passed (&lt; 650°C)</Descriptions.Item>
                                                <Descriptions.Item label="Clearance Result"><Tag color="green">PASSED</Tag></Descriptions.Item>
                                            </Descriptions>
                                        </>
                                    ) : (
                                        <Alert
                                            message="Textile Quality Validation"
                                            description="Fabric weave uniformity and filament tension parameters verified at 98.2% within tensile tolerance envelope."
                                            type="success"
                                            showIcon
                                        />
                                    )}
                                </div>
                            )}

                            {/* Step 7: Recommendations */}
                            {currentStepIndex === 7 && (
                                <div className="space-y-4">
                                    <Descriptions bordered column={1} size="middle">
                                        <Descriptions.Item label="Final Recommendation">
                                            Approve for next prototype phase with conditional surface grinding on root edge.
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Severity Level">
                                            <Tag color="orange">Moderate Severity</Tag>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Risk Category">
                                            <Tag color="gold">Low-Medium Operational Risk</Tag>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Corrective Action">
                                            Rework root fillet radius (0.2mm depth) and re-verify acoustic resonance.
                                        </Descriptions.Item>
                                    </Descriptions>
                                </div>
                            )}

                            {/* Step 8: Report & Certificate */}
                            {currentStepIndex === 8 && (
                                <div className="space-y-4 text-center py-6">
                                    <FileDoneOutlined className="text-5xl text-green-500 mb-2" />
                                    <Title level={4}>Deliverables Ready for Export</Title>
                                    <Text type="secondary" className="block max-w-md mx-auto mb-4">
                                        The inspection deliverables (Formatted PDF Report, Machine-Readable JSON, Authenticity Certificate) have been compiled.
                                    </Text>
                                    <Space wrap>
                                        <Button
                                            type="primary"
                                            size="large"
                                            icon={<FileDoneOutlined />}
                                            onClick={() => navigate(`/app/projects/${project.id}/report`)}
                                        >
                                            Open Diagnostic Report
                                        </Button>
                                        <Button
                                            size="large"
                                            icon={<SafetyCertificateOutlined />}
                                            onClick={() => navigate(`/app/projects/${project.id}/certificate`)}
                                        >
                                            View Certificate
                                        </Button>
                                    </Space>
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* Right 1 Col: Stage Metadata & Metrics */}
                    <div className="space-y-6">
                        <Card
                            bordered={false}
                            className="shadow-sm"
                            style={{
                                background: isDark ? '#141414' : '#ffffff',
                                borderColor: isDark ? '#303030' : '#f0f0f0',
                                borderRadius: 20,
                            }}
                            title={<span className="font-bold">Inspection Summary</span>}
                        >
                            <div className="space-y-4 text-xs">
                                <div>
                                    <Text type="secondary" className="block">Active Project</Text>
                                    <Text strong className="text-sm">{project.title}</Text>
                                </div>
                                <Divider style={{ margin: '8px 0' }} />
                                <div>
                                    <Text type="secondary" className="block">Project ID</Text>
                                    <Text strong className="font-mono">{project.projectId}</Text>
                                </div>
                                <Divider style={{ margin: '8px 0' }} />
                                <div>
                                    <Text type="secondary" className="block">Domain Engine</Text>
                                    <Tag color={isMechanical ? 'blue' : 'purple'} className="capitalize mt-1">
                                        {project.domain} R&D
                                    </Tag>
                                </div>
                                <Divider style={{ margin: '8px 0' }} />
                                <div>
                                    <Text type="secondary" className="block">Lead Specialist</Text>
                                    <Text strong>{project.engineer || 'Lead Engineer'}</Text>
                                </div>
                                <Divider style={{ margin: '8px 0' }} />
                                <div>
                                    <Text type="secondary" className="block">Pipeline Completion</Text>
                                    <Progress percent={Math.round(((currentStepIndex + 1) / pipelineStages.length) * 100)} size="small" />
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    );
}
