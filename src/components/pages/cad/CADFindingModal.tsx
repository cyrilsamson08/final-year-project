// ============================================
// CAD Finding Modal — Phase 4A
// Form modal for creating or editing an inspection finding
// ============================================
import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, Radio } from 'antd';
import {
    AuditOutlined,
    AlertOutlined,
    WarningOutlined,
    InfoCircleOutlined,
} from '@ant-design/icons';
import type {
    CADFindingItem,
    CADFindingCategory,
    CADFindingSeverity,
    CADMeasurementItem,
    CADComponentInfo,
} from './cadTypes';

const { TextArea } = Input;

interface CADFindingModalProps {
    open: boolean;
    editingFinding: CADFindingItem | null;
    selectedComponentName: string | null;
    components: CADComponentInfo[];
    measurements: CADMeasurementItem[];
    onSave: (finding: Omit<CADFindingItem, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => void;
    onCancel: () => void;
}

const CATEGORIES: CADFindingCategory[] = [
    'Dimensional Deviation',
    'Surface Defect',
    'Geometric Tolerance',
    'Material Anomaly',
    'General Observation',
];

const SEVERITIES: { value: CADFindingSeverity; label: string; icon: React.ReactNode; color: string }[] = [
    { value: 'critical', label: 'Critical', icon: <AlertOutlined />, color: '#f43f5e' },
    { value: 'high', label: 'High', icon: <WarningOutlined />, color: '#f97316' },
    { value: 'medium', label: 'Medium', icon: <InfoCircleOutlined />, color: '#eab308' },
    { value: 'low', label: 'Low', icon: <InfoCircleOutlined />, color: '#38bdf8' },
];

export const CADFindingModal: React.FC<CADFindingModalProps> = ({
    open,
    editingFinding,
    selectedComponentName,
    components,
    measurements,
    onSave,
    onCancel,
}) => {
    const [form] = Form.useForm();

    useEffect(() => {
        if (open) {
            if (editingFinding) {
                form.setFieldsValue({
                    title: editingFinding.title,
                    category: editingFinding.category,
                    severity: editingFinding.severity,
                    componentName: editingFinding.componentName || undefined,
                    associatedMeasurementId: editingFinding.associatedMeasurementId || undefined,
                    description: editingFinding.description,
                });
            } else {
                form.resetFields();
                form.setFieldsValue({
                    category: 'Dimensional Deviation',
                    severity: 'medium',
                    componentName: selectedComponentName || undefined,
                    associatedMeasurementId: measurements.length > 0 ? measurements[measurements.length - 1].id : undefined,
                });
            }
        }
    }, [open, editingFinding, selectedComponentName, measurements, form]);

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields();
            onSave({
                id: editingFinding?.id,
                createdAt: editingFinding?.createdAt,
                title: values.title.trim(),
                category: values.category,
                severity: values.severity,
                description: values.description.trim(),
                componentName: values.componentName || undefined,
                associatedMeasurementId: values.associatedMeasurementId || undefined,
            });
            form.resetFields();
        } catch (error) {
            // Form validation failed
        }
    };

    return (
        <Modal
            title={
                <div className="flex items-center gap-2 font-mono text-sm font-bold text-slate-100 pb-2 border-b border-slate-800">
                    <AuditOutlined className="text-cyan-400" />
                    <span>{editingFinding ? 'EDIT INSPECTION FINDING' : 'RECORD NEW INSPECTION FINDING'}</span>
                </div>
            }
            open={open}
            onOk={handleSubmit}
            onCancel={onCancel}
            okText={editingFinding ? 'Update Finding' : 'Save Finding'}
            cancelText="Cancel"
            width={540}
            destroyOnClose={true}
            className="cad-finding-modal"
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
            <Form form={form} layout="vertical" className="mt-4 space-y-3 font-sans">
                {/* Title */}
                <Form.Item
                    name="title"
                    label={<span className="font-mono text-xs text-slate-300">Finding Title</span>}
                    rules={[{ required: true, message: 'Please enter finding title' }]}
                >
                    <Input
                        placeholder="e.g. Flange bore diameter exceeds tolerance"
                        className="bg-[#0b1120] border-slate-700 text-slate-200 placeholder:text-slate-500 font-sans"
                    />
                </Form.Item>

                {/* Category & Severity in 2 columns */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Form.Item
                        name="category"
                        label={<span className="font-mono text-xs text-slate-300">Category</span>}
                        rules={[{ required: true, message: 'Please select a category' }]}
                    >
                        <Select
                            options={CATEGORIES.map((c) => ({ label: c, value: c }))}
                            className="w-full font-mono text-xs"
                        />
                    </Form.Item>

                    <Form.Item
                        name="severity"
                        label={<span className="font-mono text-xs text-slate-300">Severity</span>}
                        rules={[{ required: true, message: 'Please select severity' }]}
                    >
                        <Select
                            options={SEVERITIES.map((s) => ({
                                label: (
                                    <span className="flex items-center gap-1.5 font-mono text-xs" style={{ color: s.color }}>
                                        {s.icon} {s.label}
                                    </span>
                                ),
                                value: s.value,
                            }))}
                            className="w-full font-mono text-xs"
                        />
                    </Form.Item>
                </div>

                {/* Component Association */}
                <Form.Item
                    name="componentName"
                    label={<span className="font-mono text-xs text-slate-300">Associated Component</span>}
                    tooltip="Automatically preselects the currently active component in the 3D viewer"
                >
                    <Select
                        allowClear
                        placeholder="Select component (optional)"
                        options={[
                            ...(selectedComponentName && !components.some((c) => c.name === selectedComponentName)
                                ? [{ label: selectedComponentName, value: selectedComponentName }]
                                : []),
                            ...components.map((c) => ({ label: c.name, value: c.name })),
                        ]}
                        className="w-full font-mono text-xs"
                    />
                </Form.Item>

                {/* Measurement Association */}
                <Form.Item
                    name="associatedMeasurementId"
                    label={<span className="font-mono text-xs text-slate-300">Associated 3D Measurement</span>}
                    tooltip="Link this finding to a recorded 3D point-to-point dimension"
                >
                    <Select
                        allowClear
                        placeholder={
                            measurements.length === 0
                                ? 'No measurements available'
                                : 'Select measurement reference (optional)'
                        }
                        disabled={measurements.length === 0}
                        options={measurements.map((m) => ({
                            label: `${m.label}: ${m.distance.toFixed(2)} ${m.unit} (ΔX: ${m.deltaX.toFixed(2)}, ΔY: ${m.deltaY.toFixed(2)}, ΔZ: ${m.deltaZ.toFixed(2)})`,
                            value: m.id,
                        }))}
                        className="w-full font-mono text-xs"
                    />
                </Form.Item>

                {/* Description */}
                <Form.Item
                    name="description"
                    label={<span className="font-mono text-xs text-slate-300">Observation & Engineering Notes</span>}
                    rules={[{ required: true, message: 'Please describe the observation or defect' }]}
                >
                    <TextArea
                        rows={3}
                        placeholder="Detailed technical description of the defect, clearance concern, or tolerance discrepancy..."
                        className="bg-[#0b1120] border-slate-700 text-slate-200 placeholder:text-slate-500 font-sans text-xs"
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
};
