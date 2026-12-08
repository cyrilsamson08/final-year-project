import React, { useState } from 'react';
import { Button, Tooltip, Tag, Slider, Switch, Radio, Input, Checkbox } from 'antd';
import {
    SlidersOutlined,
    CheckCircleOutlined,
    AimOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    ClearOutlined,
    InfoCircleOutlined,
    BoxPlotOutlined,
    GoldOutlined,
    DeploymentUnitOutlined,
    ScissorOutlined,
    SwapOutlined,
    UndoOutlined,
    RadarChartOutlined,
    DeleteOutlined,
    EditOutlined,
    TagOutlined,
} from '@ant-design/icons';
import type {
    CADComponentInfo,
    CADSceneSummary,
    CADInspectionMode,
    CADMeasurementData,
    CADMeasurementItem,
    CADSectionConfig,
    CADAnnotationSettings,
} from './cadTypes';

interface CADPropertiesPanelProps {
    selectedComponent: CADComponentInfo | null;
    sceneSummary: CADSceneSummary | null;
    hiddenMeshIds: Set<string>;
    inspectionMode: CADInspectionMode;
    measurementData: CADMeasurementData;
    sectionConfig: CADSectionConfig;
    annotationSettings: CADAnnotationSettings;
    isIsolated: boolean;
    onSetInspectionMode: (mode: CADInspectionMode) => void;
    onUpdateSectionConfig: (config: Partial<CADSectionConfig>) => void;
    onSetAnnotationSettings: React.Dispatch<React.SetStateAction<CADAnnotationSettings>>;
    onRenameMeasurement: (id: string, newLabel: string) => void;
    onDeleteMeasurement: (id: string) => void;
    onToggleMeasurementVisibility: (id: string) => void;
    onClearMeasurement: () => void;
    onResetInspection: () => void;
    onFocusComponent: (comp: CADComponentInfo) => void;
    onIsolateComponent: () => void;
    onShowAllComponents: () => void;
    onToggleVisibility: (name: string, e: React.MouseEvent) => void;
    onClearSelection: () => void;
}

