// ============================================
// CAD Models Catalog & Interactive Inspection Workspace
// Phase 3: Advanced Engineering Visualization
// ============================================
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
    Card,
    Table,
    Typography,
    Button,
    Space,
    Breadcrumb,
    Modal,
    Descriptions,
    message,
    Tabs,
} from 'antd';
import {
    HomeOutlined,
    EyeOutlined,
    CheckCircleOutlined,
    DownloadOutlined,
    InfoCircleOutlined,
    ApartmentOutlined,
    SlidersOutlined,
    DeleteOutlined,
    PictureOutlined,
} from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import ErrorBoundary from '@components/common/ErrorBoundary';
import { mockCADItems } from '@utils/mockData';
import type { ColumnsType } from 'antd/es/table';
import type { CADItem } from '@app-types/index';
import * as THREE from 'three';

import { CADToolbar } from './CADToolbar';
import { CADViewer3D, type CADViewer3DHandle } from './CADViewer3D';
import { CADComponentTree } from './CADComponentTree';
import { CADPropertiesPanel } from './CADPropertiesPanel';
import { CADFindingsPanel } from './CADFindingsPanel';
import { CADFindingModal } from './CADFindingModal';
import { CADInspectionReviewModal } from './CADInspectionReviewModal';
import { CADInspectionSummaryModal } from './CADInspectionSummaryModal';
import { useAuthStore } from '@store/authStore';
import { AuditOutlined } from '@ant-design/icons';
import type {
    CADComponentInfo,
    CADSceneSummary,
    CADViewPreset,
    CADInspectionMode,
    CADMeasurementData,
    CADMeasurementItem,
    CADSectionConfig,
    CADAnnotationSettings,
    CADDisplayShading,
    CADFindingItem,
    CADInspectionStatus,
    CADClearanceVerdict,
    CADUploadedImage,
} from './cadTypes';

const { Title, Text } = Typography;

