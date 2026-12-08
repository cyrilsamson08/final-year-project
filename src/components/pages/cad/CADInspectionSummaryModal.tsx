// ============================================
// CAD Inspection Summary / Report Preview Modal — Phase 4A
// In-memory structured preview of the entire CAD inspection session
// ============================================
import React from 'react';
import { Modal, Button, Descriptions, Table, Tag, Empty, Typography } from 'antd';
import {
    FileTextOutlined,
    DownloadOutlined,
    CheckCircleOutlined,
    WarningOutlined,
    CloseCircleOutlined,
    AimOutlined,
    ApartmentOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { CADItem } from '@app-types/index';
import type {
    CADFindingItem,
    CADMeasurementItem,
    CADClearanceVerdict,
    CADInspectionStatus,
} from './cadTypes';

const { Paragraph, Text } = Typography;

interface CADInspectionSummaryModalProps {
    open: boolean;
    cadItem: CADItem | null;
    findings: CADFindingItem[];
    measurements: CADMeasurementItem[];
    clearanceVerdict: CADClearanceVerdict | null;
    inspectionStatus: CADInspectionStatus;
    reviewNotes: string;
    inspectorName?: string;
    completedAt?: string;
    onClose: () => void;
}

export const CADInspectionSummaryModal: React.FC<CADInspectionSummaryModalProps> = ({
    open,
    cadItem,
    findings,
    measurements,
    clearanceVerdict,
    inspectionStatus,
    reviewNotes,
    inspectorName,
    completedAt,
    onClose,
}) => {
    const criticalCount = findings.filter((f) => f.severity === 'critical').length;
    const highCount = findings.filter((f) => f.severity === 'high').length;
    const mediumCount = findings.filter((f) => f.severity === 'medium').length;
    const lowCount = findings.filter((f) => f.severity === 'low').length;

    // Measurement columns
    const measurementColumns: ColumnsType<CADMeasurementItem> = [
        {
            title: 'TAG',
            dataIndex: 'label',
            key: 'label',
            width: 70,
            render: (label) => <span className="font-mono font-bold text-cyan-400">{label}</span>,
        },
        {
            title: 'EUCLIDEAN DISTANCE',
            dataIndex: 'distance',
            key: 'distance',
            render: (dist, record) => (
                <span className="font-mono font-semibold text-slate-100">
                    {dist.toFixed(2)} {record.unit}
                </span>
            ),
        },
        {
            title: 'ΔX / ΔY / ΔZ',
            key: 'deltas',
            render: (_, record) => (
                <span className="font-mono text-xs text-slate-400">
                    X: {record.deltaX.toFixed(2)} | Y: {record.deltaY.toFixed(2)} | Z: {record.deltaZ.toFixed(2)}
                </span>
            ),
        },
    ];

    // Findings columns
    const findingColumns: ColumnsType<CADFindingItem> = [
        {
            title: 'SEVERITY',
            dataIndex: 'severity',
            key: 'severity',
            width: 90,
            render: (sev) => {
                const colors: Record<string, string> = {
                    critical: 'bg-rose-950 text-rose-300 border-rose-800',
                    high: 'bg-amber-950 text-amber-300 border-amber-800',
                    medium: 'bg-yellow-950 text-yellow-300 border-yellow-800',
                    low: 'bg-blue-950 text-blue-300 border-blue-800',
                };
                return (
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${colors[sev] || ''}`}>
                        {sev.toUpperCase()}
                    </span>
                );
            },
        },
        {
            title: 'TITLE & CATEGORY',
            key: 'title',
            render: (_, record) => (
                <div>
                    <div className="font-medium text-slate-200 text-xs">{record.title}</div>
                    <div className="text-[10px] font-mono text-slate-400">{record.category}</div>
                </div>
            ),
        },
        {
            title: 'ASSOCIATIONS',
            key: 'assoc',
            render: (_, record) => (
                <div className="flex flex-col gap-1 font-mono text-[10px]">
                    {record.componentName && (
                        <span className="text-slate-300 flex items-center gap-1">
                            <ApartmentOutlined className="text-slate-400" /> {record.componentName}
                        </span>
                    )}
                    {record.associatedMeasurementId && (
                        <span className="text-cyan-400 flex items-center gap-1">
                            <AimOutlined /> {record.associatedMeasurementId}
                        </span>
                    )}
                </div>
            ),
        },
        {
            title: 'DESCRIPTION',
            dataIndex: 'description',
            key: 'description',
            render: (desc) => <span className="text-xs text-slate-300">{desc}</span>,
        },
    ];

    return (
        <Modal
            title={
                <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                    <FileTextOutlined className="text-cyan-400 text-base" />
                    <span className="font-mono text-sm font-bold text-slate-100 uppercase tracking-wide">
                        CAD Inspection Dossier Preview (ISO 10303 / AP242)
                    </span>
                </div>
            }
            open={open}
            onCancel={onClose}
            width={840}
            footer={[
                <Button key="close" className="font-mono text-xs rounded" onClick={onClose}>
                    Close Preview
                </Button>,
            ]}
            styles={{
                content: {
                    backgroundColor: '#0F1726',
                    border: '1px solid #334155',
                },
                header: {
                    backgroundColor: '#0F1726',
                },
                footer: {
                    borderTop: '1px solid #1e293b',
                    paddingTop: '12px',
                },
            }}
        >
            <div className="space-y-5 py-2 text-slate-200 font-sans">
                {/* Header Dossier Box */}
                <div className="p-4 rounded-md bg-[#0b1120] border border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div>
                        <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                            IVD-APS Automated Diagnostic Report
                        </div>
                        <div className="text-base font-bold text-slate-100 mt-0.5">
                            {cadItem?.component || 'Parametric Inspection Specimen'}
                        </div>
                        <div className="text-xs font-mono text-slate-400 mt-1">
                            Project: {cadItem?.projectTitle} ({cadItem?.projectId})
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-slate-400">Clearance:</span>
                            {clearanceVerdict ? (
                                <span
                                    className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${
                                        clearanceVerdict === 'Passed'
                                            ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                                            : clearanceVerdict === 'Conditional Pass'
                                            ? 'bg-amber-950 text-amber-300 border-amber-700'
                                            : 'bg-rose-950 text-rose-300 border-rose-700'
                                    }`}
                                >
                                    {clearanceVerdict.toUpperCase()}
                                </span>
                            ) : (
                                <span className="px-2 py-0.5 rounded text-xs font-mono bg-slate-800 text-slate-400 border border-slate-700">
                                    PENDING
                                </span>
                            )}
                        </div>
                        <span className="text-[11px] font-mono text-slate-400">
                            Status: <strong className="text-slate-200">{inspectionStatus}</strong>
                        </span>
                    </div>
                </div>

                {/* Metadata Grid */}
                <Descriptions
                    bordered
                    size="small"
                    column={{ xs: 1, sm: 2, md: 3 }}
                    className="rounded overflow-hidden border-slate-800 font-mono text-xs [&_.ant-descriptions-item-label]:bg-[#0b1120] [&_.ant-descriptions-item-label]:text-slate-400 [&_.ant-descriptions-item-content]:bg-[#121c2e] [&_.ant-descriptions-item-content]:text-slate-200"
                >
                    <Descriptions.Item label="Material">
                        {cadItem?.material || 'Not available'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Format">
                        {cadItem?.fileFormat || 'STEP (ISO 10303)'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Inspector">
                        {inspectorName || 'Specialist Engineer'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Audit Date">
                        {completedAt ? new Date(completedAt).toLocaleDateString() : new Date().toLocaleDateString()}
                    </Descriptions.Item>
                    <Descriptions.Item label="3D Dimensions">
                        {measurements.length} points
                    </Descriptions.Item>
                    <Descriptions.Item label="Findings">
                        {findings.length} items ({criticalCount} Crit, {highCount} High)
                    </Descriptions.Item>
                </Descriptions>

                {/* 3D Geometry Measurements Table */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-300">
                        <AimOutlined className="text-cyan-400" />
                        <span>3D GEOMETRY MEASUREMENT RECORDS</span>
                    </div>
                    {measurements.length === 0 ? (
                        <div className="p-3 bg-[#0b1120] rounded border border-slate-800 text-xs font-mono text-slate-500 text-center">
                            No 3D point-to-point measurements recorded during this session.
                        </div>
                    ) : (
                        <Table
                            columns={measurementColumns}
                            dataSource={measurements}
                            rowKey="id"
                            size="small"
                            pagination={false}
                            className="rounded overflow-hidden border border-slate-800 bg-[#0b1120]"
                        />
                    )}
                </div>

                {/* Findings Table */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold text-slate-300">
                        <FileTextOutlined className="text-amber-400" />
                        <span>RECORDED INSPECTION FINDINGS & OBSERVATIONS</span>
                    </div>
                    {findings.length === 0 ? (
                        <div className="p-3 bg-[#0b1120] rounded border border-slate-800 text-xs font-mono text-slate-500 text-center">
                            No inspection findings recorded.
                        </div>
                    ) : (
                        <Table
                            columns={findingColumns}
                            dataSource={findings}
                            rowKey="id"
                            size="small"
                            pagination={false}
                            className="rounded overflow-hidden border border-slate-800 bg-[#0b1120]"
                        />
                    )}
                </div>

                {/* Inspector Notes */}
                <div className="p-3 rounded bg-[#0b1120] border border-slate-800 space-y-1">
                    <span className="font-mono text-xs font-bold text-slate-300 block">
                        INSPECTOR REVIEW CONCLUSION
                    </span>
                    <p className="text-xs text-slate-300 font-sans leading-relaxed whitespace-pre-wrap">
                        {reviewNotes.trim() ? reviewNotes : 'No additional review notes provided.'}
                    </p>
                </div>
            </div>
        </Modal>
    );
};