export const CADPropertiesPanel: React.FC<CADPropertiesPanelProps> = ({
    selectedComponent,
    sceneSummary,
    hiddenMeshIds,
    inspectionMode,
    measurementData,
    sectionConfig,
    annotationSettings,
    isIsolated,
    onSetInspectionMode,
    onUpdateSectionConfig,
    onSetAnnotationSettings,
    onRenameMeasurement,
    onDeleteMeasurement,
    onToggleMeasurementVisibility,
    onClearMeasurement,
    onResetInspection,
    onFocusComponent,
    onIsolateComponent,
    onShowAllComponents,
    onToggleVisibility,
    onClearSelection,
}) => {
    const { activePointA, activePointB, measurements, unit } = measurementData;
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editLabel, setEditLabel] = useState<string>('');

    const startRename = (item: CADMeasurementItem) => {
        setEditingId(item.id);
        setEditLabel(item.label);
    };

    const commitRename = (id: string) => {
        if (editLabel.trim()) {
            onRenameMeasurement(id, editLabel.trim());
        }
        setEditingId(null);
    };

    // 1. MEASUREMENT MODE PANEL
    if (inspectionMode === 'measure') {
        return (
            <div className="flex flex-col h-full bg-[#0F1726] text-slate-200 select-none">
                {/* Header */}
                <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <AimOutlined className="text-cyan-400 text-sm" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                            Inspection Measurements
                        </span>
                    </div>
                    <span className="text-[11px] font-mono text-cyan-300 bg-[#121C2E] px-2 py-0.5 rounded border border-cyan-800/60">
                        {measurements.length} {measurements.length === 1 ? 'Recorded' : 'Recorded'}
                    </span>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3 font-mono text-xs custom-scrollbar">
                    {/* Measurement Notice / Instructions */}
                    <div className="p-2.5 rounded bg-[#121C2E] border border-slate-800 text-[11px] text-slate-300">
                        <div className="font-bold text-cyan-300 mb-1 flex items-center gap-1.5">
                            <InfoCircleOutlined />
                            <span>Point-to-Point Raycast Measurement</span>
                        </div>
                        {!activePointA ? (
                            <span className="text-slate-400">Click 1st point on any CAD surface.</span>
                        ) : !activePointB ? (
                            <span className="text-amber-400">Point A selected. Click 2nd point to complete measurement.</span>
                        ) : (
                            <span className="text-emerald-400">Measurement captured successfully.</span>
                        )}
                    </div>

                    {/* Active In-Progress Point A */}
                    {activePointA && (
                        <div className="bg-[#121C2E] p-2 rounded border border-cyan-500/40 text-[11px]">
                            <div className="text-[10px] font-bold text-cyan-400 uppercase">Pending Point A</div>
                            <div className="text-slate-200 mt-0.5">
                                X: {activePointA.x.toFixed(2)} | Y: {activePointA.y.toFixed(2)} | Z: {activePointA.z.toFixed(2)}
                            </div>
                        </div>
                    )}

                    {/* Measurements List */}
                    <div className="space-y-2">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                            <span>Recorded Measurements</span>
                            {measurements.length > 0 && (
                                <button
                                    type="button"
                                    onClick={onClearMeasurement}
                                    className="text-rose-400 hover:text-rose-300 text-[10px] cursor-pointer"
                                >
                                    Clear All
                                </button>
                            )}
                        </div>

                        {measurements.length === 0 ? (
                            <div className="p-4 rounded border border-dashed border-slate-700 text-center text-slate-500 text-xs">
                                No measurements yet. Click two points on the 3D model.
                            </div>
                        ) : (
                            measurements.map((item) => (
                                <div
                                    key={item.id}
                                    className="bg-[#121C2E] p-2.5 rounded border border-slate-700/80 space-y-1.5"
                                >
                                    <div className="flex items-center justify-between">
                                        {editingId === item.id ? (
                                            <div className="flex items-center gap-1 flex-1 mr-2">
                                                <Input
                                                    size="small"
                                                    value={editLabel}
                                                    onChange={(e) => setEditLabel(e.target.value)}
                                                    onPressEnter={() => commitRename(item.id)}
                                                    onBlur={() => commitRename(item.id)}
                                                    autoFocus
                                                    className="text-xs bg-[#0b1120] text-slate-100 font-mono"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1.5 font-bold text-cyan-300 text-xs truncate">
                                                <span>{item.label}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => startRename(item)}
                                                    className="text-slate-400 hover:text-cyan-400 ml-1 cursor-pointer"
                                                >
                                                    <EditOutlined className="text-[11px]" />
                                                </button>
                                            </div>
                                        )}

                                        <div className="flex items-center gap-1">
                                            <button
                                                type="button"
                                                onClick={() => onToggleMeasurementVisibility(item.id)}
                                                className={`p-1 rounded text-xs ${item.visible ? 'text-slate-400 hover:text-cyan-400' : 'text-slate-600 hover:text-slate-400'}`}
                                            >
                                                {item.visible ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => onDeleteMeasurement(item.id)}
                                                className="p-1 rounded text-slate-400 hover:text-rose-400 text-xs"
                                            >
                                                <DeleteOutlined />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="text-sm font-bold text-slate-100">
                                        {item.distance.toFixed(3)} <span className="text-xs font-normal text-slate-400">{item.unit || unit}</span>
                                    </div>

                                    <div className="grid grid-cols-3 gap-1 text-[10px] text-center pt-1 border-t border-slate-800">
                                        <div className="bg-[#0b1120] p-1 rounded">
                                            <span className="text-slate-400">ΔX: </span>
                                            <span className="text-slate-200 font-bold">{item.deltaX.toFixed(2)}</span>
                                        </div>
                                        <div className="bg-[#0b1120] p-1 rounded">
                                            <span className="text-slate-400">ΔY: </span>
                                            <span className="text-slate-200 font-bold">{item.deltaY.toFixed(2)}</span>
                                        </div>
                                        <div className="bg-[#0b1120] p-1 rounded">
                                            <span className="text-slate-400">ΔZ: </span>
                                            <span className="text-slate-200 font-bold">{item.deltaZ.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-2.5 border-t border-slate-800 bg-[#0b1120] flex items-center gap-2">
                    <Button
                        size="small"
                        icon={<ClearOutlined />}
                        onClick={onClearMeasurement}
                        disabled={measurements.length === 0 && !activePointA}
                        className="flex-1 text-xs font-mono bg-[#121C2E] border-slate-700 text-slate-300 hover:text-white"
                    >
                        Clear All
                    </Button>
                    <Button
                        size="small"
                        type="primary"
                        onClick={() => onSetInspectionMode('select')}
                        className="text-xs font-mono"
                    >
                        Done
                    </Button>
                </div>
            </div>
        );
    }

    // 2. SECTION / CUTAWAY MODE PANEL
    if (inspectionMode === 'section') {
        return (
            <div className="flex flex-col h-full bg-[#0F1726] text-slate-200 select-none">
                {/* Header */}
                <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ScissorOutlined className="text-amber-400 text-sm" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
                            Section Cutaway View
                        </span>
                    </div>
                    <Tag color="warning" className="font-mono text-[10px] m-0 border-amber-800 bg-amber-950/60 text-amber-300">
                        SECTION VIEW
                    </Tag>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-3 space-y-4 font-mono text-xs custom-scrollbar">
                    {/* Enable Switch */}
                    <div className="flex items-center justify-between bg-[#121C2E] p-2.5 rounded border border-slate-800">
                        <span className="text-slate-300 font-bold">Enable Cutaway Plane</span>
                        <Switch
                            checked={sectionConfig.enabled}
                            onChange={(val) => onUpdateSectionConfig({ enabled: val })}
                            size="small"
                        />
                    </div>

                    {/* Cutting Axis Selection */}
                    <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                            Clipping Axis
                        </div>
                        <Radio.Group
                            value={sectionConfig.axis}
                            onChange={(e) => onUpdateSectionConfig({ axis: e.target.value })}
                            size="small"
                            className="w-full flex"
                        >
                            <Radio.Button value="x" className="flex-1 text-center font-mono">
                                X Axis
                            </Radio.Button>
                            <Radio.Button value="y" className="flex-1 text-center font-mono">
                                Y Axis
                            </Radio.Button>
                            <Radio.Button value="z" className="flex-1 text-center font-mono">
                                Z Axis
                            </Radio.Button>
                        </Radio.Group>
                    </div>

                    {/* Section Plane Offset Position */}
                    <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                            <span>CUTAWAY POSITION</span>
                            <span className="text-amber-300">{(sectionConfig.offset * 100).toFixed(0)}%</span>
                        </div>
                        <Slider
                            min={0}
                            max={1}
                            step={0.01}
                            value={sectionConfig.offset}
                            onChange={(val) => onUpdateSectionConfig({ offset: val })}
                            disabled={!sectionConfig.enabled}
                        />
                        <div className="flex justify-between text-[10px] text-slate-500">
                            <span>Min Bound</span>
                            <span>Max Bound</span>
                        </div>
                    </div>

                    {/* Invert Normal Direction */}
                    <div className="flex items-center justify-between bg-[#121C2E] p-2.5 rounded border border-slate-800">
                        <div>
                            <div className="text-slate-200 font-bold">Plane Direction</div>
                            <div className="text-[10px] text-slate-400">Reverse cutaway side</div>
                        </div>
                        <Button
                            size="small"
                            icon={<SwapOutlined />}
                            onClick={() => onUpdateSectionConfig({ inverted: !sectionConfig.inverted })}
                            disabled={!sectionConfig.enabled}
                            className={`font-mono text-xs ${sectionConfig.inverted ? 'bg-amber-950/80 border-amber-600 text-amber-300' : 'bg-[#0b1120] text-slate-300'}`}
                        >
                            {sectionConfig.inverted ? 'Inverted' : 'Normal'}
                        </Button>
                    </div>

                    {/* Section Plane Helper Visibility */}
                    <div className="flex items-center justify-between bg-[#121C2E] p-2.5 rounded border border-slate-800">
                        <span className="text-slate-300">Show 3D Cutting Plane</span>
                        <Switch
                            checked={annotationSettings.showSectionPlane}
                            onChange={(val) => onSetAnnotationSettings((prev) => ({ ...prev, showSectionPlane: val }))}
                            size="small"
                            disabled={!sectionConfig.enabled}
                        />
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-2.5 border-t border-slate-800 bg-[#0b1120] flex items-center gap-2">
                    <Button
                        size="small"
                        icon={<UndoOutlined />}
                        onClick={() => onUpdateSectionConfig({ enabled: false, offset: 0.5, inverted: false })}
                        className="flex-1 text-xs font-mono bg-[#121C2E] border-slate-700 text-slate-300 hover:text-white"
                    >
                        Reset Section
                    </Button>
                    <Button
                        size="small"
                        type="primary"
                        onClick={() => onSetInspectionMode('select')}
                        className="text-xs font-mono"
                    >
                        Done
                    </Button>
                </div>
            </div>
        );
    }

    // 3. DEFAULT INSPECTION / NO SELECTION: MODEL OVERVIEW & ANNOTATIONS
    if (!selectedComponent) {
        return (
            <div className="flex flex-col h-full bg-[#0F1726] text-slate-200 select-none">
                {/* Header */}
                <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <SlidersOutlined className="text-blue-400 text-sm" />
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                            CAD Inspection
                        </span>
                    </div>
                    <Tag color="blue" className="font-mono text-[10px] m-0 border-blue-800 bg-blue-950/60 text-blue-300">
                        INSPECTION READY
                    </Tag>
                </div>

                {/* Scrollable details */}
                <div className="flex-1 overflow-y-auto p-3 space-y-3 font-mono text-xs custom-scrollbar">
                    {/* Empty State Banner */}
                    <div className="p-4 rounded bg-[#121C2E] border border-slate-800 text-center space-y-2">
                        <div className="w-8 h-8 rounded-full bg-[#0b1120] border border-slate-700 mx-auto flex items-center justify-center text-cyan-400">
                            <AimOutlined className="text-base" />
                        </div>
                        <div className="font-bold text-xs text-slate-200">
                            Select Component to Inspect
                        </div>
                        <div className="text-[11px] text-slate-400 leading-relaxed">
                            Click any 3D sub-component or choose from the hierarchy tree to inspect geometry, focus, or isolate.
                        </div>
                    </div>

                    {/* Model Statistics Overview */}
                    {sceneSummary && (
                        <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-700/60 pb-1">
                                <BoxPlotOutlined className="text-blue-400" />
                                <span>Model Inspection Statistics</span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                                <div className="bg-[#0b1120] p-1.5 rounded border border-slate-800">
                                    <div className="text-[10px] text-slate-400">Components</div>
                                    <div className="text-slate-200 font-bold mt-0.5">{sceneSummary.totalComponents}</div>
                                </div>
                                <div className="bg-[#0b1120] p-1.5 rounded border border-slate-800">
                                    <div className="text-[10px] text-slate-400">Meshes</div>
                                    <div className="text-slate-200 font-bold mt-0.5">{sceneSummary.totalMeshes}</div>
                                </div>
                                <div className="bg-[#0b1120] p-1.5 rounded border border-slate-800">
                                    <div className="text-[10px] text-slate-400">Total Vertices</div>
                                    <div className="text-slate-200 font-bold mt-0.5">{sceneSummary.totalVertices.toLocaleString()}</div>
                                </div>
                                <div className="bg-[#0b1120] p-1.5 rounded border border-slate-800">
                                    <div className="text-[10px] text-slate-400">Total Triangles</div>
                                    <div className="text-slate-200 font-bold mt-0.5">{sceneSummary.totalTriangles.toLocaleString()} Δ</div>
                                </div>
                            </div>

                            <div className="bg-[#0b1120] p-2 rounded border border-slate-800 mt-1">
                                <div className="text-[10px] text-slate-400">Bounding Size (Model Space)</div>
                                <div className="text-cyan-300 font-bold mt-0.5 text-xs">
                                    {sceneSummary.overallDimensions.x.toFixed(2)} × {sceneSummary.overallDimensions.y.toFixed(2)} × {sceneSummary.overallDimensions.z.toFixed(2)}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Annotations Controls */}
                    <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-700/60 pb-1">
                            <TagOutlined className="text-cyan-400" />
                            <span>Annotation Overlays</span>
                        </div>

                        <div className="space-y-1.5 pt-1 text-slate-300 text-[11px]">
                            <div className="flex items-center justify-between">
                                <span>Component 3D Label</span>
                                <Checkbox
                                    checked={annotationSettings.showComponentLabels}
                                    onChange={(e) =>
                                        onSetAnnotationSettings((prev) => ({
                                            ...prev,
                                            showComponentLabels: e.target.checked,
                                        }))
                                    }
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <span>Measurement Labels</span>
                                <Checkbox
                                    checked={annotationSettings.showMeasurementLabels}
                                    onChange={(e) =>
                                        onSetAnnotationSettings((prev) => ({
                                            ...prev,
                                            showMeasurementLabels: e.target.checked,
                                        }))
                                    }
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <span>Section Plane Helper</span>
                                <Checkbox
                                    checked={annotationSettings.showSectionPlane}
                                    onChange={(e) =>
                                        onSetAnnotationSettings((prev) => ({
                                            ...prev,
                                            showSectionPlane: e.target.checked,
                                        }))
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Reset */}
                <div className="p-2.5 border-t border-slate-800 bg-[#0b1120]">
                    <Button
                        size="small"
                        icon={<UndoOutlined className="text-amber-400" />}
                        onClick={onResetInspection}
                        className="w-full text-xs font-mono bg-[#121C2E] border-slate-700 text-slate-300 hover:text-white"
                    >
                        Reset Inspection State
                    </Button>
                </div>
            </div>
        );
    }

    // 4. SELECTED COMPONENT INSPECTION & ISOLATION
    const isHidden = hiddenMeshIds.has(selectedComponent.name);
    const { position, worldPosition, dimensions, boundingBox, vertexCount, triangleCount } = selectedComponent;

    return (
        <div className="flex flex-col h-full bg-[#0F1726] text-slate-200 select-none">
            {/* Header */}
            <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                    <SlidersOutlined className="text-cyan-400 text-sm flex-shrink-0" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono truncate">
                        {selectedComponent.name}
                    </span>
                </div>
                <Tag color="cyan" className="font-mono text-[10px] m-0 border-cyan-800 bg-cyan-950/60 text-cyan-300">
                    {isIsolated ? 'ISOLATED' : 'INSPECTING'}
                </Tag>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 font-mono text-xs custom-scrollbar">
                {/* Component Actions: Focus | Isolate | Show All */}
                <div className="grid grid-cols-2 gap-2 bg-[#121C2E] p-2 rounded border border-slate-800">
                    <Button
                        size="small"
                        icon={<AimOutlined />}
                        onClick={() => onFocusComponent(selectedComponent)}
                        className="text-xs font-mono bg-[#0b1120] border-slate-700 text-cyan-300 hover:text-white"
                    >
                        Focus
                    </Button>
                    <Button
                        size="small"
                        icon={isIsolated ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                        onClick={isIsolated ? onShowAllComponents : onIsolateComponent}
                        className={`text-xs font-mono ${isIsolated ? 'bg-blue-600 text-white' : 'bg-[#0b1120] border-slate-700 text-slate-300 hover:text-white'}`}
                    >
                        {isIsolated ? 'Show All' : 'Isolate'}
                    </Button>
                </div>

                {/* 1. Component Identity & Status */}
                <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-700/60 pb-1">
                        <InfoCircleOutlined className="text-blue-400" />
                        <span>Component Identity</span>
                    </div>

                    <div className="grid grid-cols-2 gap-y-2 gap-x-2 pt-1">
                        <div>
                            <div className="text-[10px] text-slate-400">Component</div>
                            <div className="text-slate-100 font-semibold truncate" title={selectedComponent.name}>
                                {selectedComponent.name}
                            </div>
                        </div>

                        <div>
                            <div className="text-[10px] text-slate-400">Status</div>
                            <div className="text-emerald-400 font-medium flex items-center gap-1">
                                <CheckCircleOutlined className="text-[10px]" />
                                <span>Inspection Ready</span>
                            </div>
                        </div>

                        <div>
                            <div className="text-[10px] text-slate-400">Type</div>
                            <div className="text-slate-300 truncate" title={selectedComponent.type || 'Mesh'}>
                                {selectedComponent.type || 'Mesh'}
                            </div>
                        </div>

                        <div>
                            <div className="text-[10px] text-slate-400">Visibility</div>
                            <div className={isHidden ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                                {isHidden ? 'Hidden' : 'Visible'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Position & Coordinates */}
                <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-700/60 pb-1">
                        <DeploymentUnitOutlined className="text-cyan-400" />
                        <span>Position (Model Space)</span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                        <div className="bg-[#0b1120] p-1.5 rounded border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">X</span>
                            <span className="text-slate-100 font-bold">{position.x.toFixed(2)}</span>
                        </div>
                        <div className="bg-[#0b1120] p-1.5 rounded border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">Y</span>
                            <span className="text-slate-100 font-bold">{position.y.toFixed(2)}</span>
                        </div>
                        <div className="bg-[#0b1120] p-1.5 rounded border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">Z</span>
                            <span className="text-slate-100 font-bold">{position.z.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="text-[10px] text-slate-400 pt-0.5">
                        World Origin: [{worldPosition.x.toFixed(2)}, {worldPosition.y.toFixed(2)}, {worldPosition.z.toFixed(2)}]
                    </div>
                </div>

                {/* 3. Bounding Box & Dimensions */}
                <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-700/60 pb-1">
                        <BoxPlotOutlined className="text-blue-400" />
                        <span>Bounding Box Dimensions</span>
                    </div>

                    <div className="bg-[#0b1120] p-2 rounded border border-slate-800 flex items-center justify-between">
                        <span className="text-slate-400 text-[11px]">Size (W × H × D):</span>
                        <span className="text-cyan-300 font-bold text-xs">
                            {dimensions.x.toFixed(2)} × {dimensions.y.toFixed(2)} × {dimensions.z.toFixed(2)}
                        </span>
                    </div>

                    <div className="text-[10px] text-slate-400 space-y-0.5 pt-0.5">
                        <div className="flex justify-between">
                            <span>Min Bounds:</span>
                            <span className="text-slate-300">[{boundingBox.min.map((v) => v.toFixed(2)).join(', ')}]</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Max Bounds:</span>
                            <span className="text-slate-300">[{boundingBox.max.map((v) => v.toFixed(2)).join(', ')}]</span>
                        </div>
                    </div>
                </div>

                {/* 4. Geometry Topology */}
                <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-700/60 pb-1">
                        <RadarChartOutlined className="text-cyan-400" />
                        <span>Geometry Topology</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="bg-[#0b1120] p-2 rounded border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">Triangles</span>
                            <span className="text-slate-200 font-bold">{triangleCount.toLocaleString()} Δ</span>
                        </div>
                        <div className="bg-[#0b1120] p-2 rounded border border-slate-800">
                            <span className="text-[10px] text-slate-400 block">Vertices</span>
                            <span className="text-slate-200 font-bold">{vertexCount.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* 5. Material Specification */}
                <div className="space-y-2 bg-[#121C2E] p-2.5 rounded border border-slate-800">
                    <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-700/60 pb-1">
                        <GoldOutlined className="text-amber-400" />
                        <span>Material Specification</span>
                    </div>

                    <div className="text-[11px] text-slate-300 space-y-1 pt-0.5">
                        <div className="flex justify-between">
                            <span className="text-slate-400">Material Type:</span>
                            <span className="font-semibold">{selectedComponent.materialType || 'MeshStandardMaterial'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400">Material Name:</span>
                            <span>{selectedComponent.materialName || 'Not available'}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-400">Base Color:</span>
                            <span className="flex items-center gap-1.5">
                                <span className="inline-block w-2.5 h-2.5 rounded-full border border-slate-700" style={{ backgroundColor: selectedComponent.materialColor }}></span>
                                <span>{selectedComponent.materialColor}</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions Footer */}
            <div className="p-2.5 border-t border-slate-800 bg-[#0b1120] flex items-center gap-2">
                <Tooltip title={isHidden ? 'Show in Viewport' : 'Hide from Viewport'}>
                    <Button
                        size="small"
                        icon={isHidden ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                        onClick={(e) => onToggleVisibility(selectedComponent.name, e)}
                        className="flex-1 text-xs font-mono bg-[#121C2E] border-slate-700 text-slate-300 hover:text-white"
                    >
                        {isHidden ? 'Show' : 'Hide'}
                    </Button>
                </Tooltip>

                <Tooltip title="Deselect Component">
                    <Button
                        size="small"
                        danger
                        icon={<ClearOutlined />}
                        onClick={onClearSelection}
                        className="text-xs font-mono"
                    >
                        Clear
                    </Button>
                </Tooltip>
            </div>
        </div>
    );
};
