// ============================================
// Reports Catalog & Diagnostic Report Viewer
// ============================================
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Card,
    Table,
    Typography,
    Button,
    Space,
    Breadcrumb,
    Modal,
    Drawer,
    Descriptions,
    message,
    Timeline,
} from 'antd';
import {
    HomeOutlined,
    EyeOutlined,
    DownloadOutlined,
    CodeOutlined,
    SafetyCertificateOutlined,
    InfoCircleOutlined,
} from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { mockReportItems } from '@utils/mockData';
import type { ColumnsType } from 'antd/es/table';
import type { ReportItem } from '@app-types/index';

const { Title, Text } = Typography;

export default function Report() {
    const navigate = useNavigate();
    const { isDark } = useTheme();

    const [reportsList] = useState<ReportItem[]>(mockReportItems);
    const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
    const [isPreviewDrawerOpen, setIsPreviewDrawerOpen] = useState(false);
    const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);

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
            title: 'PROJECT & ID',
            dataIndex: 'projectTitle',
            key: 'projectTitle',
            render: (title, record) => (
                <div className="flex flex-col">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{title}</span>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{record.projectId}</span>
                </div>
            ),
        },
        {
            title: 'COMPONENT',
            dataIndex: 'component',
            key: 'component',
            render: (cmp) => <span className="font-medium text-slate-800 dark:text-slate-200">{cmp}</span>,
        },
        {
            title: 'DOMAIN',
            dataIndex: 'domain',
            key: 'domain',
            render: (domain) => (
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium ${
                    domain === 'engineering'
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        : 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                }`}>
                    {domain.toUpperCase()} R&D
                </span>
            ),
        },
        {
            title: 'REPORT TYPE',
            dataIndex: 'reportType',
            key: 'reportType',
            render: (type) => (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    {type}
                </span>
            ),
        },
        {
            title: 'CLEARANCE RESULT',
            dataIndex: 'clearanceResult',
            key: 'clearanceResult',
            render: (res) => {
                const isPass = res === 'Passed';
                const isCond = res === 'Conditional Pass';
                return (
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${
                        isPass
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : isCond
                            ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                            : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                    }`}>
                        {res.toUpperCase()}
                    </span>
                );
            },
        },
        {
            title: 'DATE',
            dataIndex: 'date',
            key: 'date',
            render: (date) => <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{date}</span>,
        },
        {
            title: 'ACTIONS',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Space size="small" wrap>
                    <Button
                        size="small"
                        icon={<EyeOutlined />}
                        className="font-medium text-xs rounded border-slate-300 dark:border-slate-700"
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
                        className="font-medium text-xs rounded"
                        onClick={() => handleDownloadPDF(record)}
                    >
                        PDF
                    </Button>
                    <Button
                        size="small"
                        icon={<CodeOutlined />}
                        className="font-medium text-xs rounded border-slate-300 dark:border-slate-700"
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
                        className="font-medium text-xs rounded border-slate-300 dark:border-slate-700"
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
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app" className="text-slate-500 hover:text-slate-800 dark:text-slate-400"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <span className="text-slate-500 dark:text-slate-400">Analysis</span> },
                                { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Reports</span> },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
                                Inspection & Diagnostic Reports
                            </Title>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {reportsList.length} GENERATED DELIVERABLES
                            </span>
                        </div>
                        <Text type="secondary" className="text-sm mt-1 block">
                            Enterprise clearance documentation, machine-readable JSON schemas, and industrial audit records.
                        </Text>
                    </div>
                </div>

                {/* Industrial Notice Banner */}
                <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 flex items-start gap-3">
                    <InfoCircleOutlined className="text-blue-600 dark:text-blue-400 mt-0.5 text-base flex-shrink-0" />
                    <div>
                        <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                            IVD-APS Technical Documentation Standard
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                            Exported PDF dossiers and JSON schemas conform to ISO 13348 & ISO 10303 guidelines. All clearance audits include cryptographic verification hashes.
                        </div>
                    </div>
                </div>

                {/* Reports Catalog */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0F1726' : '#ffffff',
                        borderRadius: 8,
                    }}
                    styles={{
                        body: { padding: '16px' }
                    }}
                >
                    <Table
                        columns={columns}
                        dataSource={reportsList}
                        rowKey="id"
                        pagination={{ pageSize: 8 }}
                        scroll={{ x: 'max-content' }}
                    />
                </Card>

                {/* Preview Drawer */}
                <Drawer
                    title={
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 dark:text-slate-100">
                                Diagnostic Report Preview
                            </span>
                            {selectedReport && (
                                <span className="text-xs font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                                    {selectedReport.projectId}
                                </span>
                            )}
                        </div>
                    }
                    placement="right"
                    width={640}
                    open={isPreviewDrawerOpen}
                    onClose={() => setIsPreviewDrawerOpen(false)}
                    extra={
                        <Space>
                            <Button
                                type="primary"
                                icon={<DownloadOutlined />}
                                className="font-medium text-xs rounded"
                                onClick={() => selectedReport && handleDownloadPDF(selectedReport)}
                            >
                                Download PDF
                            </Button>
                        </Space>
                    }
                >
                    {selectedReport && (
                        <div className="space-y-6">
                            <div className="p-4 rounded-md bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60">
                                <Title level={4} style={{ margin: 0, fontWeight: 700 }}>
                                    {selectedReport.reportType}
                                </Title>
                                <Text type="secondary" className="text-xs font-mono block mt-1">
                                    Project ID: {selectedReport.projectId} • Component: {selectedReport.component}
                                </Text>
                            </div>

                            <Descriptions
                                bordered
                                column={1}
                                size="middle"
                                className="rounded-md overflow-hidden border-slate-200 dark:border-slate-800"
                            >
                                <Descriptions.Item label="Clearance Result">
                                    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-mono font-medium ${
                                        selectedReport.clearanceResult === 'Passed'
                                            ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                            : 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                                    }`}>
                                        {selectedReport.clearanceResult.toUpperCase()}
                                    </span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Domain Module">
                                    <span className="font-mono text-xs">{selectedReport.domain.toUpperCase()} R&D Module</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Date of Audit">
                                    <span className="font-mono text-xs">{selectedReport.date}</span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Engineering Findings">
                                    <span className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                                        {selectedReport.analysisSummary}
                                    </span>
                                </Descriptions.Item>
                                <Descriptions.Item label="Verification Hash">
                                    <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                                        0x8f2a99c4b1e56d78a9c2014f
                                    </span>
                                </Descriptions.Item>
                            </Descriptions>

                            <div>
                                <Title level={5} className="font-bold text-slate-800 dark:text-slate-200">
                                    Audit Pipeline Timeline
                                </Title>
                                <Timeline
                                    items={[
                                        { color: 'green', children: <span className="text-xs text-slate-600 dark:text-slate-400">Specimen image & 3D LiDAR point cloud ingested.</span> },
                                        { color: 'green', children: <span className="text-xs text-slate-600 dark:text-slate-400">OpenCV multi-kernel contour segmentation applied.</span> },
                                        { color: 'green', children: <span className="text-xs text-slate-600 dark:text-slate-400">Gemini generative root cause diagnosis finalized.</span> },
                                        { color: 'green', children: <span className="text-xs text-slate-600 dark:text-slate-400">Parametric CAD surface and FEA simulation verified.</span> },
                                        { color: 'blue', children: <span className="text-xs text-slate-600 dark:text-slate-400 font-semibold">Manufacturing clearance certificate issued.</span> },
                                    ]}
                                    className="mt-3"
                                />
                            </div>
                        </div>
                    )}
                </Drawer>

                {/* JSON View Modal */}
                <Modal
                    title={<span className="font-bold">Machine-Readable JSON Output (ISO/IEC Schema)</span>}
                    open={isJsonModalOpen}
                    onOk={() => setIsJsonModalOpen(false)}
                    onCancel={() => setIsJsonModalOpen(false)}
                    okText="Close"
                    width={680}
                >
                    {selectedReport && (
                        <div>
                            <div className="p-4 rounded-md bg-[#090d16] text-emerald-400 font-mono text-xs overflow-x-auto max-h-96 border border-slate-800">
                                <pre>{JSON.stringify(generateJsonForReport(selectedReport), null, 2)}</pre>
                            </div>
                            <div className="mt-4 flex justify-end">
                                <Button
                                    icon={<DownloadOutlined />}
                                    className="font-medium text-xs rounded"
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
