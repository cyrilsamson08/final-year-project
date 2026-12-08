// ============================================
// AI Project Workspace — End-to-End IVD-APS Pipeline
// ============================================
import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Card,
    Typography,
    Button,
    Steps,
    Breadcrumb,
    Progress,
    Alert,
    Descriptions,
    Space,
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

    const renderBadgeStatus = (status: 'pending' | 'processing' | 'completed' | 'failed') => {
        switch (status) {
            case 'completed':
                return (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircleFilled className="text-[10px]" /> COMPLETED
                    </span>
                );
            case 'processing':
                return (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                        <SyncOutlined spin className="text-[10px]" /> PROCESSING
                    </span>
                );
            case 'failed':
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                        FAILED
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                        PENDING
                    </span>
                );
        }
    };

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-8 space-y-5">
                {/* Breadcrumbs & Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app" className="text-slate-500"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <Link to="/app/projects" className="text-slate-500">Projects</Link> },
                                { title: <Link to={`/app/projects/${project.id}`} className="text-slate-500">{project.projectId}</Link> },
                                { title: <span className="font-semibold text-slate-700 dark:text-slate-300">AI Workspace</span> },
                            ]}
                            className="mb-1.5 text-xs"
                        />
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Title level={3} style={{ margin: 0, fontWeight: 700, fontSize: '20px' }} className="text-slate-900 dark:text-slate-100">
                                AI Project Workspace
                            </Title>
                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                                9-STAGE PIPELINE
                            </span>
                            <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                                isMechanical
                                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900'
                                    : 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-900'
                            }`}>
                                {project.domain?.toUpperCase()} MODE
                            </span>
                        </div>
                        <Text type="secondary" className="text-xs text-slate-500 dark:text-slate-400">
                            Real-time diagnostics combining OpenCV edge extraction, Gemini generative engineering interpretation, and conditional simulation
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            type="primary"
                            icon={<PlayCircleOutlined />}
                            size="middle"
                            loading={isRunningAuto}
                            onClick={handleRunFullSequence}
                            className="bg-blue-600 hover:bg-blue-700 text-xs font-medium"
                        >
                            Run Automated Sequence
                        </Button>
                        <Button
                            size="middle"
                            icon={<ArrowRightOutlined />}
                            onClick={handleRunNextStep}
                            className="text-xs font-medium"
                        >
                            Step Forward
                        </Button>
                    </Space>
                </div>

                {/* Demo Banner */}
                <Alert
                    message={
                        <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                            Simulated / Demo Mode Pipeline Execution
                        </span>
                    }
                    description={
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                            This workspace demonstrates the full IVD-APS vision diagnostic workflow. Computer vision inference, Gemini multimodal reasoning, parametric CAD synthesis, and FEA calculations run in interactive simulation mode.
                        </span>
                    }
                    type="info"
                    showIcon
                    icon={<InfoCircleOutlined className="text-blue-600 dark:text-blue-400" />}
                    closable
                    className="border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 rounded-md"
                />

                {/* Pipeline Progression Stepper */}
                <Card
                    bordered={false}
                    style={{
                        borderRadius: 8,
                        background: isDark ? '#0F1726' : '#ffffff',
                        border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                    styles={{ body: { padding: '16px' } }}
                >
                    <div className="overflow-x-auto pb-1 custom-scrollbar">
                        <Steps
                            current={currentStepIndex}
                            onChange={setCurrentStepIndex}
                            size="small"
                            className="min-w-[780px]"
                            items={pipelineStages.map((stg, i) => ({
                                title: <span className="text-xs font-medium">{stg.title}</span>,
                                icon: stg.icon,
                                subTitle: renderBadgeStatus(stepStatuses[i] || 'pending'),
                                description: stg.optional ? <span className="text-[10px] text-slate-400 font-mono">(Mechanical)</span> : undefined,
                            }))}
                        />
                    </div>
                </Card>

                {/* Active Diagnostic Viewport */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    {/* Left 2 Cols: Visual Canvas & Detection Output */}
                    <div className="lg:col-span-2 space-y-5">
                        <Card
                            bordered={false}
                            style={{
                                borderRadius: 8,
                                background: isDark ? '#0F1726' : '#ffffff',
                                border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                                boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                            }}
                            title={
                                <div className="flex justify-between items-center py-1">
                                    <div className="flex items-center gap-2">
                                        <ScanOutlined className="text-blue-600 dark:text-blue-400 text-sm" />
                                        <span className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-100">
                                            Stage {currentStepIndex + 1}: {pipelineStages[currentStepIndex].title}
                                        </span>
                                    </div>
                                    {renderBadgeStatus(stepStatuses[currentStepIndex] || 'pending')}
                                </div>
                            }
                        >
                            {/* Step 0: Upload Component */}
                            {currentStepIndex === 0 && (
                                <div className="space-y-4 text-center py-6">
                                    <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto text-xl border border-blue-200 dark:border-blue-900">
                                        <CloudUploadOutlined />
                                    </div>
                                    <Title level={5} style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Component Ingestion Verified</Title>
                                    <Text type="secondary" className="max-w-md mx-auto block text-xs">
                                        Specimen image and spatial metrics successfully ingested into IVD-APS platform layer for {project.title}.
                                    </Text>
                                    <div className="mt-4 p-3 rounded-md max-w-sm mx-auto bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-left text-xs font-mono">
                                        <div className="text-slate-700 dark:text-slate-300">Target: {project.title}</div>
                                        <div className="text-slate-500 dark:text-slate-400">Resolution: 3840 x 2160 (4K Optical)</div>
                                        <div className="text-slate-500 dark:text-slate-400">Spatial Channels: LiDAR Point Cloud (1.2M points)</div>
                                    </div>
                                </div>
                            )}

                            {/* Step 1: AI Classification */}
                            {currentStepIndex === 1 && (
                                <div className="space-y-4">
                                    <div className="relative rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 max-h-72 flex items-center justify-center bg-slate-950">
                                        <img
                                            src={project.imageUrl || 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=600&q=80'}
                                            alt="Specimen"
                                            className="w-full object-cover max-h-72"
                                        />
                                        <div className="absolute top-3 left-3 bg-slate-900/85 border border-slate-700 text-white px-2.5 py-1 rounded text-xs font-mono backdrop-blur-md">
                                            Domain: <strong className="uppercase text-blue-400">{project.domain}</strong>
                                        </div>
                                    </div>
                                    <Descriptions bordered column={2} size="small">
                                        <Descriptions.Item label="Identified Class">{isMechanical ? 'Die-Cast Metal / Superalloy' : 'High-density Technical Weave'}</Descriptions.Item>
                                        <Descriptions.Item label="Confidence">
                                            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">96.8% Match</span>
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Assigned Module">{isMechanical ? 'Mechanical Engineering Module' : 'Fabric Quality Module'}</Descriptions.Item>
                                        <Descriptions.Item label="Orchestrator Routing">Automatic (Confidence &gt; 90%)</Descriptions.Item>
                                    </Descriptions>
                                </div>
                            )}

                            {/* Step 2: Defect Detection */}
                            {currentStepIndex === 2 && (
                                <div className="space-y-4">
                                    <div className="relative rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 max-h-72 bg-black flex items-center justify-center">
                                        <img
                                            src={project.imageUrl || 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=600&q=80'}
                                            alt="Annotated Defect"
                                            className="w-full object-cover opacity-80"
                                        />
                                        {/* Overlay bounding boxes */}
                                        <div className="absolute top-[35%] left-[25%] w-28 h-16 border-2 border-rose-500 rounded bg-rose-500/20 flex items-start justify-start p-1">
                                            <span className="bg-rose-600 text-white text-[9px] font-mono font-bold px-1 rounded-xs">#1 Micro-crack (94.2%)</span>
                                        </div>
                                        <div className="absolute top-[55%] left-[60%] w-24 h-20 border-2 border-amber-500 rounded bg-amber-500/20 flex items-start justify-start p-1">
                                            <span className="bg-amber-600 text-white text-[9px] font-mono font-bold px-1 rounded-xs">#2 Surface Pitting (88.7%)</span>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-2.5 rounded-md bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/60">
                                            <span className="text-rose-700 dark:text-rose-400 font-semibold block text-xs">Defect #1: Micro-Fracture</span>
                                            <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400">Loc: X:142 Y:88 | Sev: High | Conf: 94.2%</span>
                                        </div>
                                        <div className="p-2.5 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60">
                                            <span className="text-amber-700 dark:text-amber-400 font-semibold block text-xs">Defect #2: Localized Pitting</span>
                                            <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400">Loc: X:310 Y:210 | Sev: Moderate | Conf: 88.7%</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 3: Gemini Interpretation */}
                            {currentStepIndex === 3 && (
                                <div className="space-y-4">
                                    <div className="p-3.5 rounded-md bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 space-y-2">
                                        <div className="flex items-center gap-2">
                                            <ExperimentOutlined className="text-blue-600 dark:text-blue-400 text-base" />
                                            <Title level={5} style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>Generative Engineering Interpretation (Gemini)</Title>
                                        </div>
                                        <Paragraph className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 mb-0">
                                            "Multimodal reasoning indicates that the detected micro-fissure at coordinate X:142 Y:88 is aligned with the principal shear trajectory of the component. While surface pitting at X:310 is cosmetic, the shear root defect warrants localized parametric re-machining before mechanical load testing."
                                        </Paragraph>
                                    </div>
                                    <Descriptions bordered column={2} size="small">
                                        <Descriptions.Item label="Material Integrity Score"><span className="font-mono font-bold">88 / 100</span></Descriptions.Item>
                                        <Descriptions.Item label="Risk Category"><span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">MEDIUM RISK</span></Descriptions.Item>
                                        <Descriptions.Item label="Root Cause Hypothesis">Thermal contraction rate differential during die casting cycle.</Descriptions.Item>
                                        <Descriptions.Item label="Corrective Action">Perform 0.2mm surface skimming along root flange.</Descriptions.Item>
                                    </Descriptions>
                                </div>
                            )}

                            {/* Step 4: Domain Selection */}
                            {currentStepIndex === 4 && (
                                <div className="space-y-4 py-2">
                                    <div className="p-4 rounded-md bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-center space-y-1">
                                        <PartitionOutlined className="text-3xl text-blue-600 dark:text-blue-400 mb-1" />
                                        <Title level={5} style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>Domain Orchestrator Dispatched</Title>
                                        <Text type="secondary" className="block text-xs">
                                            Active Engine: <strong>{isMechanical ? 'Mechanical CAD & FEA Simulation Pipeline' : 'Fabric Weave Metrology Pipeline'}</strong>
                                        </Text>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className={`p-3 rounded-md border ${isMechanical ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/20' : 'border-slate-200 dark:border-slate-800 opacity-60'}`}>
                                            <span className="font-semibold block text-xs mb-0.5 text-slate-800 dark:text-slate-200">Mechanical Engine</span>
                                            <span className="text-[11px] text-slate-500 block">Parametric CAD generation + FEA stress analysis.</span>
                                            {isMechanical && <span className="inline-block mt-2 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">ACTIVE ROUTE</span>}
                                        </div>
                                        <div className={`p-3 rounded-md border ${!isMechanical ? 'border-purple-500 bg-purple-50/20 dark:bg-purple-950/20' : 'border-slate-200 dark:border-slate-800 opacity-60'}`}>
                                            <span className="font-semibold block text-xs mb-0.5 text-slate-800 dark:text-slate-200">Textile Engine</span>
                                            <span className="text-[11px] text-slate-500 block">Warp/weft tension verification + weave density.</span>
                                            {!isMechanical && <span className="inline-block mt-2 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">ACTIVE ROUTE</span>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 5: CAD Reconstruction */}
                            {currentStepIndex === 5 && (
                                <div className="space-y-4">
                                    {isMechanical ? (
                                        <>
                                            <div className="h-64 w-full rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 relative">
                                                <Canvas
                                                    camera={{ position: [0, 2, 5], fov: 45 }}
                                                    style={{ width: '100%', height: '100%', display: 'block' }}
                                                >
                                                    <ambientLight intensity={0.8} />
                                                    <directionalLight position={[5, 10, 5]} intensity={1.5} />
                                                    <OrbitControls autoRotate enableZoom={true} />
                                                    <mesh position={[0, 0, 0]}>
                                                        <torusKnotGeometry args={[0.9, 0.28, 100, 16]} />
                                                        <meshStandardMaterial color="#2563eb" roughness={0.3} metalness={0.7} />
                                                    </mesh>
                                                </Canvas>
                                                <div className="absolute top-3 left-3 bg-slate-900/80 border border-slate-700 text-white text-[11px] font-mono px-2.5 py-1 rounded">
                                                    Parametric STEP Reconstruction (Three.js)
                                                </div>
                                            </div>
                                            <Descriptions bordered column={2} size="small">
                                                <Descriptions.Item label="Geometric Tolerance"><span className="font-mono font-semibold text-emerald-600">99.4% ISO Match</span></Descriptions.Item>
                                                <Descriptions.Item label="Export Format">STEP / IGES / STL</Descriptions.Item>
                                            </Descriptions>
                                        </>
                                    ) : (
                                        <Alert
                                            message="Conditional Pipeline Notice"
                                            description="Parametric 3D CAD Reconstruction is conditionally bypassed for Textile domain specimens as geometric solid reconstruction is not required."
                                            type="info"
                                            showIcon
                                            className="rounded-md"
                                        />
                                    )}
                                </div>
                            )}

                            {/* Step 6: Simulation */}
                            {currentStepIndex === 6 && (
                                <div className="space-y-4">
                                    {isMechanical ? (
                                        <>
                                            <div className="p-3.5 rounded-md bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">FEA Contact Stress Tolerance</span>
                                                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                                                        SAFETY FACTOR: 2.15 (PASS)
                                                    </span>
                                                </div>
                                                <Progress percent={86} strokeColor="#10b981" size="small" />
                                            </div>
                                            <Descriptions bordered column={2} size="small">
                                                <Descriptions.Item label="Max Stress"><span className="font-mono">285 MPa</span></Descriptions.Item>
                                                <Descriptions.Item label="Deformation"><span className="font-mono">0.08 mm</span></Descriptions.Item>
                                                <Descriptions.Item label="Thermal Bound">Passed (&lt; 650°C)</Descriptions.Item>
                                                <Descriptions.Item label="Compliance"><span className="text-emerald-600 font-semibold">PASSED</span></Descriptions.Item>
                                            </Descriptions>
                                        </>
                                    ) : (
                                        <Alert
                                            message="Textile Quality Validation"
                                            description="Fabric weave uniformity and filament tension parameters verified at 98.2% within tensile tolerance envelope."
                                            type="success"
                                            showIcon
                                            className="rounded-md"
                                        />
                                    )}
                                </div>
                            )}

                            {/* Step 7: Recommendations */}
                            {currentStepIndex === 7 && (
                                <div className="space-y-4">
                                    <Descriptions bordered column={1} size="small">
                                        <Descriptions.Item label="Final Engineering Recommendation">
                                            Approve for prototype batch validation with conditional surface grinding on root edge.
                                        </Descriptions.Item>
                                        <Descriptions.Item label="Severity Level">
                                            <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800">MODERATE SEVERITY</span>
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
                                    <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto text-xl border border-emerald-200 dark:border-emerald-900">
                                        <FileDoneOutlined />
                                    </div>
                                    <Title level={5} style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Inspection Deliverables Compiled</Title>
                                    <Text type="secondary" className="block max-w-md mx-auto text-xs">
                                        Engineering Diagnostic Report and Cryptographic Authenticity Certificate have been compiled and verified.
                                    </Text>
                                    <Space wrap className="pt-2">
                                        <Button
                                            type="primary"
                                            size="middle"
                                            icon={<FileDoneOutlined />}
                                            onClick={() => navigate(`/app/projects/${project.id}/report`)}
                                            className="bg-blue-600 hover:bg-blue-700 text-xs font-medium"
                                        >
                                            Open Diagnostic Report
                                        </Button>
                                        <Button
                                            size="middle"
                                            icon={<SafetyCertificateOutlined />}
                                            onClick={() => navigate(`/app/projects/${project.id}/certificate`)}
                                            className="text-xs font-medium"
                                        >
                                            View Certificate
                                        </Button>
                                    </Space>
                                </div>
                            )}
                        </Card>
                    </div>

                    {/* Right 1 Col: Stage Metadata & Metrics */}
                    <div className="space-y-5">
                        <Card
                            bordered={false}
                            style={{
                                borderRadius: 8,
                                background: isDark ? '#0F1726' : '#ffffff',
                                border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                                boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                            }}
                            title={<span className="font-semibold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">Specimen Metadata</span>}
                        >
                            <div className="space-y-3 text-xs">
                                <div>
                                    <Text type="secondary" className="block text-[11px]">Active Specimen</Text>
                                    <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">{project.title}</span>
                                </div>
                                <Divider style={{ margin: '6px 0' }} />
                                <div>
                                    <Text type="secondary" className="block text-[11px]">Project ID</Text>
                                    <span className="font-mono text-xs text-slate-700 dark:text-slate-300">{project.projectId}</span>
                                </div>
                                <Divider style={{ margin: '6px 0' }} />
                                <div>
                                    <Text type="secondary" className="block text-[11px]">Domain Module</Text>
                                    <span className={`inline-block text-[10px] font-mono font-semibold px-2 py-0.5 rounded mt-0.5 ${
                                        isMechanical
                                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900'
                                            : 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400 border border-purple-200 dark:border-purple-900'
                                    }`}>
                                        {project.domain?.toUpperCase()} R&D
                                    </span>
                                </div>
                                <Divider style={{ margin: '6px 0' }} />
                                <div>
                                    <Text type="secondary" className="block text-[11px]">Lead Specialist</Text>
                                    <span className="font-medium text-slate-800 dark:text-slate-200">{project.engineer || 'Lead Engineer'}</span>
                                </div>
                                <Divider style={{ margin: '6px 0' }} />
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <Text type="secondary" className="text-[11px]">Pipeline Completion</Text>
                                        <span className="font-mono font-bold text-xs text-blue-600 dark:text-blue-400">
                                            {Math.round(((currentStepIndex + 1) / pipelineStages.length) * 100)}%
                                        </span>
                                    </div>
                                    <Progress percent={Math.round(((currentStepIndex + 1) / pipelineStages.length) * 100)} size="small" showInfo={false} strokeColor="#2563eb" />
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>
            </div>
        </ErrorBoundary>
    );
}

