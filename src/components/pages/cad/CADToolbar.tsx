import React, { useRef } from 'react';
import { Button, Tooltip, Dropdown, Badge, message } from 'antd';
import type { MenuProps } from 'antd';
import {
    CompressOutlined,
    ExpandOutlined,
    ClearOutlined,
    ApartmentOutlined,
    SlidersOutlined,
    CompassOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    BorderOutlined,
    ReloadOutlined,
    RadarChartOutlined,
    AimOutlined,
    ScissorOutlined,
    SelectOutlined,
    UndoOutlined,
    TagOutlined,
    GatewayOutlined,
    BlockOutlined,
    CheckOutlined,
    PictureOutlined,
} from '@ant-design/icons';
import type {
    CADViewPreset,
    CADInspectionMode,
    CADAnnotationSettings,
    CADDisplayShading,
    CADInspectionStatus,
    CADUploadedImage,
} from './cadTypes';
import { AuditOutlined, SafetyCertificateOutlined } from '@ant-design/icons';

interface CADToolbarProps {
    displayShading: CADDisplayShading;
    setDisplayShading: (shading: CADDisplayShading) => void;
    showEdges: boolean;
    setShowEdges: (val: boolean) => void;
    autoRotate: boolean;
    setAutoRotate: (val: boolean) => void;
    showGrid: boolean;
    setShowGrid: (val: boolean) => void;
    isFullscreen: boolean;
    onToggleFullscreen: () => void;
    onSelectViewPreset: (preset: CADViewPreset) => void;
    onFitCamera: () => void;
    inspectionMode: CADInspectionMode;
    setInspectionMode: (mode: CADInspectionMode) => void;
    hasSelection: boolean;
    selectedName: string | null;
    onFocusSelected: () => void;
    onIsolateSelected: () => void;
    onShowAllComponents: () => void;
    isIsolated: boolean;
    onClearSelection: () => void;
    onResetInspection: () => void;
    annotationSettings: CADAnnotationSettings;
    setAnnotationSettings: React.Dispatch<React.SetStateAction<CADAnnotationSettings>>;
    findingsCount: number;
    inspectionStatus: CADInspectionStatus;
    onOpenReview: () => void;
    activeTab: 'tree' | 'properties' | 'findings' | 'both';
    setActiveTab: (tab: 'tree' | 'properties' | 'findings' | 'both') => void;
    uploadedImage: CADUploadedImage | null;
    onImageSelect: (file: File) => void;
}

