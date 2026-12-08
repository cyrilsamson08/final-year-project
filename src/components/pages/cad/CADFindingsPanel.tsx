// ============================================
// CAD Findings Panel — Phase 4A
// Displays recorded findings, severity stats, and management actions
// ============================================
import React from 'react';
import { Button, Tag, Empty, Tooltip, Popconfirm } from 'antd';
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    AimOutlined,
    ApartmentOutlined,
    CheckCircleOutlined,
    WarningOutlined,
    AlertOutlined,
    InfoCircleOutlined,
    AuditOutlined,
} from '@ant-design/icons';
import type {
    CADFindingItem,
    CADFindingSeverity,
    CADMeasurementItem,
    CADInspectionStatus,
} from './cadTypes';

interface CADFindingsPanelProps {
    findings: CADFindingItem[];
    measurements: CADMeasurementItem[];
    inspectionStatus: CADInspectionStatus;
    onAddFinding: () => void;
    onEditFinding: (finding: CADFindingItem) => void;
    onDeleteFinding: (id: string) => void;
    onOpenReview: () => void;
}

const severityConfig: Record<
    CADFindingSeverity,
    { label: string; bg: string; text: string; border: string; icon: React.ReactNode }
> = {
    critical: {
        label: 'CRITICAL',
        bg: 'bg-rose-950/80',
        text: 'text-rose-300',
        border: 'border-rose-800',
        icon: <AlertOutlined className="text-rose-400" />,
    },
    high: {
        label: 'HIGH',
        bg: 'bg-amber-950/80',
        text: 'text-amber-300',
        border: 'border-amber-800',
        icon: <WarningOutlined className="text-amber-400" />,
    },
    medium: {
        label: 'MEDIUM',
        bg: 'bg-yellow-950/60',
        text: 'text-yellow-300',
        border: 'border-yellow-800',
        icon: <InfoCircleOutlined className="text-yellow-400" />,
    },
    low: {
        label: 'LOW',
        bg: 'bg-blue-950/60',
        text: 'text-blue-300',
        border: 'border-blue-800',
        icon: <InfoCircleOutlined className="text-blue-400" />,
    },
};

