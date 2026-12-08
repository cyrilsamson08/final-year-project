// ============================================
// CAD Inspection Review Modal — Phase 4A
// Formal review interface for clearance verdict and review notes
// ============================================
import React from 'react';
import { Modal, Button, Radio, Input, Alert, Descriptions, Tag, Space } from 'antd';
import {
    CheckCircleOutlined,
    WarningOutlined,
    CloseCircleOutlined,
    FileTextOutlined,
    SafetyCertificateOutlined,
    AlertOutlined,
    InfoCircleOutlined,
} from '@ant-design/icons';
import type { CADItem } from '@app-types/index';
import type {
    CADFindingItem,
    CADMeasurementItem,
    CADInspectionStatus,
    CADClearanceVerdict,
    CADSceneSummary,
} from './cadTypes';

const { TextArea } = Input;

interface CADInspectionReviewModalProps {
    open: boolean;
    cadItem: CADItem | null;
    sceneSummary: CADSceneSummary | null;
    findings: CADFindingItem[];
    measurements: CADMeasurementItem[];
    inspectionStatus: CADInspectionStatus;
    clearanceVerdict: CADClearanceVerdict | null;
    reviewNotes: string;
    inspectorName?: string;
    onSetClearanceVerdict: (verdict: CADClearanceVerdict) => void;
    onSetReviewNotes: (notes: string) => void;
    onCompleteInspection: () => void;
    onPreviewReport: () => void;
    onClose: () => void;
}