export const CADToolbar: React.FC<CADToolbarProps> = ({
    displayShading,
    setDisplayShading,
    showEdges,
    setShowEdges,
    autoRotate,
    setAutoRotate,
    showGrid,
    setShowGrid,
    isFullscreen,
    onToggleFullscreen,
    onSelectViewPreset,
    onFitCamera,
    inspectionMode,
    setInspectionMode,
    hasSelection,
    selectedName,
    onFocusSelected,
    onIsolateSelected,
    onShowAllComponents,
    isIsolated,
    onClearSelection,
    onResetInspection,
    annotationSettings,
    setAnnotationSettings,
    findingsCount,
    inspectionStatus,
    onOpenReview,
    activeTab,
    setActiveTab,
    uploadedImage,
    onImageSelect,
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
    const ALLOWED_IMAGE_EXTENSIONS = /\.(png|jpe?g|webp)$/i;
    const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

    const handleUploadButtonClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        // Reset input value so re-uploading the same file after removal triggers onChange
        e.target.value = '';

        if (!file) return;

        const isValidType =
            ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase()) ||
            ALLOWED_IMAGE_EXTENSIONS.test(file.name);

        if (!isValidType) {
            message.error('Invalid file format. Please upload a PNG, JPG, JPEG, or WebP image.');
            return;
        }

        if (file.size > MAX_IMAGE_SIZE_BYTES) {
            message.error('Image exceeds the 10 MB maximum size limit.');
            return;
        }

        onImageSelect(file);
    };
    // 1. View Menu
    const viewMenuItems: MenuProps['items'] = [
        {
            key: 'isometric',
            label: <span className="font-mono text-xs">Isometric View (Iso)</span>,
            onClick: () => onSelectViewPreset('isometric'),
        },
        { type: 'divider' },
        {
            key: 'top',
            label: <span className="font-mono text-xs">Top (Plan +Y)</span>,
            onClick: () => onSelectViewPreset('top'),
        },
        {
            key: 'bottom',
            label: <span className="font-mono text-xs">Bottom (-Y)</span>,
            onClick: () => onSelectViewPreset('bottom'),
        },
        { type: 'divider' },
        {
            key: 'front',
            label: <span className="font-mono text-xs">Front (+Z)</span>,
            onClick: () => onSelectViewPreset('front'),
        },
        {
            key: 'back',
            label: <span className="font-mono text-xs">Back (-Z)</span>,
            onClick: () => onSelectViewPreset('back'),
        },
        { type: 'divider' },
        {
            key: 'right',
            label: <span className="font-mono text-xs">Right (+X)</span>,
            onClick: () => onSelectViewPreset('right'),
        },
        {
            key: 'left',
            label: <span className="font-mono text-xs">Left (-X)</span>,
            onClick: () => onSelectViewPreset('left'),
        },
    ];

    // 2. Annotations Menu
    const annotationsMenuItems: MenuProps['items'] = [
        {
            key: 'component-labels',
            label: (
                <div className="flex items-center justify-between gap-3 font-mono text-xs">
                    <span>Component 3D Label</span>
                    {annotationSettings.showComponentLabels && <CheckOutlined className="text-cyan-400 text-xs" />}
                </div>
            ),
            onClick: () =>
                setAnnotationSettings((prev) => ({
                    ...prev,
                    showComponentLabels: !prev.showComponentLabels,
                })),
        },
        {
            key: 'measurement-labels',
            label: (
                <div className="flex items-center justify-between gap-3 font-mono text-xs">
                    <span>Measurement Labels</span>
                    {annotationSettings.showMeasurementLabels && <CheckOutlined className="text-cyan-400 text-xs" />}
                </div>
            ),
            onClick: () =>
                setAnnotationSettings((prev) => ({
                    ...prev,
                    showMeasurementLabels: !prev.showMeasurementLabels,
                })),
        },
        {
            key: 'section-plane',
            label: (
                <div className="flex items-center justify-between gap-3 font-mono text-xs">
                    <span>Section Plane Helper</span>
                    {annotationSettings.showSectionPlane && <CheckOutlined className="text-amber-400 text-xs" />}
                </div>
            ),
            onClick: () =>
                setAnnotationSettings((prev) => ({
                    ...prev,
                    showSectionPlane: !prev.showSectionPlane,
                })),
        },
    ];

    return (
        <div className="w-full bg-[#0b1120] dark:bg-[#0b1120] text-slate-200 border border-slate-800 rounded-t-md px-2 sm:px-3 py-2 flex flex-wrap items-center justify-between gap-2 select-none">
            {/* Left: View, Display, Inspect & Component Action Groups */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                {/* 1. View Group */}
                <div className="flex items-center bg-[#121c2e] border border-slate-700/70 rounded p-0.5">
                    <Tooltip title="Fit Model to Viewport (Shortcut: F)">
                        <Button
                            type="text"
                            size="small"
                            icon={<BorderOutlined className="text-blue-400" />}
                            onClick={onFitCamera}
                            className="text-xs font-mono text-slate-300 hover:text-white px-2"
                        >
                            Fit
                        </Button>
                    </Tooltip>

                    <Dropdown menu={{ items: viewMenuItems }} placement="bottomLeft" trigger={['click']}>
                        <Button
                            type="text"
                            size="small"
                            icon={<CompassOutlined className="text-cyan-400" />}
                            className="text-xs font-mono text-slate-300 hover:text-white px-2"
                        >
                            Views ▾
                        </Button>
                    </Dropdown>
                </div>

                {/* 2. Display Shading & Edges Group */}
                <div className="flex items-center bg-[#121c2e] border border-slate-700/70 rounded p-0.5">
                    <Tooltip title="Solid PBR Surface Shading">
                        <Button
                            type={displayShading === 'solid' ? 'primary' : 'text'}
                            size="small"
                            icon={<BlockOutlined />}
                            onClick={() => setDisplayShading('solid')}
                            className={`text-xs font-mono px-2 ${displayShading !== 'solid' ? 'text-slate-300 hover:text-white' : ''}`}
                        >
                            Solid
                        </Button>
                    </Tooltip>

                    <Tooltip title="Wireframe Topology Mode">
                        <Button
                            type={displayShading === 'wireframe' ? 'primary' : 'text'}
                            size="small"
                            icon={<RadarChartOutlined />}
                            onClick={() => setDisplayShading('wireframe')}
                            className={`text-xs font-mono px-2 ${displayShading !== 'wireframe' ? 'text-slate-300 hover:text-white' : ''}`}
                        >
                            Wire
                        </Button>
                    </Tooltip>

                    <Tooltip title="X-Ray Translucent Mode">
                        <Button
                            type={displayShading === 'xray' ? 'primary' : 'text'}
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => setDisplayShading('xray')}
                            className={`text-xs font-mono px-2 ${displayShading !== 'xray' ? 'text-slate-300 hover:text-white' : ''}`}
                        >
                            X-Ray
                        </Button>
                    </Tooltip>

                    <Tooltip title="Toggle Geometric Edges Overlay (Derived from Mesh Geometry)">
                        <Button
                            type={showEdges ? 'primary' : 'text'}
                            size="small"
                            onClick={() => setShowEdges(!showEdges)}
                            className={`text-xs font-mono px-2 ${!showEdges ? 'text-slate-300 hover:text-white' : 'bg-cyan-600'}`}
                        >
                            Edges
                        </Button>
                    </Tooltip>

                    <Tooltip title={showGrid ? 'Hide Coordinate Grid' : 'Show Coordinate Grid'}>
                        <Button
                            type={showGrid ? 'primary' : 'text'}
                            size="small"
                            onClick={() => setShowGrid(!showGrid)}
                            className={`text-xs font-mono px-2 ${!showGrid ? 'text-slate-400 hover:text-white' : ''}`}
                        >
                            Grid
                        </Button>
                    </Tooltip>

                    <Tooltip title={autoRotate ? 'Pause Rotation' : 'Auto Rotate Model'}>
                        <Button
                            type={autoRotate ? 'primary' : 'text'}
                            size="small"
                            icon={<ReloadOutlined className={autoRotate ? 'animate-spin' : ''} />}
                            onClick={() => setAutoRotate(!autoRotate)}
                            className={`text-xs font-mono px-2 ${!autoRotate ? 'text-slate-400 hover:text-white' : ''}`}
                        >
                            Rotate
                        </Button>
                    </Tooltip>
                </div>

                {/* 3. Inspection Modes: Select | Measure | Section */}
                <div className="flex items-center bg-[#121c2e] border border-slate-700/70 rounded p-0.5">
                    <Tooltip title="Component Selection Mode">
                        <Button
                            type={inspectionMode === 'select' ? 'primary' : 'text'}
                            size="small"
                            icon={<SelectOutlined />}
                            onClick={() => setInspectionMode('select')}
                            className={`text-xs font-mono px-2 ${inspectionMode !== 'select' ? 'text-slate-300 hover:text-white' : ''}`}
                        >
                            Select
                        </Button>
                    </Tooltip>

                    <Tooltip title="Point-to-Point Geometry Distance Measurement (Shortcut: M)">
                        <Button
                            type={inspectionMode === 'measure' ? 'primary' : 'text'}
                            size="small"
                            icon={<AimOutlined />}
                            onClick={() => setInspectionMode('measure')}
                            className={`text-xs font-mono px-2 ${inspectionMode !== 'measure' ? 'text-cyan-300 hover:text-cyan-200' : ''}`}
                        >
                            Measure
                        </Button>
                    </Tooltip>

                    <Tooltip title="Section / Cutaway Cross-Section Slicing (Shortcut: S)">
                        <Button
                            type={inspectionMode === 'section' ? 'primary' : 'text'}
                            size="small"
                            icon={<ScissorOutlined />}
                            onClick={() => setInspectionMode('section')}
                            className={`text-xs font-mono px-2 ${inspectionMode !== 'section' ? 'text-amber-300 hover:text-amber-200' : ''}`}
                        >
                            Section
                        </Button>
                    </Tooltip>
                </div>

                {/* 4. Phase 3 Component Actions: Focus | Isolate | Show All */}
                <div className="flex items-center bg-[#121c2e] border border-slate-700/70 rounded p-0.5">
                    <Tooltip title={hasSelection ? 'Focus Viewport on Selected Component' : 'Select a component to focus'}>
                        <Button
                            type="text"
                            size="small"
                            icon={<AimOutlined className={hasSelection ? 'text-cyan-300' : 'text-slate-500'} />}
                            onClick={onFocusSelected}
                            disabled={!hasSelection}
                            className="text-xs font-mono text-slate-300 hover:text-white px-2 disabled:text-slate-600"
                        >
                            Focus
                        </Button>
                    </Tooltip>

                    <Tooltip title={hasSelection ? 'Isolate Selected Component (Hide others - Shortcut: I)' : 'Select a component to isolate'}>
                        <Button
                            type={isIsolated ? 'primary' : 'text'}
                            size="small"
                            icon={<EyeInvisibleOutlined />}
                            onClick={onIsolateSelected}
                            disabled={!hasSelection}
                            className={`text-xs font-mono px-2 ${!isIsolated ? 'text-slate-300 hover:text-white disabled:text-slate-600' : 'bg-blue-600'}`}
                        >
                            Isolate
                        </Button>
                    </Tooltip>

                    {isIsolated && (
                        <Tooltip title="Show All Components (Restore Previous Visibility)">
                            <Button
                                type="text"
                                size="small"
                                icon={<EyeOutlined className="text-emerald-400" />}
                                onClick={onShowAllComponents}
                                className="text-xs font-mono text-emerald-300 hover:text-emerald-200 px-2"
                            >
                                Show All
                            </Button>
                        </Tooltip>
                    )}
                </div>

                {/* 5. Annotations & Panels */}
                <div className="flex items-center bg-[#121c2e] border border-slate-700/70 rounded p-0.5">
                    <Dropdown menu={{ items: annotationsMenuItems }} placement="bottomLeft" trigger={['click']}>
                        <Button
                            type="text"
                            size="small"
                            icon={<TagOutlined className="text-cyan-400" />}
                            className="text-xs font-mono text-slate-300 hover:text-white px-2"
                        >
                            Labels ▾
                        </Button>
                    </Dropdown>

                    {hasSelection && (
                        <Tooltip title="Clear Active Component Selection">
                            <Button
                                type="text"
                                danger
                                size="small"
                                icon={<ClearOutlined />}
                                onClick={onClearSelection}
                                className="text-xs font-mono px-2 text-rose-400 hover:text-rose-300"
                            >
                                Clear
                            </Button>
                        </Tooltip>
                    )}

                    <Tooltip title="Component Hierarchy Tree">
                        <Button
                            type={activeTab === 'tree' ? 'primary' : 'text'}
                            size="small"
                            icon={<ApartmentOutlined />}
                            onClick={() => setActiveTab(activeTab === 'tree' ? 'properties' : 'tree')}
                            className={`text-xs font-mono px-2 ${activeTab !== 'tree' ? 'text-slate-300 hover:text-white' : ''}`}
                        >
                            Tree
                        </Button>
                    </Tooltip>

                    <Tooltip title="Component Telemetry & Properties">
                        <Button
                            type={activeTab === 'properties' ? 'primary' : 'text'}
                            size="small"
                            icon={<SlidersOutlined />}
                            onClick={() => setActiveTab(activeTab === 'properties' ? 'tree' : 'properties')}
                            className={`text-xs font-mono px-2 ${activeTab !== 'properties' ? 'text-slate-300 hover:text-white' : ''}`}
                        >
                            Props
                        </Button>
                    </Tooltip>

                    <Tooltip title="Recorded Inspection Findings">
                        <Button
                            type={activeTab === 'findings' ? 'primary' : 'text'}
                            size="small"
                            icon={<AuditOutlined />}
                            onClick={() => setActiveTab(activeTab === 'findings' ? 'properties' : 'findings')}
                            className={`text-xs font-mono px-2 ${activeTab !== 'findings' ? 'text-slate-300 hover:text-white' : 'bg-cyan-600'}`}
                        >
                            Findings{findingsCount > 0 ? ` (${findingsCount})` : ''}
                        </Button>
                    </Tooltip>

                    <Tooltip title="Reset Inspection (Clears measurements, disables cutaways, restores view)">
                        <Button
                            type="text"
                            size="small"
                            icon={<UndoOutlined className="text-amber-400" />}
                            onClick={onResetInspection}
                            className="text-xs font-mono text-slate-300 hover:text-white px-2"
                        >
                            Reset
                        </Button>
                    </Tooltip>
                </div>
            </div>

            {/* Right: Inspection Review Action, Status HUD & Fullscreen */}
            <div className="flex items-center gap-2">
                {/* Inspection Review Trigger */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                    onChange={handleFileChange}
                    className="hidden"
                />
                <Tooltip title="Upload machine-part reference image (PNG, JPG, JPEG, WebP • Max 10 MB)">
                    <Button
                        type={uploadedImage ? 'primary' : 'default'}
                        size="small"
                        icon={<PictureOutlined />}
                        onClick={handleUploadButtonClick}
                        className={`text-xs font-mono px-2.5 rounded shadow-sm ${
                            uploadedImage
                                ? 'bg-cyan-600 hover:bg-cyan-500 border-cyan-500 text-white'
                                : 'bg-[#121c2e] hover:bg-slate-800 border-cyan-700/70 text-cyan-300 hover:text-cyan-200'
                        }`}
                    >
                        {uploadedImage ? 'Replace Image' : 'Upload Image'}
                    </Button>
                </Tooltip>

                <Tooltip title="Open CAD Inspection Review & Clearance Verdict">
                    <Button
                        type="primary"
                        size="small"
                        icon={<SafetyCertificateOutlined />}
                        onClick={onOpenReview}
                        className={`text-xs font-mono px-2.5 rounded shadow-sm ${
                            inspectionStatus === 'COMPLETED'
                                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500'
                                : inspectionStatus === 'UNDER REVIEW'
                                ? 'bg-amber-600 hover:bg-amber-500 border-amber-500'
                                : 'bg-blue-600 hover:bg-blue-500 border-blue-500'
                        }`}
                    >
                        {inspectionStatus === 'COMPLETED' ? 'Completed' : 'Review'}
                    </Button>
                </Tooltip>

                {/* System & Inspection Status Badge */}
                <div className="hidden md:flex items-center gap-2 bg-[#121c2e] px-2.5 py-1 rounded border border-slate-700/80 font-mono text-[11px]">
                    <span className="text-slate-400">STATUS:</span>
                    {inspectionStatus === 'COMPLETED' ? (
                        <span className="text-emerald-300 font-semibold flex items-center gap-1">
                            <Badge status="success" />
                            COMPLETED
                        </span>
                    ) : inspectionStatus === 'UNDER REVIEW' ? (
                        <span className="text-amber-300 font-semibold flex items-center gap-1">
                            <Badge status="warning" />
                            UNDER REVIEW
                        </span>
                    ) : inspectionMode === 'measure' ? (
                        <span className="text-cyan-300 font-semibold flex items-center gap-1">
                            <Badge status="processing" color="#38bdf8" />
                            MEASURING
                        </span>
                    ) : inspectionMode === 'section' ? (
                        <span className="text-amber-300 font-semibold flex items-center gap-1">
                            <Badge status="warning" />
                            SECTION VIEW
                        </span>
                    ) : hasSelection ? (
                        <span className="text-cyan-300 font-semibold flex items-center gap-1 truncate max-w-[130px]">
                            <Badge status="processing" color="#38bdf8" />
                            {selectedName || 'SELECTED'}
                        </span>
                    ) : (
                        <span className="text-emerald-400 font-medium flex items-center gap-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-400"></span>
                            DRAFT
                        </span>
                    )}
                </div>

                <Tooltip title={isFullscreen ? 'Exit Fullscreen' : 'Expand Viewport'}>
                    <Button
                        type="text"
                        size="small"
                        icon={isFullscreen ? <CompressOutlined /> : <ExpandOutlined />}
                        onClick={onToggleFullscreen}
                        className="text-slate-300 hover:text-white border border-slate-700/80 bg-[#121c2e] px-2.5 font-mono text-xs"
                    >
                        {isFullscreen ? 'Exit' : 'Full'}
                    </Button>
                </Tooltip>
            </div>
        </div>
    );
};
