import * as THREE from 'three';

export type CADViewPreset = 'isometric' | 'top' | 'bottom' | 'front' | 'back' | 'left' | 'right';

export type CADInspectionMode = 'select' | 'measure' | 'section';

export type CADDisplayShading = 'solid' | 'wireframe' | 'xray';

export interface CADMeasurementPoint {
    x: number;
    y: number;
    z: number;
}

export interface CADMeasurementItem {
    id: string;
    label: string;
    pointA: CADMeasurementPoint;
    pointB: CADMeasurementPoint;
    distance: number;
    deltaX: number;
    deltaY: number;
    deltaZ: number;
    unit: string;
    visible: boolean;
}

export interface CADMeasurementData {
    activePointA: CADMeasurementPoint | null;
    activePointB: CADMeasurementPoint | null;
    measurements: CADMeasurementItem[];
    unit: string;
}

export interface CADSectionConfig {
    enabled: boolean;
    axis: 'x' | 'y' | 'z';
    inverted: boolean;
    offset: number; // 0 to 1
}

export interface CADAnnotationSettings {
    showComponentLabels: boolean;
    showMeasurementLabels: boolean;
    showSectionPlane: boolean;
}

export interface CADUploadedImage {
    file: File;
    previewUrl: string;
    name: string;
    size: number;
    type: string;
    uploadedAt: string;
}

export interface CADComponentInfo {
    id: string;
    name: string;
    type: string;
    geometryType: string;
    visible: boolean;
    vertexCount: number;
    triangleCount: number;
    position: { x: number; y: number; z: number };
    worldPosition: { x: number; y: number; z: number };
    rotation: { x: number; y: number; z: number };
    scale: { x: number; y: number; z: number };
    dimensions: { x: number; y: number; z: number };
    boundingBox: {
        min: [number, number, number];
        max: [number, number, number];
    };
    childrenCount: number;
    materialType: string;
    materialName?: string;
    materialColor: string;
    metalness?: number;
    roughness?: number;
    objectRef: THREE.Object3D;
}

export interface CADSceneSummary {
    totalComponents: number;
    totalMeshes: number;
    totalTriangles: number;
    totalVertices: number;
    overallDimensions: { x: number; y: number; z: number };
    boundingBox: {
        min: [number, number, number];
        max: [number, number, number];
    };
}

// Phase 4A: Findings & Inspection Workflow Types
export type CADFindingCategory =
    | 'Dimensional Deviation'
    | 'Surface Defect'
    | 'Geometric Tolerance'
    | 'Material Anomaly'
    | 'General Observation';

export type CADFindingSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface CADFindingItem {
    id: string;
    title: string;
    category: CADFindingCategory;
    severity: CADFindingSeverity;
    description: string;
    componentName?: string;
    associatedMeasurementId?: string;
    createdAt: string;
}

export type CADInspectionStatus = 'DRAFT' | 'UNDER REVIEW' | 'COMPLETED';

export type CADClearanceVerdict = 'Passed' | 'Conditional Pass' | 'Rework Required';

export interface CADInspectionSession {
    id: string;
    projectId: string;
    projectTitle: string;
    cadModelId: string;
    cadModelName: string;
    status: CADInspectionStatus;
    findings: CADFindingItem[];
    measurements: CADMeasurementItem[];
    verdict: CADClearanceVerdict | null;
    reviewNotes: string;
    inspectorName?: string;
    completedAt?: string;
    createdAt: string;
}