export const CADFindingsPanel: React.FC<CADFindingsPanelProps> = ({
    findings,
    measurements,
    inspectionStatus,
    onAddFinding,
    onEditFinding,
    onDeleteFinding,
    onOpenReview,
}) => {
    const criticalCount = findings.filter((f) => f.severity === 'critical').length;
    const highCount = findings.filter((f) => f.severity === 'high').length;
    const mediumCount = findings.filter((f) => f.severity === 'medium').length;
    const lowCount = findings.filter((f) => f.severity === 'low').length;

    return (
        <div className="flex flex-col h-full bg-[#0F1726] text-slate-200">
            {/* Header & Severity Summary Bar */}
            <div className="p-3 border-b border-slate-800 bg-[#0b1120] flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <AuditOutlined className="text-cyan-400" />
                        <span className="font-mono text-xs font-bold tracking-wider text-slate-100 uppercase">
                            Inspection Findings
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            {findings.length}
                        </span>
                    </div>
                    <Button
                        type="primary"
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={onAddFinding}
                        className="text-xs font-mono rounded bg-cyan-600 hover:bg-cyan-500 border-cyan-500"
                    >
                        Add Finding
                    </Button>
                </div>

                {/* Severity Breakdown Badges */}
                <div className="grid grid-cols-4 gap-1.5 pt-1 text-center font-mono text-[10px]">
                    <div className="bg-rose-950/40 border border-rose-900/60 rounded px-1 py-1">
                        <div className="text-rose-400 font-bold text-xs">{criticalCount}</div>
                        <div className="text-rose-400/80 text-[9px]">CRITICAL</div>
                    </div>
                    <div className="bg-amber-950/40 border border-amber-900/60 rounded px-1 py-1">
                        <div className="text-amber-400 font-bold text-xs">{highCount}</div>
                        <div className="text-amber-400/80 text-[9px]">HIGH</div>
                    </div>
                    <div className="bg-yellow-950/30 border border-yellow-900/50 rounded px-1 py-1">
                        <div className="text-yellow-400 font-bold text-xs">{mediumCount}</div>
                        <div className="text-yellow-400/80 text-[9px]">MED</div>
                    </div>
                    <div className="bg-blue-950/30 border border-blue-900/50 rounded px-1 py-1">
                        <div className="text-blue-400 font-bold text-xs">{lowCount}</div>
                        <div className="text-blue-400/80 text-[9px]">LOW</div>
                    </div>
                </div>
            </div>

            {/* Findings List Scroll Area */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar">
                {findings.length === 0 ? (
                    <div className="py-10 text-center flex flex-col items-center justify-center">
                        <Empty
                            image={Empty.PRESENTED_IMAGE_SIMPLE}
                            description={
                                <span className="text-xs font-mono text-slate-500">
                                    No inspection findings recorded.
                                </span>
                            }
                        />
                        <Button
                            type="dashed"
                            size="small"
                            icon={<PlusOutlined />}
                            onClick={onAddFinding}
                            className="mt-2 text-xs font-mono text-cyan-400 border-cyan-800 hover:border-cyan-500"
                        >
                            Record First Finding
                        </Button>
                    </div>
                ) : (
                    findings.map((finding) => {
                        const sev = severityConfig[finding.severity];
                        const measurementRef = finding.associatedMeasurementId
                            ? measurements.find((m) => m.id === finding.associatedMeasurementId)
                            : null;

                        return (
                            <div
                                key={finding.id}
                                className="p-2.5 rounded border border-slate-800 bg-[#121c2e] hover:border-slate-700 transition-colors flex flex-col gap-2 group"
                            >
                                {/* Finding Card Top Bar */}
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                            <span
                                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border ${sev.bg} ${sev.text} ${sev.border}`}
                                            >
                                                {sev.icon}
                                                {sev.label}
                                            </span>
                                            <span className="text-xs font-medium text-slate-100 font-sans truncate">
                                                {finding.title}
                                            </span>
                                        </div>
                                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                                            {finding.category}
                                        </div>
                                    </div>

                                    {/* Edit / Delete Buttons */}
                                    <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100 flex-shrink-0">
                                        <Tooltip title="Edit Finding">
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<EditOutlined />}
                                                onClick={() => onEditFinding(finding)}
                                                className="h-6 w-6 p-0 text-slate-400 hover:text-cyan-400"
                                            />
                                        </Tooltip>
                                        <Popconfirm
                                            title="Delete Finding?"
                                            description="Are you sure you want to remove this finding?"
                                            onConfirm={() => onDeleteFinding(finding.id)}
                                            okText="Delete"
                                            cancelText="Cancel"
                                            okButtonProps={{ danger: true, size: 'small' }}
                                            cancelButtonProps={{ size: 'small' }}
                                        >
                                            <Button
                                                type="text"
                                                danger
                                                size="small"
                                                icon={<DeleteOutlined />}
                                                className="h-6 w-6 p-0 text-slate-400 hover:text-rose-400"
                                            />
                                        </Popconfirm>
                                    </div>
                                </div>

                                {/* Description */}
                                <div className="text-xs text-slate-300 font-sans leading-relaxed bg-[#0b1120] p-2 rounded border border-slate-800/80">
                                    {finding.description}
                                </div>

                                {/* Metadata tags: Component & Measurement links */}
                                <div className="flex items-center gap-1.5 flex-wrap font-mono text-[10px]">
                                    {finding.componentName ? (
                                        <Tag
                                            icon={<ApartmentOutlined />}
                                            className="m-0 bg-slate-800/90 text-slate-300 border-slate-700 font-mono text-[10px] py-0 px-1.5 flex items-center gap-1"
                                        >
                                            {finding.componentName}
                                        </Tag>
                                    ) : (
                                        <span className="text-slate-500 text-[10px]">No component tag</span>
                                    )}

                                    {measurementRef ? (
                                        <Tag
                                            icon={<AimOutlined />}
                                            className="m-0 bg-cyan-950/80 text-cyan-300 border-cyan-800 font-mono text-[10px] py-0 px-1.5 flex items-center gap-1"
                                        >
                                            {measurementRef.label}: {measurementRef.distance.toFixed(2)} {measurementRef.unit}
                                        </Tag>
                                    ) : finding.associatedMeasurementId ? (
                                        <Tag
                                            icon={<AimOutlined />}
                                            className="m-0 bg-cyan-950/80 text-cyan-300 border-cyan-800 font-mono text-[10px] py-0 px-1.5"
                                        >
                                            {finding.associatedMeasurementId}
                                        </Tag>
                                    ) : null}
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Bottom Review Action */}
            <div className="p-3 border-t border-slate-800 bg-[#0b1120] flex items-center justify-between gap-2">
                <div className="font-mono text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span>Status:</span>
                    <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                            inspectionStatus === 'COMPLETED'
                                ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                                : inspectionStatus === 'UNDER REVIEW'
                                ? 'bg-amber-950 text-amber-300 border-amber-800'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                    >
                        {inspectionStatus}
                    </span>
                </div>
                <Button
                    type="primary"
                    size="small"
                    icon={<CheckCircleOutlined />}
                    onClick={onOpenReview}
                    className="text-xs font-mono rounded bg-blue-600 hover:bg-blue-500 border-blue-500"
                >
                    Inspection Review
                </Button>
            </div>
        </div>
    );
};
