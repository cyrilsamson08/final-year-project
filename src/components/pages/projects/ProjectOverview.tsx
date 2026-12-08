// ============================================
// Project Details / Overview Component (9-Tab Workspace)
// ============================================
import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Card,
    Typography,
    Tabs,
    Tag,
    Button,
    Breadcrumb,
    Space,
    Descriptions,
    Table,
    Progress,
    Timeline,
    Empty,
    Modal,
    Form,
    Input,
    message,
    Alert,
    Spin,
} from 'antd';
import {
    HomeOutlined,
    PlusOutlined,
    RobotOutlined,
    BoxPlotOutlined,
    RadarChartOutlined,
    FilePdfOutlined,
    SafetyCertificateOutlined,
    DownloadOutlined,
    CodeOutlined,
} from '@ant-design/icons';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
} from 'recharts';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import { useManagementStore } from '@store/managementStore';
import { useAuthStore } from '@store/authStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import type { WorkLog } from '@app-types/index';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

// 3D Procedural Mesh Preview for CAD Tab
function SimpleCADViewer({ domain }: { domain: string }) {
    return (
        <Canvas
            camera={{ position: [0, 2, 5], fov: 45 }}
            style={{ width: '100%', height: '100%', display: 'block' }}
        >
            <ambientLight intensity={0.8} />
            <directionalLight position={[5, 10, 5]} intensity={1.5} />
            <OrbitControls autoRotate autoRotateSpeed={1.5} enableZoom={true} />
            {domain === 'textile' ? (
                <mesh position={[0, 0, 0]}>
                    <cylinderGeometry args={[1.5, 1.5, 0.1, 32]} />
                    <meshStandardMaterial color="#c084fc" roughness={0.8} metalness={0.1} />
                </mesh>
            ) : (
                <mesh position={[0, 0, 0]}>
                    <torusKnotGeometry args={[0.9, 0.28, 100, 16]} />
                    <meshStandardMaterial color="#60a5fa" roughness={0.3} metalness={0.7} />
                </mesh>
            )}
        </Canvas>
    );
}