export const CADInspectionReviewModal: React.FC<CADInspectionReviewModalProps> = ({
    open,
    cadItem,
    sceneSummary,
    findings,
    measurements,
    inspectionStatus,
    clearanceVerdict,
    reviewNotes,
    inspectorName,
    onSetClearanceVerdict,
    onSetReviewNotes,
    onCompleteInspection,
    onPreviewReport,
    onClose,
}) => {
    const criticalCount = findings.filter((f) => f.severity === 'critical').length;
    const highCount = findings.filter((f) => f.severity === 'high').length;
    const mediumCount = findings.filter((f) => f.severity === 'medium').length;
    const lowCount = findings.filter((f) => f.severity === 'low').length;

    const isCompleted = inspectionStatus === 'COMPLETED';

    return (
        <Modal
            title={
                <div className="flex items-center justify-between pr-6 pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <SafetyCertificateOutlined className="text-cyan-400 text-base" />
                        <span className="font-mono text-sm font-bold text-slate-100 uppercase tracking-wide">
                            CAD Inspection Review
                        </span>
                    </div>
                    <span
                        className={`font-mono text-xs px-2 py-0.5 rounded font-bold border ${
                            isCompleted
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                                : 'bg-amber-950 text-amber-300 border-amber-800'
                        }`}
                    >
                        {inspectionStatus}
                    </span>
                </div>
            }
            open={open}
            onCancel={onClose}
            width={720}
            destroyOnClose={false}
            footer={[
                <Button key="close" className="font-mono text-xs rounded" onClick={onClose}>
                    Back to Viewport
                </Button>,
                <Button
                    key="preview"
                    icon={<FileTextOutlined />}
                    className="font-mono text-xs rounded border-slate-700 bg-slate-800 text-slate-200 hover:text-white"
                    onClick={onPreviewReport}
                >
                    Preview Report
                </Button>,
                <Button
                    key="complete"
                    type="primary"
                    icon={<CheckCircleOutlined />}
                    disabled={!clearanceVerdict || isCompleted}
                    className="font-mono text-xs rounded bg-emerald-600 hover:bg-emerald-500 border-emerald-500 disabled:bg-slate-800 disabled:border-slate-700"
                    onClick={onCompleteInspection}
                >
                    {isCompleted ? 'Inspection Completed' : 'Complete Inspection'}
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
            <div className="space-y-4 py-2 text-slate-200">
                {/* Completed Banner if finalized */}
                {isCompleted && (
                    <Alert
                        type="success"
                        showIcon
                        message={
                            <span className="font-mono font-bold text-xs text-emerald-300">
                                INSPECTION COMPLETED & SIGNED OFF
                            </span>
                        }
                        description={
                            <span className="text-xs text-slate-300 font-sans">
                                Clearance verdict <strong>{clearanceVerdict}</strong> has been finalized by{' '}
                                {inspectorName || 'Specialist Engineer'}.
                            </span>
                        }
                        className="bg-emerald-950/40 border-emerald-800"
                    />
                )}

                {/* Model & Project Metadata */}
                <Descriptions
                    bordered
                    size="small"
                    column={{ xs: 1, sm: 2, md: 3 }}
                    className="rounded overflow-hidden border-slate-800 font-mono text-xs [&_.ant-descriptions-item-label]:bg-[#0b1120] [&_.ant-descriptions-item-label]:text-slate-400 [&_.ant-descriptions-item-content]:bg-[#121c2e] [&_.ant-descriptions-item-content]:text-slate-200"
                >
                    <Descriptions.Item label="Project">
                        {cadItem?.projectTitle || 'Parametric R&D Analysis'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Project ID">
                        {cadItem?.projectId || 'PRJ-N/A'}
                    </Descriptions.Item>
                    <Descriptions.Item label="CAD Model">
                        {cadItem?.component || 'Parametric Mesh'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Components">
                        {sceneSummary ? sceneSummary.totalComponents : '1 Assembly'}
                    </Descriptions.Item>
                    <Descriptions.Item label="3D Measurements">
                        {measurements.length} recorded
                    </Descriptions.Item>
                    <Descriptions.Item label="Total Findings">
                        {findings.length} findings
                    </Descriptions.Item>
                </Descriptions>

                {/* Severity Breakdown Bar */}
                <div className="p-3 bg-[#121c2e] rounded border border-slate-800 flex flex-col gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-300">
                        SEVERITY SUMMARY
                    </span>
                    <div className="grid grid-cols-4 gap-2 text-center font-mono text-xs">
                        <div className="bg-rose-950/50 border border-rose-900/60 rounded p-1.5">
                            <div className="text-rose-400 font-bold">{criticalCount}</div>
                            <div className="text-[10px] text-rose-400/80">CRITICAL</div>
                        </div>
                        <div className="bg-amber-950/50 border border-amber-900/60 rounded p-1.5">
                            <div className="text-amber-400 font-bold">{highCount}</div>
                            <div className="text-[10px] text-amber-400/80">HIGH</div>
                        </div>
                        <div className="bg-yellow-950/40 border border-yellow-900/50 rounded p-1.5">
                            <div className="text-yellow-400 font-bold">{mediumCount}</div>
                            <div className="text-[10px] text-yellow-400/80">MEDIUM</div>
                        </div>
                        <div className="bg-blue-950/40 border border-blue-900/50 rounded p-1.5">
                            <div className="text-blue-400 font-bold">{lowCount}</div>
                            <div className="text-[10px] text-blue-400/80">LOW</div>
                        </div>
                    </div>
                </div>

                {/* Clearance Verdict Selector */}
                <div className="p-3 bg-[#121c2e] rounded border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-slate-300">
                            CLEARANCE VERDICT *
                        </span>
                        {!clearanceVerdict && !isCompleted && (
                            <span className="text-[11px] font-mono text-amber-400">
                                (Selection required to complete)
                            </span>
                        )}
                    </div>

                    <Radio.Group
                        value={clearanceVerdict}
                        onChange={(e) => onSetClearanceVerdict(e.target.value)}
                        disabled={isCompleted}
                        className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2"
                    >
                        <Radio.Button
                            value="Passed"
                            className="text-center font-mono text-xs py-1 h-auto rounded border-slate-700 hover:border-emerald-500 [&.ant-radio-button-wrapper-checked]:bg-emerald-950 [&.ant-radio-button-wrapper-checked]:text-emerald-300 [&.ant-radio-button-wrapper-checked]:border-emerald-600"
                        >
                            <CheckCircleOutlined className="mr-1 text-emerald-400" /> Passed
                        </Radio.Button>
                        <Radio.Button
                            value="Conditional Pass"
                            className="text-center font-mono text-xs py-1 h-auto rounded border-slate-700 hover:border-amber-500 [&.ant-radio-button-wrapper-checked]:bg-amber-950 [&.ant-radio-button-wrapper-checked]:text-amber-300 [&.ant-radio-button-wrapper-checked]:border-amber-600"
                        >
                            <WarningOutlined className="mr-1 text-amber-400" /> Conditional Pass
                        </Radio.Button>
                        <Radio.Button
                            value="Rework Required"
                            className="text-center font-mono text-xs py-1 h-auto rounded border-slate-700 hover:border-rose-500 [&.ant-radio-button-wrapper-checked]:bg-rose-950 [&.ant-radio-button-wrapper-checked]:text-rose-300 [&.ant-radio-button-wrapper-checked]:border-rose-600"
                        >
                            <CloseCircleOutlined className="mr-1 text-rose-400" /> Rework Required
                        </Radio.Button>
                    </Radio.Group>
                </div>

                {/* Review Notes */}
                <div className="p-3 bg-[#121c2e] rounded border border-slate-800 space-y-2">
                    <span className="font-mono text-xs font-semibold text-slate-300 block">
                        INSPECTOR REVIEW NOTES
                    </span>
                    <TextArea
                        rows={3}
                        value={reviewNotes}
                        onChange={(e) => onSetReviewNotes(e.target.value)}
                        disabled={isCompleted}
                        placeholder="Enter engineering review summary, tolerance deviations, or rework instructions..."
                        className="bg-[#0b1120] border-slate-700 text-slate-200 placeholder:text-slate-500 font-sans text-xs"
                    />
                </div>
            </div>
        </Modal>
    );
};