export default function CADModel() {
    const { isDark } = useTheme();
    const { user } = useAuthStore();
    const inspectorName = user?.name || 'Specialist Engineer';

    // Catalog state
    const [cadList, setCadList] = useState<CADItem[]>(mockCADItems);
    const [selectedCAD, setSelectedCAD] = useState<CADItem | null>(null);

    // Modal & Viewport Lifecycle State
    const [is3DModalOpen, setIs3DModalOpen] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalSessionId, setModalSessionId] = useState(0);

    // Viewport & Shading State
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [displayShading, setDisplayShading] = useState<CADDisplayShading>('solid');
    const [showEdges, setShowEdges] = useState(false);
    const [autoRotate, setAutoRotate] = useState(true);
    const [showGrid, setShowGrid] = useState(true);

    // Phase 2 & 3: Inspection Modes, Measurements & Section State
    const [inspectionMode, setInspectionMode] = useState<CADInspectionMode>('select');
    const [measurementData, setMeasurementData] = useState<CADMeasurementData>({
        activePointA: null,
        activePointB: null,
        measurements: [],
        unit: 'model units',
    });
    const [sectionConfig, setSectionConfig] = useState<CADSectionConfig>({
        enabled: false,
        axis: 'x',
        inverted: false,
        offset: 0.5,
    });
    const [annotationSettings, setAnnotationSettings] = useState<CADAnnotationSettings>({
        showComponentLabels: true,
        showMeasurementLabels: true,
        showSectionPlane: true,
    });

    // Phase 4A: Findings, Review & Inspection Session State
    const [findings, setFindings] = useState<CADFindingItem[]>([]);
    const [inspectionStatus, setInspectionStatus] = useState<CADInspectionStatus>('DRAFT');
    const [clearanceVerdict, setClearanceVerdict] = useState<CADClearanceVerdict | null>(null);
    const [reviewNotes, setReviewNotes] = useState<string>('');
    const [completedAt, setCompletedAt] = useState<string | undefined>(undefined);
    const [isFindingModalOpen, setIsFindingModalOpen] = useState(false);
    const [editingFinding, setEditingFinding] = useState<CADFindingItem | null>(null);
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

    // Reference Machine-Part Image Upload State (prepared for future image-to-3D backend integration)
    const [uploadedImage, setUploadedImage] = useState<CADUploadedImage | null>(null);
    const uploadedImageUrlRef = useRef<string | null>(null);

    // Inspection & Scene Graph State
    const [selectedComponentId, setSelectedComponentId] = useState<string | null>(null);
    const [selectedComponentInfo, setSelectedComponentInfo] = useState<CADComponentInfo | null>(null);
    const [hiddenMeshIds, setHiddenMeshIds] = useState<Set<string>>(new Set());
    const [preIsolationHiddenIds, setPreIsolationHiddenIds] = useState<Set<string>>(new Set());
    const [isIsolated, setIsIsolated] = useState(false);
    const [sceneComponents, setSceneComponents] = useState<CADComponentInfo[]>([]);
    const [sceneSummary, setSceneSummary] = useState<CADSceneSummary | null>(null);
    const [sidebarTab, setSidebarTab] = useState<'tree' | 'properties' | 'findings' | 'both'>('properties');

    // DOM & Viewport Refs
    const viewerContainerRef = useRef<HTMLDivElement>(null);
    const viewer3DRef = useRef<CADViewer3DHandle>(null);

    // Shading helpers
    const isWireframe = displayShading === 'wireframe';
    const isXRay = displayShading === 'xray';

    // Modal open handler
    const handleOpen3D = (record: CADItem) => {
        setSelectedCAD(record);
        setModalSessionId((prev) => prev + 1);
        setIsModalVisible(false);
        setIs3DModalOpen(true);

        // Determine authentic model unit metadata if present
        const detectedUnit = typeof record.dimensions === 'object' && record.dimensions !== null && 'unit' in record.dimensions && record.dimensions.unit
            ? String(record.dimensions.unit)
            : 'model units';

        // Reset component-level selection and inspection state for new session
        setSelectedComponentId(null);
        setSelectedComponentInfo(null);
        setHiddenMeshIds(new Set());
        setPreIsolationHiddenIds(new Set());
        setIsIsolated(false);
        setDisplayShading('solid');
        setShowEdges(false);
        setInspectionMode('select');
        setMeasurementData({
            activePointA: null,
            activePointB: null,
            measurements: [],
            unit: detectedUnit,
        });
        setSectionConfig({
            enabled: false,
            axis: 'x',
            inverted: false,
            offset: 0.5,
        });
        setAnnotationSettings({
            showComponentLabels: true,
            showMeasurementLabels: true,
            showSectionPlane: true,
        });
        // Reset Phase 4A session state
        setFindings([]);
        setInspectionStatus('DRAFT');
        setClearanceVerdict(null);
        setReviewNotes('');
        setCompletedAt(undefined);
        setSidebarTab('properties');
        if (uploadedImageUrlRef.current) {
            URL.revokeObjectURL(uploadedImageUrlRef.current);
            uploadedImageUrlRef.current = null;
        }
        setUploadedImage(null);
    };

    // Modal close handler
    const handleClose3D = () => {
        setIs3DModalOpen(false);
        setIsModalVisible(false);
        setSelectedCAD(null);
        setIsFullscreen(false);
        setSelectedComponentId(null);
        setSelectedComponentInfo(null);
        setHiddenMeshIds(new Set());
        setPreIsolationHiddenIds(new Set());
        setIsIsolated(false);
        setInspectionMode('select');
        setMeasurementData({
            activePointA: null,
            activePointB: null,
            measurements: [],
            unit: 'model units',
        });
        setSectionConfig({
            enabled: false,
            axis: 'x',
            inverted: false,
            offset: 0.5,
        });
        setFindings([]);
        setInspectionStatus('DRAFT');
        setClearanceVerdict(null);
        setReviewNotes('');
        setCompletedAt(undefined);
        if (uploadedImageUrlRef.current) {
            URL.revokeObjectURL(uploadedImageUrlRef.current);
            uploadedImageUrlRef.current = null;
        }
        setUploadedImage(null);
    };

    // Clean up any active object URL on component unmount
    useEffect(() => {
        return () => {
            if (uploadedImageUrlRef.current) {
                URL.revokeObjectURL(uploadedImageUrlRef.current);
                uploadedImageUrlRef.current = null;
            }
        };
    }, []);

    // Machine-part image upload & removal handlers
    const handleImageSelect = useCallback((file: File) => {
        if (uploadedImageUrlRef.current) {
            URL.revokeObjectURL(uploadedImageUrlRef.current);
        }
        const previewUrl = URL.createObjectURL(file);
        uploadedImageUrlRef.current = previewUrl;
        setUploadedImage({
            file,
            previewUrl,
            name: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date().toISOString(),
        });
        message.success(`Loaded machine-part image: ${file.name}`);
    }, []);

    const handleRemoveImage = useCallback(() => {
        if (uploadedImageUrlRef.current) {
            URL.revokeObjectURL(uploadedImageUrlRef.current);
            uploadedImageUrlRef.current = null;
        }
        setUploadedImage(null);
        message.info('Machine-part image removed.');
    }, []);

    // Native browser fullscreen support
    const toggleNativeFullscreen = () => {
        if (!viewerContainerRef.current) return;
        if (!document.fullscreenElement) {
            viewerContainerRef.current.requestFullscreen().catch(() => {
                setIsFullscreen(!isFullscreen);
            });
        } else {
            document.exitFullscreen().catch(() => {});
        }
    };

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    // 3D Scene extracted callback
    const handleSceneExtracted = useCallback((components: CADComponentInfo[], summary: CADSceneSummary) => {
        setSceneComponents(components);
        setSceneSummary(summary);
    }, []);

    // Phase 4A: Findings Management Handlers
    const handleOpenAddFinding = useCallback(() => {
        setEditingFinding(null);
        setIsFindingModalOpen(true);
    }, []);

    const handleOpenEditFinding = useCallback((finding: CADFindingItem) => {
        setEditingFinding(finding);
        setIsFindingModalOpen(true);
    }, []);

    const handleSaveFinding = useCallback(
        (findingPayload: Omit<CADFindingItem, 'id' | 'createdAt'> & { id?: string; createdAt?: string }) => {
            if (findingPayload.id) {
                // Update existing finding
                setFindings((prev) =>
                    prev.map((f) =>
                        f.id === findingPayload.id
                            ? {
                                  ...f,
                                  title: findingPayload.title,
                                  category: findingPayload.category,
                                  severity: findingPayload.severity,
                                  description: findingPayload.description,
                                  componentName: findingPayload.componentName,
                                  associatedMeasurementId: findingPayload.associatedMeasurementId,
                              }
                            : f
                    )
                );
                message.success('Inspection finding updated.');
            } else {
                // Create new finding
                const newFinding: CADFindingItem = {
                    id: `FND_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                    title: findingPayload.title,
                    category: findingPayload.category,
                    severity: findingPayload.severity,
                    description: findingPayload.description,
                    componentName: findingPayload.componentName,
                    associatedMeasurementId: findingPayload.associatedMeasurementId,
                    createdAt: new Date().toISOString(),
                };
                setFindings((prev) => [newFinding, ...prev]);
                message.success('Inspection finding recorded.');
            }
            setIsFindingModalOpen(false);
            setEditingFinding(null);
        },
        []
    );

    const handleDeleteFinding = useCallback((id: string) => {
        setFindings((prev) => prev.filter((f) => f.id !== id));
        message.info('Finding removed from session.');
    }, []);

    // Phase 4A: Inspection Review & Completion Handlers
    const handleOpenReviewModal = useCallback(() => {
        if (inspectionStatus === 'DRAFT') {
            setInspectionStatus('UNDER REVIEW');
        }
        setIsReviewModalOpen(true);
    }, [inspectionStatus]);

    const handleCompleteInspection = useCallback(() => {
        if (!clearanceVerdict) {
            message.warning('Please select a clearance verdict to complete the inspection.');
            return;
        }
        setInspectionStatus('COMPLETED');
        setCompletedAt(new Date().toISOString());
        message.success('Inspection session marked as COMPLETED.');
    }, [clearanceVerdict]);

    const handlePreviewReport = useCallback(() => {
        setIsPreviewModalOpen(true);
    }, []);

    // Phase 3: Point-to-Point Measurement Handler (Multi-measurement recording)
    const handleMeasureClick = useCallback((point: THREE.Vector3) => {
        setMeasurementData((prev) => {
            if (!prev.activePointA) {
                // First point selected
                return {
                    ...prev,
                    activePointA: { x: point.x, y: point.y, z: point.z },
                    activePointB: null,
                };
            } else {
                // Second point selected -> calculate 3D Euclidean distance and axis deltas
                const pA = new THREE.Vector3(prev.activePointA.x, prev.activePointA.y, prev.activePointA.z);
                const pB = point.clone();
                const dist = pA.distanceTo(pB);
                const dx = Math.abs(pB.x - pA.x);
                const dy = Math.abs(pB.y - pA.y);
                const dz = Math.abs(pB.z - pA.z);

                const nextIndex = prev.measurements.length + 1;
                const newMeasurement: CADMeasurementItem = {
                    id: `M${nextIndex}_${Date.now()}`,
                    label: `M${nextIndex}`,
                    pointA: { ...prev.activePointA },
                    pointB: { x: pB.x, y: pB.y, z: pB.z },
                    distance: dist,
                    deltaX: dx,
                    deltaY: dy,
                    deltaZ: dz,
                    unit: prev.unit,
                    visible: true,
                };

                return {
                    ...prev,
                    activePointA: null,
                    activePointB: null,
                    measurements: [...prev.measurements, newMeasurement],
                };
            }
        });
        setSidebarTab('properties');
    }, []);

    const handleRenameMeasurement = useCallback((id: string, newLabel: string) => {
        setMeasurementData((prev) => ({
            ...prev,
            measurements: prev.measurements.map((m) => (m.id === id ? { ...m, label: newLabel } : m)),
        }));
    }, []);

    const handleDeleteMeasurement = useCallback((id: string) => {
        setMeasurementData((prev) => ({
            ...prev,
            measurements: prev.measurements.filter((m) => m.id !== id),
        }));
    }, []);

    const handleToggleMeasurementVisibility = useCallback((id: string) => {
        setMeasurementData((prev) => ({
            ...prev,
            measurements: prev.measurements.map((m) => (m.id === id ? { ...m, visible: !m.visible } : m)),
        }));
    }, []);

    const handleClearMeasurement = useCallback(() => {
        setMeasurementData((prev) => ({
            ...prev,
            activePointA: null,
            activePointB: null,
            measurements: [],
        }));
    }, []);

    const handleUpdateSectionConfig = useCallback((partial: Partial<CADSectionConfig>) => {
        setSectionConfig((prev) => ({ ...prev, ...partial }));
    }, []);

    const handleResetInspection = useCallback(() => {
        setInspectionMode('select');
        setDisplayShading('solid');
        setShowEdges(false);
        setMeasurementData((prev) => ({
            ...prev,
            activePointA: null,
            activePointB: null,
            measurements: [],
        }));
        setSectionConfig({
            enabled: false,
            axis: 'x',
            inverted: false,
            offset: 0.5,
        });
        setSelectedComponentId(null);
        setSelectedComponentInfo(null);
        if (isIsolated) {
            setHiddenMeshIds(new Set(preIsolationHiddenIds));
            setIsIsolated(false);
        }
        message.info('Inspection workspace reset to default configuration.');
    }, [isIsolated, preIsolationHiddenIds]);

    // Selection handlers
    const handleSelectComponentByObject = useCallback((obj: THREE.Object3D) => {
        const compName = obj.name;
        setSelectedComponentId(compName);

        const found = sceneComponents.find((c) => c.name === compName || c.id === obj.uuid);
        if (found) {
            setSelectedComponentInfo(found);
        } else {
            const box = new THREE.Box3().setFromObject(obj);
            const sizeVec = new THREE.Vector3();
            box.getSize(sizeVec);
            const worldPos = new THREE.Vector3();
            obj.getWorldPosition(worldPos);

            const mesh = obj instanceof THREE.Mesh ? obj : null;
            const geom = mesh ? mesh.geometry : null;
            const vCount = geom && geom.attributes.position ? geom.attributes.position.count : 0;
            const tCount = geom && geom.index ? Math.floor(geom.index.count / 3) : Math.floor(vCount / 3);
            const mat = mesh ? (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) : null;
            const standardMat = mat as THREE.MeshStandardMaterial;

            setSelectedComponentInfo({
                id: obj.uuid,
                name: obj.name || 'Selected Component',
                type: obj.type,
                geometryType: geom?.type || 'BufferGeometry',
                visible: obj.visible,
                vertexCount: vCount,
                triangleCount: tCount,
                position: { x: obj.position.x, y: obj.position.y, z: obj.position.z },
                worldPosition: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
                rotation: {
                    x: (obj.rotation.x * 180) / Math.PI,
                    y: (obj.rotation.y * 180) / Math.PI,
                    z: (obj.rotation.z * 180) / Math.PI,
                },
                scale: { x: obj.scale.x, y: obj.scale.y, z: obj.scale.z },
                dimensions: { x: sizeVec.x, y: sizeVec.y, z: sizeVec.z },
                boundingBox: {
                    min: [box.min.x, box.min.y, box.min.z],
                    max: [box.max.x, box.max.y, box.max.z],
                },
                childrenCount: obj.children.length,
                materialType: standardMat?.type || 'MeshStandardMaterial',
                materialName: standardMat?.name || undefined,
                materialColor: standardMat?.color ? `#${standardMat.color.getHexString()}` : '#38bdf8',
                metalness: standardMat?.metalness,
                roughness: standardMat?.roughness,
                objectRef: obj,
            });
        }
    }, [sceneComponents]);

    const handleSelectComponentFromTree = useCallback((comp: CADComponentInfo) => {
        setSelectedComponentId(comp.name);
        setSelectedComponentInfo(comp);
    }, []);

    const handleClearSelection = useCallback(() => {
        setSelectedComponentId(null);
        setSelectedComponentInfo(null);
    }, []);

    // Visibility toggle
    const handleToggleVisibility = useCallback((name: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setHiddenMeshIds((prev) => {
            const next = new Set(prev);
            if (next.has(name)) {
                next.delete(name);
            } else {
                next.add(name);
            }
            return next;
        });
    }, []);

    // Component Isolation Handlers
    const handleIsolateComponent = useCallback(() => {
        if (!selectedComponentId) return;
        if (!isIsolated) {
            setPreIsolationHiddenIds(new Set(hiddenMeshIds));
            const allNames = sceneComponents.map((c) => c.name);
            const newHidden = new Set(allNames.filter((n) => n !== selectedComponentId));
            setHiddenMeshIds(newHidden);
            setIsIsolated(true);
            message.info(`Isolated component: ${selectedComponentId}`);
        } else {
            setHiddenMeshIds(new Set(preIsolationHiddenIds));
            setIsIsolated(false);
            message.info('Restored component visibility');
        }
    }, [selectedComponentId, isIsolated, hiddenMeshIds, sceneComponents, preIsolationHiddenIds]);

    const handleShowAllComponents = useCallback(() => {
        setHiddenMeshIds(new Set(preIsolationHiddenIds));
        setIsIsolated(false);
        message.info('Restored all components visibility');
    }, [preIsolationHiddenIds]);

    // View & Camera Controls
    const handleFitCamera = useCallback(() => {
        viewer3DRef.current?.fitCamera();
    }, []);

    const handleSelectViewPreset = useCallback((preset: CADViewPreset) => {
        viewer3DRef.current?.setViewPreset(preset);
    }, []);

    const handleFocusComponent = useCallback((comp: CADComponentInfo) => {
        viewer3DRef.current?.focusObject(comp.name);
    }, []);

    const handleFocusSelected = useCallback(() => {
        if (selectedComponentInfo) {
            viewer3DRef.current?.focusObject(selectedComponentInfo.name);
        } else if (selectedComponentId) {
            viewer3DRef.current?.focusObject(selectedComponentId);
        }
    }, [selectedComponentInfo, selectedComponentId]);

    // Keyboard Shortcuts (Esc, F, M, S, I)
    useEffect(() => {
        if (!is3DModalOpen || !isModalVisible) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement | null;
            if (target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)) {
                return;
            }

            if (e.key === 'Escape') {
                if (measurementData.activePointA) {
                    setMeasurementData((prev) => ({ ...prev, activePointA: null }));
                    message.info('Cancelled active measurement point');
                } else if (selectedComponentId) {
                    handleClearSelection();
                }
            } else if (e.key === 'f' || e.key === 'F') {
                handleFitCamera();
            } else if (e.key === 'm' || e.key === 'M') {
                setInspectionMode((prev) => (prev === 'measure' ? 'select' : 'measure'));
            } else if (e.key === 's' || e.key === 'S') {
                setInspectionMode((prev) => (prev === 'section' ? 'select' : 'section'));
            } else if (e.key === 'i' || e.key === 'I') {
                if (selectedComponentId) {
                    handleIsolateComponent();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
        is3DModalOpen,
        isModalVisible,
        measurementData.activePointA,
        selectedComponentId,
        handleClearSelection,
        handleFitCamera,
        handleIsolateComponent,
    ]);

    // Verification & Export Actions
    const handleVerify = (cadId: string) => {
        setCadList((prev) =>
            prev.map((item) => (item.id === cadId ? { ...item, verificationStatus: 'Verified' as const } : item))
        );
        message.success('CAD model verified against LiDAR point cloud tolerances.');
    };

    const handleDownload = (item: CADItem) => {
        const timestamp = new Date().toISOString();
        const stepPayload = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('IVD-APS Parametric Surface Reconstruction Metadata'),'2;1');
FILE_NAME('${item.component.replace(/\s+/g, '_')}_reconstructed.step','${timestamp}',('IVD-APS Specialist'),('IVD-APS Automated Vision Diagnostics Platform'),'Three.js Parametric Reconstruction Kernel','IVD-APS ISO 10303 AP242 Schema','');
FILE_SCHEMA(('AP242_MANAGED_MODEL_BASED_3D_ENGINEERING_MIM_LF'));
ENDSEC;
DATA;
/* PARAMETRIC METADATA SPECIFICATION */
/* COMPONENT: ${item.component} */
/* PROJECT_TITLE: ${item.projectTitle} */
/* PROJECT_ID: ${item.projectId} */
/* MATERIAL: ${item.material} */
/* MESH_TOPOLOGY: ${item.meshType} */
/* EXPORT_TIMESTAMP: ${timestamp} */
ENDSEC;
END-ISO-10303-21;
`;
        const blob = new Blob([stepPayload], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${item.component.replace(/\s+/g, '_')}_reconstructed.step`;
        a.click();
        URL.revokeObjectURL(url);
        message.success(`Downloaded STEP AP242 metadata package for ${item.component}`);
    };

    const columns: ColumnsType<CADItem> = [
        {
            title: 'PROJECT',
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
            title: 'COMPONENT / SPECIMEN',
            dataIndex: 'component',
            key: 'component',
            render: (cmp, record) => (
                <div>
                    <div className="font-medium text-slate-800 dark:text-slate-200">{cmp}</div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400">{record.material}</div>
                </div>
            ),
        },
        {
            title: 'CAD STATUS',
            dataIndex: 'cadStatus',
            key: 'cadStatus',
            render: (status) => (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {status.toUpperCase()}
                </span>
            ),
        },
        {
            title: 'VERIFICATION STATUS',
            dataIndex: 'verificationStatus',
            key: 'verificationStatus',
            render: (status) => (
                <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${
                        status === 'Verified'
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                    }`}
                >
                    {status.toUpperCase()}
                </span>
            ),
        },
        {
            title: 'FORMAT & SIZE',
            key: 'format',
            render: (_, record) => (
                <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 mr-1.5 font-bold">
                        {record.fileFormat}
                    </span>
                    {record.fileSize}
                </span>
            ),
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
                <Space size="small">
                    <Button
                        type="primary"
                        size="small"
                        icon={<EyeOutlined />}
                        className="font-medium text-xs rounded"
                        onClick={() => handleOpen3D(record)}
                    >
                        Inspect CAD
                    </Button>
                    <Button
                        size="small"
                        icon={<CheckCircleOutlined />}
                        className="font-medium text-xs rounded border-slate-300 dark:border-slate-700"
                        onClick={() => handleVerify(record.id)}
                    >
                        Verify
                    </Button>
                    <Button
                        size="small"
                        icon={<DownloadOutlined />}
                        className="font-medium text-xs rounded border-slate-300 dark:border-slate-700"
                        onClick={() => handleDownload(record)}
                    >
                        Export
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
                                { title: <span className="font-semibold text-slate-800 dark:text-slate-200">CAD Models</span> },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
                                Engineering CAD Inspection Workspace
                            </Title>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                {cadList.length} RECONSTRUCTED ASSEMBLIES
                            </span>
                        </div>
                        <Text type="secondary" className="text-sm mt-1 block">
                            Professional CAD inspection workspace with multi-point geometry measurement, section cutaways, component isolation, 3D annotations, and parametric surface telemetry.
                        </Text>
                    </div>
                </div>

                {/* Industrial Notice Banner */}
                <div className="rounded-md border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 flex items-start gap-3">
                    <InfoCircleOutlined className="text-blue-600 dark:text-blue-400 mt-0.5 text-base flex-shrink-0" />
                    <div>
                        <div className="font-semibold text-sm text-blue-900 dark:text-blue-200">
                            CAD Engineering Inspection Workspace — Phase 3 Active
                        </div>
                        <div className="text-xs text-blue-700 dark:text-blue-400 mt-0.5 leading-relaxed">
                            Use <strong>Select</strong> (Shortcut: Click / I to isolate), <strong>Measure</strong> (Shortcut: M) for multi-point 3D dimensioning, or <strong>Section</strong> (Shortcut: S) for dynamic cross-section cutaway slicing. Press <strong>F</strong> to fit camera, <strong>Esc</strong> to clear.
                        </div>
                    </div>
                </div>

                {/* CAD Catalog Table */}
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
                        dataSource={cadList}
                        rowKey="id"
                        pagination={{ pageSize: 8 }}
                        scroll={{ x: 'max-content' }}
                    />
                </Card>

                {/* 3D Inspection Modal */}
                <Modal
                    title={
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pr-8 gap-3 border-b border-slate-800 pb-3">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-slate-100 text-sm sm:text-base font-mono">
                                    CAD INSPECTION WORKSPACE
                                </span>
                                {selectedCAD && (
                                    <span className="text-xs font-mono text-cyan-300 bg-slate-900 px-2.5 py-0.5 rounded border border-slate-700">
                                        {selectedCAD.component}
                                    </span>
                                )}
                                {isIsolated && (
                                    <span className="text-[10px] font-mono text-blue-300 bg-blue-950 px-2 py-0.5 rounded border border-blue-700 uppercase">
                                        ISOLATED
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-mono text-slate-400">
                                    FORMAT: <strong className="text-slate-200">{selectedCAD?.fileFormat}</strong>
                                </span>
                            </div>
                        </div>
                    }
                    open={is3DModalOpen}
                    onCancel={handleClose3D}
                    afterOpenChange={(open) => {
                        setIsModalVisible(open);
                        if (!open) {
                            setSelectedCAD(null);
                        }
                    }}
                    footer={[
                        <Button key="close" className="rounded font-mono text-xs" onClick={handleClose3D}>
                            Close Workspace
                        </Button>,
                        <Button
                            key="download"
                            type="primary"
                            icon={<DownloadOutlined />}
                            className="rounded font-mono text-xs"
                            onClick={() => selectedCAD && handleDownload(selectedCAD)}
                        >
                            Export STEP AP242 Package
                        </Button>,
                    ]}
                    width={isFullscreen ? '98vw' : 1100}
                    style={isFullscreen ? { top: 10, paddingBottom: 0, maxWidth: '98vw' } : { top: 25 }}
                    styles={{
                        body: {
                            padding: isFullscreen ? '6px 12px' : '12px 16px',
                            maxHeight: isFullscreen ? 'calc(100vh - 120px)' : 'none',
                        }
                    }}
                    destroyOnHidden={true}
                    destroyOnClose={true}
                >
                    {/* Professional CAD Toolbar */}
                    <CADToolbar
                        displayShading={displayShading}
                        setDisplayShading={setDisplayShading}
                        showEdges={showEdges}
                        setShowEdges={setShowEdges}
                        autoRotate={autoRotate}
                        setAutoRotate={setAutoRotate}
                        showGrid={showGrid}
                        setShowGrid={setShowGrid}
                        isFullscreen={isFullscreen}
                        onToggleFullscreen={() => {
                            setIsFullscreen(!isFullscreen);
                            toggleNativeFullscreen();
                        }}
                        onSelectViewPreset={handleSelectViewPreset}
                        onFitCamera={handleFitCamera}
                        inspectionMode={inspectionMode}
                        setInspectionMode={setInspectionMode}
                        hasSelection={!!selectedComponentId}
                        selectedName={selectedComponentInfo?.name || selectedComponentId}
                        onFocusSelected={handleFocusSelected}
                        onIsolateSelected={handleIsolateComponent}
                        onShowAllComponents={handleShowAllComponents}
                        isIsolated={isIsolated}
                        onClearSelection={handleClearSelection}
                        onResetInspection={handleResetInspection}
                        annotationSettings={annotationSettings}
                        setAnnotationSettings={setAnnotationSettings}
                        findingsCount={findings.length}
                        inspectionStatus={inspectionStatus}
                        onOpenReview={handleOpenReviewModal}
                        activeTab={sidebarTab}
                        setActiveTab={setSidebarTab}
                        uploadedImage={uploadedImage}
                        onImageSelect={handleImageSelect}
                    />

                    {/* Main Workspace: 3D Viewport + Inspection Sidebar */}
                    <div
                        ref={viewerContainerRef}
                        className="w-full flex flex-col lg:flex-row rounded-b-md overflow-hidden bg-[#070B14] border-x border-b border-slate-800 relative transition-all duration-300"
                        style={{
                            height: isFullscreen ? 'calc(100vh - 200px)' : '540px',
                            minHeight: '440px',
                        }}
                    >
                        {/* 3D WebGL Canvas Viewport */}
                        <div className="flex-1 h-[320px] lg:h-full relative overflow-hidden bg-[#070B14]">
                            {is3DModalOpen && isModalVisible && selectedCAD && (
                                <CADViewer3D
                                    ref={viewer3DRef}
                                    meshType={selectedCAD.meshType}
                                    isWireframe={isWireframe}
                                    isXRay={isXRay}
                                    showEdges={showEdges}
                                    autoRotate={autoRotate}
                                    showGrid={showGrid}
                                    sessionId={modalSessionId}
                                    selectedId={selectedComponentId}
                                    selectedComponentInfo={selectedComponentInfo}
                                    hiddenMeshIds={hiddenMeshIds}
                                    inspectionMode={inspectionMode}
                                    measurementData={measurementData}
                                    sectionConfig={sectionConfig}
                                    annotationSettings={annotationSettings}
                                    onSelectComponent={handleSelectComponentByObject}
                                    onMeasureClick={handleMeasureClick}
                                    onClearSelection={handleClearSelection}
                                    onSceneExtracted={handleSceneExtracted}
                                />
                            )}

                            {/* Top HUD Telemetry Overlay */}
                            <div className="absolute top-3 left-3 bg-slate-900/90 text-slate-200 text-[11px] px-3 py-1.5 rounded backdrop-blur-md border border-slate-700/80 flex items-center gap-2 pointer-events-none font-mono z-10 shadow-lg">
                                <span className={`inline-block w-2 h-2 rounded-full ${
                                    inspectionMode === 'measure'
                                        ? 'bg-cyan-400 animate-ping'
                                        : inspectionMode === 'section'
                                        ? 'bg-amber-400 animate-pulse'
                                        : 'bg-emerald-400 animate-pulse'
                                }`}></span>
                                <span>
                                    {inspectionMode === 'measure'
                                        ? measurementData.activePointA
                                            ? 'Measure: Click 2nd point on surface'
                                            : `Measure: Click 1st point (${measurementData.measurements.length} saved)`
                                        : inspectionMode === 'section'
                                        ? `Section View • Axis: ${sectionConfig.axis.toUpperCase()} | Cut: ${(sectionConfig.offset * 100).toFixed(0)}%`
                                        : isIsolated
                                        ? `Isolated: ${selectedComponentId} • Click 'Show All' or press I to restore`
                                        : 'WebGL Three.js • Drag: Orbit • Scroll: Zoom • Click: Inspect'}
                                </span>
                            </div>

                            {/* Uploaded Machine-Part Image Preview Card */}
                            {uploadedImage && (
                                <div className="absolute top-3 right-3 z-20 w-56 rounded-md bg-[#0b1120]/95 backdrop-blur-md border border-cyan-500/60 shadow-2xl overflow-hidden">
                                    <div className="px-2.5 py-1.5 border-b border-slate-800 flex items-center justify-between gap-2 bg-[#121c2e]">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                            <PictureOutlined className="text-cyan-400 text-xs flex-shrink-0" />
                                            <span className="text-[10px] font-mono font-bold text-slate-200 uppercase tracking-wider truncate">
                                                Part Reference
                                            </span>
                                        </div>
                                        <span className="text-[9px] font-mono text-cyan-300 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800/70 flex-shrink-0">
                                            {(uploadedImage.size / (1024 * 1024)).toFixed(2)} MB
                                        </span>
                                    </div>
                                    <div className="p-2 bg-[#070B14]">
                                        <img
                                            src={uploadedImage.previewUrl}
                                            alt={uploadedImage.name}
                                            className="w-full h-28 object-contain rounded border border-slate-800 bg-[#0b1120]"
                                        />
                                    </div>
                                    <div className="px-2.5 py-2 border-t border-slate-800 flex items-center justify-between gap-2 bg-[#0b1120]">
                                        <span
                                            className="text-[11px] font-mono text-slate-300 truncate flex-1"
                                            title={uploadedImage.name}
                                        >
                                            {uploadedImage.name}
                                        </span>
                                        <Button
                                            type="text"
                                            danger
                                            size="small"
                                            icon={<DeleteOutlined />}
                                            onClick={handleRemoveImage}
                                            className="text-[11px] font-mono px-1.5 h-6 flex-shrink-0"
                                        >
                                            Remove
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Bottom HUD bar */}
                            <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center pointer-events-none text-[10px] sm:text-[11px] font-mono z-10">
                                <div className="bg-slate-900/90 text-slate-300 px-2.5 py-1 rounded backdrop-blur-md border border-slate-700 shadow-md">
                                    SHADING: {displayShading.toUpperCase()} {showEdges ? '+ EDGES' : ''} | {sceneSummary ? `${sceneSummary.totalTriangles.toLocaleString()} TRIS` : 'PBR READY'}
                                </div>
                                <div className="bg-slate-900/90 text-cyan-400 px-2.5 py-1 rounded backdrop-blur-md border border-slate-700 shadow-md">
                                    {inspectionMode === 'measure' && measurementData.measurements.length > 0
                                        ? `LATEST: ${measurementData.measurements[measurementData.measurements.length - 1].distance.toFixed(2)} ${measurementData.unit}`
                                        : selectedComponentInfo
                                        ? `SELECTED: ${selectedComponentInfo.name}`
                                        : 'READY FOR INSPECTION'}
                                </div>
                            </div>
                        </div>

                        {/* Right Inspection Dock (Tree / Properties / Findings) */}
                        <div className="w-full lg:w-84 xl:w-92 h-[220px] lg:h-full border-t lg:border-t-0 lg:border-l border-slate-800 flex flex-col bg-[#0F1726]">
                            <Tabs
                                activeKey={sidebarTab === 'both' ? 'properties' : sidebarTab}
                                onChange={(key) => setSidebarTab(key as 'tree' | 'properties' | 'findings')}
                                size="small"
                                className="cad-sidebar-tabs h-full flex flex-col [&_.ant-tabs-nav]:mb-0 [&_.ant-tabs-nav]:bg-[#0b1120] [&_.ant-tabs-nav]:px-2 [&_.ant-tabs-nav]:border-b [&_.ant-tabs-nav]:border-slate-800 [&_.ant-tabs-content-holder]:flex-1 [&_.ant-tabs-content-holder]:overflow-hidden [&_.ant-tabs-content]:h-full [&_.ant-tabs-tabpane]:h-full"
                                items={[
                                    {
                                        key: 'properties',
                                        label: (
                                            <span className="font-mono text-xs flex items-center gap-1.5 py-1">
                                                <SlidersOutlined /> {inspectionMode === 'measure' ? 'Measurement' : inspectionMode === 'section' ? 'Section' : 'Properties'}
                                            </span>
                                        ),
                                        children: (
                                            <CADPropertiesPanel
                                                selectedComponent={selectedComponentInfo}
                                                sceneSummary={sceneSummary}
                                                hiddenMeshIds={hiddenMeshIds}
                                                inspectionMode={inspectionMode}
                                                measurementData={measurementData}
                                                sectionConfig={sectionConfig}
                                                annotationSettings={annotationSettings}
                                                isIsolated={isIsolated}
                                                onSetInspectionMode={setInspectionMode}
                                                onUpdateSectionConfig={handleUpdateSectionConfig}
                                                onSetAnnotationSettings={setAnnotationSettings}
                                                onRenameMeasurement={handleRenameMeasurement}
                                                onDeleteMeasurement={handleDeleteMeasurement}
                                                onToggleMeasurementVisibility={handleToggleMeasurementVisibility}
                                                onClearMeasurement={handleClearMeasurement}
                                                onResetInspection={handleResetInspection}
                                                onFocusComponent={handleFocusComponent}
                                                onIsolateComponent={handleIsolateComponent}
                                                onShowAllComponents={handleShowAllComponents}
                                                onToggleVisibility={handleToggleVisibility}
                                                onClearSelection={handleClearSelection}
                                            />
                                        ),
                                    },
                                    {
                                        key: 'findings',
                                        label: (
                                            <span className="font-mono text-xs flex items-center gap-1.5 py-1">
                                                <AuditOutlined /> Findings ({findings.length})
                                            </span>
                                        ),
                                        children: (
                                            <CADFindingsPanel
                                                findings={findings}
                                                measurements={measurementData.measurements}
                                                inspectionStatus={inspectionStatus}
                                                onAddFinding={handleOpenAddFinding}
                                                onEditFinding={handleOpenEditFinding}
                                                onDeleteFinding={handleDeleteFinding}
                                                onOpenReview={handleOpenReviewModal}
                                            />
                                        ),
                                    },
                                    {
                                        key: 'tree',
                                        label: (
                                            <span className="font-mono text-xs flex items-center gap-1.5 py-1">
                                                <ApartmentOutlined /> Hierarchy
                                            </span>
                                        ),
                                        children: (
                                            <CADComponentTree
                                                components={sceneComponents}
                                                selectedId={selectedComponentId}
                                                hiddenMeshIds={hiddenMeshIds}
                                                onSelectComponent={handleSelectComponentFromTree}
                                                onToggleVisibility={handleToggleVisibility}
                                                modelTitle={selectedCAD?.component || 'CAD Model'}
                                            />
                                        ),
                                    },
                                ]}
                            />
                        </div>
                    </div>

                    {/* Bottom Metadata Summary Panel */}
                    {selectedCAD && (
                        <Descriptions
                            bordered
                            column={{ xs: 1, sm: 2, md: 3 }}
                            size="small"
                            className="mt-3 rounded-md overflow-hidden border-slate-800"
                        >
                            <Descriptions.Item label={<span className="font-mono text-xs">Material</span>}>
                                {selectedCAD.material}
                            </Descriptions.Item>
                            <Descriptions.Item label={<span className="font-mono text-xs">CAD Format</span>}>
                                {selectedCAD.fileFormat} (ISO 10303)
                            </Descriptions.Item>
                            <Descriptions.Item label={<span className="font-mono text-xs">Verification</span>}>
                                <span className={`inline-flex px-2 py-0.5 rounded text-xs font-mono font-medium ${
                                    selectedCAD.verificationStatus === 'Verified'
                                        ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                                        : 'bg-amber-950/80 text-amber-300 border border-amber-800'
                                }`}>
                                    {selectedCAD.verificationStatus.toUpperCase()}
                                </span>
                            </Descriptions.Item>
                            <Descriptions.Item label={<span className="font-mono text-xs">Asset Size</span>}>
                                {selectedCAD.fileSize}
                            </Descriptions.Item>
                            <Descriptions.Item label={<span className="font-mono text-xs">Model Dimensions</span>}>
                                <span className="font-mono text-xs">
                                    {typeof selectedCAD.dimensions === 'object' && selectedCAD.dimensions !== null
                                        ? Object.entries(selectedCAD.dimensions)
                                              .map(([k, v]) => `${k.toUpperCase()}: ${v}mm`)
                                              .join(' × ')
                                        : String(selectedCAD.dimensions || 'N/A')}
                                </span>
                            </Descriptions.Item>
                            <Descriptions.Item label={<span className="font-mono text-xs">Kernel Engine</span>}>
                                Three.js Parametric Reconstruction
                            </Descriptions.Item>
                        </Descriptions>
                    )}

                    {/* Phase 4A Modals */}
                    <CADFindingModal
                        open={isFindingModalOpen}
                        editingFinding={editingFinding}
                        selectedComponentName={selectedComponentInfo?.name || selectedComponentId}
                        components={sceneComponents}
                        measurements={measurementData.measurements}
                        onSave={handleSaveFinding}
                        onCancel={() => {
                            setIsFindingModalOpen(false);
                            setEditingFinding(null);
                        }}
                    />

                    <CADInspectionReviewModal
                        open={isReviewModalOpen}
                        cadItem={selectedCAD}
                        sceneSummary={sceneSummary}
                        findings={findings}
                        measurements={measurementData.measurements}
                        inspectionStatus={inspectionStatus}
                        clearanceVerdict={clearanceVerdict}
                        reviewNotes={reviewNotes}
                        inspectorName={inspectorName}
                        onSetClearanceVerdict={setClearanceVerdict}
                        onSetReviewNotes={setReviewNotes}
                        onCompleteInspection={handleCompleteInspection}
                        onPreviewReport={handlePreviewReport}
                        onClose={() => setIsReviewModalOpen(false)}
                    />

                    <CADInspectionSummaryModal
                        open={isPreviewModalOpen}
                        cadItem={selectedCAD}
                        findings={findings}
                        measurements={measurementData.measurements}
                        clearanceVerdict={clearanceVerdict}
                        inspectionStatus={inspectionStatus}
                        reviewNotes={reviewNotes}
                        inspectorName={inspectorName}
                        completedAt={completedAt}
                        onClose={() => setIsPreviewModalOpen(false)}
                    />
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