export default function ProjectOverview() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const { user } = useAuthStore();
    const { projects, isLoading } = useProjectStore();
    const { workLogs, addWorkLog, activityLogs } = useManagementStore();

    const [activeTab, setActiveTab] = useState('overview');

    // Work log modal state
    const [isWorkLogModalOpen, setIsWorkLogModalOpen] = useState(false);
    const [logForm] = Form.useForm();

    // JSON View Modal
    const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);

    const project = useMemo(() => {
        return projects.find((p) => p.id === id || p.projectId === id);
    }, [projects, id]);

    const projectWorkLogs = useMemo(() => {
        if (!project) return [];
        return workLogs.filter((w) => w.projectId === project.id || w.projectTitle === project.title);
    }, [workLogs, project]);

    const projectActivities = useMemo(() => {
        if (!project) return [];
        return activityLogs.filter(
            (a) => a.projectId === project.id || a.project.toLowerCase().includes(project.title.toLowerCase())
        );
    }, [activityLogs, project]);

    if (isLoading && !project) {
        return (
            <div className="py-24 text-center">
                <div className="flex flex-col items-center gap-3">
                    <Spin size="large" />
                    <span className="text-slate-500 text-xs font-mono">Loading project from Firestore...</span>
                </div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="py-20 text-center">
                <Empty description="Project not found in current directory." />
                <Button type="primary" className="mt-4" onClick={() => navigate('/app/projects')}>
                    Return to Project Directory
                </Button>
            </div>
        );
    }

    const handleCreateWorkLog = async () => {
        try {
            const values = await logForm.validateFields();
            const newLog: Partial<WorkLog> = {
                employeeId: values.employeeId || 'EMP-1001',
                employeeName: values.employeeName || project.engineer || 'Lead Engineer',
                projectId: project.id,
                projectTitle: project.title,
                date: values.date || new Date().toISOString().split('T')[0],
                startTime: values.startTime || '09:00',
                endTime: values.endTime || '13:00',
                hours: parseFloat(values.hours) || 4,
                task: values.task,
                description: values.description || '',
                status: 'approved',
            };

            await addWorkLog(newLog, user?.uid);

            message.success('Work log created and linked to project in Firestore!');
            setIsWorkLogModalOpen(false);
            logForm.resetFields();
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to create work log';
            message.error(msg);
        }
    };

    // Mock Simulation Chart Data
    const simStressData = [
        { cycle: '0s', vonMises: 120, tolerance: 350, displacement: 0.02 },
        { cycle: '10s', vonMises: 210, tolerance: 350, displacement: 0.05 },
        { cycle: '20s', vonMises: 280, tolerance: 350, displacement: 0.09 },
        { cycle: '30s', vonMises: 310, tolerance: 350, displacement: 0.12 },
        { cycle: '40s', vonMises: 295, tolerance: 350, displacement: 0.11 },
        { cycle: '50s', vonMises: 270, tolerance: 350, displacement: 0.08 },
    ];

    const jsonExportSample = {
        project_id: project.projectId,
        title: project.title,
        domain: project.domain,
        client: project.client,
        organization: project.organization,
        lead_engineer: project.engineer,
        status: project.status,
        detected_defects: [
            { type: 'Fillet Micro-pitting', severity: 'Moderate', confidence: 0.94, location: 'Root Radius X:142 Y:88' },
            { type: 'Localized Shear Skew', severity: 'Low', confidence: 0.89, location: 'Quadrant 2 Z:0.04mm' },
        ],
        engineering_interpretation: 'Specimen structurally compliant within standard ISO manufacturing tolerance envelope.',
        cad_generated: project.domain === 'engineering',
        simulation_completed: project.domain === 'engineering',
        export_timestamp: new Date().toISOString(),
    };

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-12 space-y-6">
                {/* Header & Breadcrumbs */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <Link to="/app/projects">Projects</Link> },
                                { title: project.projectId },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex flex-wrap items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                {project.title}
                            </Title>
                            <Tag color={project.domain === 'engineering' ? 'blue' : 'purple'} className="capitalize font-semibold text-xs px-2.5 py-0.5">
                                {project.domain} R&D
                            </Tag>
                            <Tag color={project.status === 'completed' ? 'green' : 'processing'} className="capitalize font-semibold">
                                {project.status.replace('-', ' ')}
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-xs font-mono">
                            Internal Reference ID: {project.projectId} | Created: {project.createdAt?.slice(0, 10) || project.date}
                        </Text>
                    </div>

                    <Space wrap>
                        <Button
                            type="primary"
                            icon={<RobotOutlined />}
                            size="large"
                            onClick={() => navigate(`/app/projects/${project.id}/analysis`)}
                            style={{ background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)' }}
                        >
                            Open AI Workspace
                        </Button>
                        <Button
                            icon={<CodeOutlined />}
                            size="large"
                            onClick={() => setIsJsonModalOpen(true)}
                        >
                            View JSON
                        </Button>
                    </Space>
                </div>

                {/* Main Tabbed Container */}
                <Card
                    bordered={false}
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0F1726' : '#ffffff',
                        border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
                        borderRadius: 8,
                        boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                >
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        type="card"
                        size="middle"
                        items={[
                            {
                                key: 'overview',
                                label: 'Overview',
                                children: (
                                    <div className="space-y-6 pt-2">
                                        <Descriptions bordered column={{ xs: 1, sm: 2, lg: 3 }} size="middle">
                                            <Descriptions.Item label="Project ID">
                                                <Text copyable strong className="font-mono text-xs">{project.projectId}</Text>
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Domain">
                                                <Tag color={project.domain === 'engineering' ? 'blue' : 'purple'} className="capitalize font-medium">
                                                    {project.domain} R&D
                                                </Tag>
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Priority">
                                                <Tag color={project.priority === 'critical' ? 'red' : project.priority === 'high' ? 'orange' : 'green'} className="capitalize font-semibold">
                                                    {project.priority}
                                                </Tag>
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Client">
                                                {project.client || 'Internal R&D Facility'}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Organization">
                                                {project.organization || 'Advanced Manufacturing Laboratory'}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Lead Specialist">
                                                {project.engineer || 'Lead Engineer'}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Department">
                                                {project.department || 'Inspection Division'}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Start Date">
                                                {project.startDate || project.date}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Target Clearance Date">
                                                {project.expectedEndDate || '2026-09-30'}
                                            </Descriptions.Item>
                                        </Descriptions>

                                        <div>
                                            <Title level={5}>Project Scope & Objectives</Title>
                                            <Paragraph className="text-gray-600 dark:text-gray-300">
                                                {project.description ||
                                                    'Full non-destructive testing (NDT), computer-vision defect identification, automated parametric geometry extraction, and finite element simulation for structural safety clearance.'}
                                            </Paragraph>
                                        </div>

                                        <div className="p-4 rounded-md bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                                            <div className="flex justify-between items-center mb-2">
                                                <Text strong>Inspection Pipeline Progress</Text>
                                                <Text type="secondary">{project.status === 'completed' ? '100% (Certified)' : '75% (In Progress)'}</Text>
                                            </div>
                                            <Progress
                                                percent={project.status === 'completed' ? 100 : 75}
                                                status={project.status === 'completed' ? 'success' : 'active'}
                                                strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
                                            />
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'team',
                                label: 'Team',
                                children: (
                                    <div className="space-y-4 pt-2">
                                        <div className="flex justify-between items-center mb-2">
                                            <Title level={5} style={{ margin: 0 }}>Assigned Research Specialists</Title>
                                            <Button type="dashed" icon={<PlusOutlined />} onClick={() => message.info('Specialist assignment dialog is active in mock mode')}>
                                                Assign Specialist
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                                                        {project.engineer ? project.engineer.split(' ').map(n => n[0]).join('') : 'LE'}
                                                    </div>
                                                    <div>
                                                        <Text strong className="block">{project.engineer || 'Lead Engineer'}</Text>
                                                        <Text type="secondary" className="text-xs">{project.department || 'Lead Specialist'}</Text>
                                                    </div>
                                                    <Tag color="blue" className="ml-auto">Principal</Tag>
                                                </div>
                                            </div>
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold">
                                                        QC
                                                    </div>
                                                    <div>
                                                        <Text strong className="block">Vision QC Team #4</Text>
                                                        <Text type="secondary" className="text-xs">Automated Inspection Node</Text>
                                                    </div>
                                                    <Tag color="purple" className="ml-auto">Reviewer</Tag>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'components',
                                label: 'Components',
                                children: (
                                    <div className="space-y-4 pt-2">
                                        <div className="flex justify-between items-center">
                                            <Title level={5} style={{ margin: 0 }}>Specimens & Sub-assemblies</Title>
                                            <Button type="dashed" icon={<PlusOutlined />} onClick={() => message.info('Component upload trigger')}>
                                                Add Specimen
                                            </Button>
                                        </div>
                                        <Table
                                            dataSource={project.components || [
                                                {
                                                    id: 'cmp-01',
                                                    name: 'Primary Structural Section A',
                                                    type: 'Specimen',
                                                    material: project.domain === 'engineering' ? 'High-strength Alloy' : 'Woven Textile',
                                                    dimensions: '250mm x 120mm x 15mm',
                                                    scanStatus: 'scanned',
                                                    faultsDetected: 2,
                                                    lidarDepthAvailable: project.domain === 'engineering',
                                                },
                                            ]}
                                            rowKey="id"
                                            pagination={false}
                                            scroll={{ x: 'max-content' }}
                                            columns={[
                                                { title: 'Component Name', dataIndex: 'name', key: 'name', render: (t) => <Text strong>{t}</Text> },
                                                { title: 'Material', dataIndex: 'material', key: 'material' },
                                                { title: 'Dimensions', dataIndex: 'dimensions', key: 'dimensions' },
                                                {
                                                    title: 'LiDAR 3D Depth',
                                                    dataIndex: 'lidarDepthAvailable',
                                                    key: 'lidarDepthAvailable',
                                                    render: (v) => <Tag color={v ? 'cyan' : 'default'}>{v ? '3D Point Cloud Available' : 'RGB Only'}</Tag>,
                                                },
                                                {
                                                    title: 'Scan Status',
                                                    dataIndex: 'scanStatus',
                                                    key: 'scanStatus',
                                                    render: (s) => <Tag color="success">{s}</Tag>,
                                                },
                                            ]}
                                        />
                                    </div>
                                ),
                            },
                            {
                                key: 'analysis',
                                label: 'AI Analyses',
                                children: (
                                    <div className="space-y-6 pt-2">
                                        <Alert
                                            message="Simulated Multimodal Gemini & OpenCV Analysis"
                                            description="Results generated via simulated vision neural networks and geometric contour feature extractors."
                                            type="info"
                                            showIcon
                                        />
                                        <Descriptions bordered column={1} size="middle">
                                            <Descriptions.Item label="Material Identification">
                                                {project.domain === 'engineering' ? 'A380 Die-Cast Aluminum Matrix / Inconel 718' : '3/1 Twill Polyester-Cotton 98/2 Blend'}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Classification Confidence">
                                                <Tag color="green" className="font-bold">96.4% Certainty</Tag>
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Visual Anomalies Detected">
                                                {project.domain === 'engineering' ? '2 localized micro-pitting clusters near fillet root (15-20 micron depth).' : '1 localized weft yarn tension variance in quadrant 2.'}
                                            </Descriptions.Item>
                                            <Descriptions.Item label="Gemini Topological Summary">
                                                The specimen exhibits high structural coherence along primary load axes. Surface reflectivity anomalies are restricted to non-critical boundary zones. Re-machining of root face recommended.
                                            </Descriptions.Item>
                                        </Descriptions>
                                        <Button type="primary" icon={<RobotOutlined />} onClick={() => navigate(`/app/projects/${project.id}/analysis`)}>
                                            Launch AI Diagnostics Pipeline
                                        </Button>
                                    </div>
                                ),
                            },
                            {
                                key: 'cad',
                                label: 'CAD Models',
                                children: (
                                    <div className="space-y-4 pt-2">
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <Title level={5} style={{ margin: 0 }}>Parametric 3D CAD Reconstruction</Title>
                                                <Text type="secondary" className="text-xs">Generated from sensor fusion (RGB + LiDAR Point Cloud)</Text>
                                            </div>
                                            <Button type="primary" icon={<BoxPlotOutlined />} onClick={() => navigate(`/app/projects/${project.id}/cad`)}>
                                                Open Full CAD Environment
                                            </Button>
                                        </div>
                                        <div className="h-72 w-full rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-black/5 relative">
                                            <SimpleCADViewer domain={project.domain} />
                                            <div className="absolute top-3 left-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full backdrop-blur-md">
                                                Interactive 3D Viewport (Rotate & Zoom)
                                            </div>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'simulation',
                                label: 'Simulations',
                                children: (
                                    <div className="space-y-6 pt-2">
                                        <div className="flex justify-between items-center">
                                            <Title level={5} style={{ margin: 0 }}>Finite Element Stress & Thermal Dynamics</Title>
                                            <Button type="primary" icon={<RadarChartOutlined />} onClick={() => navigate(`/app/projects/${project.id}/simulation`)}>
                                                Run Simulation Suite
                                            </Button>
                                        </div>
                                        <div className="h-64 w-full">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={simStressData}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                                                    <XAxis dataKey="cycle" />
                                                    <YAxis />
                                                    <RechartsTooltip />
                                                    <Legend />
                                                    <Line type="monotone" dataKey="vonMises" name="Von Mises Stress (MPa)" stroke="#3b82f6" strokeWidth={2} />
                                                    <Line type="monotone" dataKey="tolerance" name="Yield Limit (MPa)" stroke="#ef4444" strokeDasharray="5 5" />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'worklogs',
                                label: `Work Logs (${projectWorkLogs.length})`,
                                children: (
                                    <div className="space-y-4 pt-2">
                                        <div className="flex justify-between items-center">
                                            <Title level={5} style={{ margin: 0 }}>Project Work Logs</Title>
                                            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsWorkLogModalOpen(true)}>
                                                Log Work
                                            </Button>
                                        </div>
                                        {projectWorkLogs.length === 0 ? (
                                             <Empty description="No work logs recorded for this project yet." />
                                        ) : (
                                            <Table
                                                dataSource={projectWorkLogs}
                                                rowKey="id"
                                                pagination={{ pageSize: 5 }}
                                                scroll={{ x: 'max-content' }}
                                                columns={[
                                                    { title: 'Date', dataIndex: 'date', key: 'date' },
                                                    { title: 'Employee', dataIndex: 'employeeName', key: 'employeeName', render: (t) => <Text strong>{t}</Text> },
                                                    { title: 'Hours', dataIndex: 'hours', key: 'hours', render: (h) => <Tag color="blue">{h} hrs</Tag> },
                                                    { title: 'Task & Details', dataIndex: 'task', key: 'task', render: (t, r) => (
                                                        <div>
                                                            <div className="font-medium">{t}</div>
                                                            <div className="text-xs text-gray-400">{r.description}</div>
                                                        </div>
                                                    )},
                                                    { title: 'Status', dataIndex: 'status', key: 'status', render: (s) => <Tag color="success">{s}</Tag> },
                                                ]}
                                            />
                                        )}
                                    </div>
                                ),
                            },
                            {
                                key: 'reports',
                                label: 'Reports & Clearance',
                                children: (
                                    <div className="space-y-4 pt-2">
                                        <div className="flex justify-between items-center">
                                            <Title level={5} style={{ margin: 0 }}>Audit Deliverables</Title>
                                            <Space>
                                                <Button icon={<FilePdfOutlined />} onClick={() => navigate(`/app/projects/${project.id}/report`)}>
                                                    Open Report Viewer
                                                </Button>
                                                <Button type="primary" icon={<SafetyCertificateOutlined />} onClick={() => navigate(`/app/projects/${project.id}/certificate`)}>
                                                    View Certificate
                                                </Button>
                                            </Space>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                                                <Text strong className="block mb-1">Formal PDF Diagnostic Report</Text>
                                                <Text type="secondary" className="text-xs block mb-3">Structured inspection document with Gemini RCA, CV contours & FEA charts.</Text>
                                                <Button size="small" icon={<FilePdfOutlined />} onClick={() => navigate(`/app/projects/${project.id}/report`)}>
                                                    Preview Report
                                                </Button>
                                            </div>
                                            <div className="p-4 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
                                                <Text strong className="block mb-1">Authenticity Certificate</Text>
                                                <Text type="secondary" className="text-xs block mb-3">Cryptographically sealed clearance certificate with verifiable QR payload.</Text>
                                                <Button size="small" type="primary" icon={<SafetyCertificateOutlined />} onClick={() => navigate(`/app/projects/${project.id}/certificate`)}>
                                                    Mint Certificate
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'history',
                                label: 'Activity History',
                                children: (
                                    <div className="space-y-4 pt-2">
                                        <Title level={5} style={{ margin: 0 }}>Audit Trail & Timeline</Title>
                                        {projectActivities.length === 0 ? (
                                            <Timeline
                                                items={[
                                                    { color: 'green', children: 'Project created and initialized in directory.' },
                                                    { color: 'blue', children: 'Specimen scan uploaded to AI pipeline.' },
                                                    { color: 'blue', children: 'Defect detection and Gemini interpretation completed.' },
                                                    { color: 'purple', children: 'Parametric CAD reconstruction generated.' },
                                                    { color: 'green', children: 'Audit report & certificate ready.' },
                                                ]}
                                            />
                                        ) : (
                                            <Timeline
                                                items={projectActivities.map((act) => ({
                                                    color: act.type.includes('completed') || act.type.includes('created') ? 'green' : 'blue',
                                                    children: (
                                                        <div>
                                                            <Text strong>{act.action}</Text> - <Text type="secondary">{act.user} ({act.time})</Text>
                                                        </div>
                                                    ),
                                                }))}
                                            />
                                        )}
                                    </div>
                                ),
                            },
                        ]}
                    />
                </Card>

                {/* Create Work Log Modal */}
                <Modal
                    title="Log Project Work Hours"
                    open={isWorkLogModalOpen}
                    onOk={handleCreateWorkLog}
                    onCancel={() => setIsWorkLogModalOpen(false)}
                    okText="Submit Log"
                >
                    <Form form={logForm} layout="vertical" className="mt-4">
                        <Form.Item name="employeeName" label="Employee" initialValue={project.engineer || 'Lead Engineer'}>
                            <Input />
                        </Form.Item>
                        <div className="grid grid-cols-2 gap-4">
                            <Form.Item name="date" label="Date" initialValue={new Date().toISOString().split('T')[0]}>
                                <Input type="date" />
                            </Form.Item>
                            <Form.Item name="hours" label="Hours Spent" initialValue="4.0" rules={[{ required: true }]}>
                                <Input type="number" step="0.5" />
                            </Form.Item>
                        </div>
                        <Form.Item name="task" label="Task Title" rules={[{ required: true, message: 'Task is required' }]}>
                            <Input placeholder="e.g. LiDAR point cloud refinement" />
                        </Form.Item>
                        <Form.Item name="description" label="Details & Observations">
                            <TextArea rows={3} placeholder="Describe technical procedures executed..." />
                        </Form.Item>
                    </Form>
                </Modal>

                {/* JSON View Modal */}
                <Modal
                    title="Machine-Readable JSON Schema Export"
                    open={isJsonModalOpen}
                    onOk={() => setIsJsonModalOpen(false)}
                    onCancel={() => setIsJsonModalOpen(false)}
                    okText="Close"
                    width={680}
                >
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400 font-mono text-xs overflow-x-auto max-h-96">
                        <pre>{JSON.stringify(jsonExportSample, null, 2)}</pre>
                    </div>
                    <div className="mt-3 flex justify-end">
                        <Button
                            icon={<DownloadOutlined />}
                            onClick={() => {
                                const blob = new Blob([JSON.stringify(jsonExportSample, null, 2)], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `${project.projectId}-audit.json`;
                                a.click();
                                message.success('JSON file exported successfully!');
                            }}
                        >
                            Download JSON File
                        </Button>
                    </div>
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
