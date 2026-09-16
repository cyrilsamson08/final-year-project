// ============================================
// Reports Catalog & Diagnostic Report Viewer
// ============================================
import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    Card,
    Table,
    Typography,
    Tag,
    Button,
    Space,
    Breadcrumb,
    Modal,
    Drawer,
    Descriptions,
    Alert,
    message,
    Timeline,
    Divider,
} from 'antd';
import {
    HomeOutlined,
    FilePdfOutlined,
    EyeOutlined,
    DownloadOutlined,
    CodeOutlined,
    SafetyCertificateOutlined,
    InfoCircleOutlined,
    CheckCircleOutlined,
} from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { mockReportItems } from '@utils/mockData';
import type { ColumnsType } from 'antd/es/table';
import type { ReportItem } from '@app-types/index';

const { Title, Text, Paragraph } = Typography;

export default function Report() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const { projects } = useProjectStore();

    const [reportsList, setReportsList] = useState<ReportItem[]>(mockReportItems);
    const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
    const [isPreviewDrawerOpen, setIsPreviewDrawerOpen] = useState(false);
    const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);

    // If param :id is passed, get specific project
    const currentProject = useMemo(() => {
        if (!id) return null;
        return projects.find((p) => p.id === id || p.projectId === id);
    }, [projects, id]);

    const handleDownloadPDF = (report: ReportItem) => {
        const textContent = `
================================================================================
IVD-APS INTELLIGENT VISION DIAGNOSTICS & AUTOMATED PARAMETRIC SIMULATION
AUDIT REPORT & CLEARANCE SUMMARY
================================================================================
Report Reference: REP-${report.id}
Project: ${report.projectTitle} (${report.projectId})
Component: ${report.component}
Domain: ${report.domain.toUpperCase()} R&D
Audit Date: ${report.date}
Clearance Status: ${report.clearanceResult}
Severity Level: ${report.severity.toUpperCase()}

ANALYSIS SUMMARY:
${report.analysisSummary}

TOPOLOGICAL DIAGNOSTICS:
- Multi-scale OpenCV Edge Kernels: Structural Coherence 98.6%
- Gemini Generative Root Cause Analysis: Compliant with ISO 13348 Limits
- Finite Element Simulation: Stress Bounds Verified (SF > 1.8)

VERIFICATION HASH: 0x8f2a99c4b1e56d78a9c2014f

================================================================================
Notice: This document is an enterprise-verified audit record produced by IVD-APS.
================================================================================
`;
        const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `IVD-APS_${report.projectTitle.replace(/\s+/g, '_')}_AuditReport.txt`;
        a.click();
        message.success(`Downloaded inspection report package for ${report.projectTitle}`);
    };

    const generateJsonForReport = (report: ReportItem) => {
        return {
            project_id: report.projectId,
            component_id: `CMP-${report.id}`,
            component_type: report.domain === 'engineering' ? 'Mechanical' : 'Textile',
            detected_defects: [
                {
                    type: report.domain === 'engineering' ? 'Surface Crack' : 'Weft Skew',
                    location: 'Edge Region A',
                    confidence: 0.94,
                },
            ],
            severity: report.severity,
            confidence: 0.94,
            risk_category: report.severity === 'high' ? 'High' : 'Medium',
            recommendation: report.analysisSummary,
            workflow_executed: report.domain === 'engineering' ? 'Mechanical Engineering Module' : 'Textile Quality Module',
            cad_generated: report.domain === 'engineering',
            simulation_completed: report.domain === 'engineering',
            simulation_summary:
                report.domain === 'engineering'
                    ? {
                          stress_analysis: 'Within tolerance envelope',
                          deformation_analysis: '0.08mm minor deviation detected',
                      }
                    : undefined,
            generated_at: new Date().toISOString(),
        };
    };

    const columns: ColumnsType<ReportItem> = [
        {
            title: 'Project Title & ID',
            dataIndex: 'projectTitle',
            key: 'projectTitle',
            render: (title, record) => (
                <div className="flex flex-col">
                    <Text strong>{title}</Text>
                    <Text type="secondary" className="text-xs font-mono">{record.projectId}</Text>
                </div>
            ),
        },
        {
            title: 'Component',
            dataIndex: 'component',
            key: 'component',
            render: (cmp) => <Text strong>{cmp}</Text>,
        },
        {
            title: 'Domain',
            dataIndex: 'domain',
            key: 'domain',
            render: (domain) => (
                <Tag color={domain === 'engineering' ? 'blue' : 'purple'} className="capitalize">
                    {domain} R&D
                </Tag>
            ),
        },
        {
            title: 'Report Type',
            dataIndex: 'reportType',
            key: 'reportType',
            render: (type) => <Tag color="cyan">{type}</Tag>,
        },
        {
            title: 'Clearance Result',
            dataIndex: 'clearanceResult',
            key: 'clearanceResult',
            render: (res) => (
                <Tag color={res === 'Passed' ? 'success' : res === 'Conditional Pass' ? 'warning' : 'error'}>
                    {res}
                </Tag>
            ),
        },
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
        },
        {
            title: 'Actions',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Space size="small" wrap>
                    <Button
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => {
                            setSelectedReport(record);
                            setIsPreviewDrawerOpen(true);
                        }}
                    >
                        Preview
                    </Button>
                    <Button
                        type="primary"
                        size="small"
                        icon={<DownloadOutlined />}
                        onClick={() => handleDownloadPDF(record)}
                    >
                        PDF
                    </Button>
                    <Button
                        size="small"
                        icon={<CodeOutlined />}
                        onClick={() => {
                            setSelectedReport(record);
                            setIsJsonModalOpen(true);
                        }}
                    >
                        JSON
                    </Button>
                    <Button
                        size="small"
                        icon={<SafetyCertificateOutlined />}
                        onClick={() => navigate(`/app/projects/${record.projectId}/certificate`)}
                    >
                        Certificate
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-12 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: 'Analysis' },
                                { title: 'Reports' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Inspection & Diagnostic Reports
                            </Title>
                            <Tag color="blue" className="font-semibold px-2.5 py-0.5">
                                {reportsList.length} Generated Deliverables
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Enterprise clearance documentation, machine-readable JSON schemas, and audit logs.
                        </Text>
                    </div>
                </div>

                {/* Demo Alert */}
                <Alert
                    message="Demo / Simulated Report Generation"
                    description="Exported PDF deliverables and JSON schemas comply with the IVD-APS Enterprise Software Specification. Data is formatted in interactive demo mode."
                    type="info"
                    showIcon
                    icon={<InfoCircleOutlined />}
                    closable
                />

                {/* Reports Catalog */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                >
                    <Table
                        columns={columns}
                        dataSource={reportsList}
                        rowKey="id"
                        pagination={{ pageSize: 8 }}
                        className="overflow-x-auto"
                    />
                </Card>

                {/* Preview Drawer */}
                <Drawer
                    title={<span className="font-bold">Diagnostic Report Preview — {selectedReport?.projectTitle}</span>}
                    placement="right"
                    width={640}
                    open={isPreviewDrawerOpen}
                    onClose={() => setIsPreviewDrawerOpen(false)}
                    extra={
                        <Space>
                            <Button
                                type="primary"
                                icon={<DownloadOutlined />}
                                onClick={() => selectedReport && handleDownloadPDF(selectedReport)}
                            >
                                Download
                            </Button>
                        </Space>
                    }
                >
                    {selectedReport && (
                        <div className="space-y-6">
                            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                                <Title level={4} style={{ margin: 0 }}>
                                    {selectedReport.reportType}
                                </Title>
                                <Text type="secondary" className="text-xs font-mono">
                                    Project ID: {selectedReport.projectId} • Component: {selectedReport.component}
                                </Text>
                            </div>

                            <Descriptions bordered column={1} size="middle">
                                <Descriptions.Item label="Clearance Result">
                                    <Tag color={selectedReport.clearanceResult === 'Passed' ? 'green' : 'orange'}>
                                        {selectedReport.clearanceResult}
                                    </Tag>
                                </Descriptions.Item>
                                <Descriptions.Item label="Domain Module">
                                    {selectedReport.domain.toUpperCase()} R&D Module
                                </Descriptions.Item>
                                <Descriptions.Item label="Date of Audit">
                                    {selectedReport.date}
                                </Descriptions.Item>
                                <Descriptions.Item label="Engineering Findings">
                                    {selectedReport.analysisSummary}
                                </Descriptions.Item>
                            </Descriptions>

                            <div>
                                <Title level={5}>Audit Timeline</Title>
                                <Timeline
                                    items={[
                                        { color: 'green', children: 'Specimen image & 3D LiDAR point cloud received.' },
                                        { color: 'green', children: 'OpenCV kernels segmented surface contours.' },
                                        { color: 'green', children: 'Gemini reasoning derived root cause interpretation.' },
                                        { color: 'green', children: 'Parametric CAD & FEA simulation verified.' },
                                        { color: 'blue', children: 'Manufacturing clearance certificate issued.' },
                                    ]}
                                />
                            </div>
                        </div>
                    )}
                </Drawer>

                {/* JSON View Modal */}
                <Modal
                    title="Machine-Readable JSON Output (SDD Section 21)"
                    open={isJsonModalOpen}
                    onOk={() => setIsJsonModalOpen(false)}
                    onCancel={() => setIsJsonModalOpen(false)}
                    okText="Close"
                    width={680}
                >
                    {selectedReport && (
                        <div>
                            <div className="p-4 rounded-xl bg-gray-900 text-green-400 font-mono text-xs overflow-x-auto max-h-96">
                                <pre>{JSON.stringify(generateJsonForReport(selectedReport), null, 2)}</pre>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <Button
                                    icon={<DownloadOutlined />}
                                    onClick={() => {
                                        const blob = new Blob([JSON.stringify(generateJsonForReport(selectedReport), null, 2)], {
                                            type: 'application/json',
                                        });
                                        const url = URL.createObjectURL(blob);
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.download = `${selectedReport.projectId}-audit.json`;
                                        a.click();
                                        message.success('JSON export downloaded');
                                    }}
                                >
                                    Download JSON
                                </Button>
                            </div>
                        </div>
                    )}
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
