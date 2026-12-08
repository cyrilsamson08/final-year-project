// ============================================
// TypeScript Type Definitions
// ============================================

// ---- User & Auth ----
export type UserRole = 'ADMIN' | 'PROJECT_MANAGER' | 'ENGINEER' | 'RESEARCHER' | 'VIEWER' | 'admin' | 'researcher' | 'viewer' | 'lead-engineer' | 'qc-inspector' | 'cad-specialist';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'active' | 'inactive';

export interface User {
    id: string;
    uid?: string;
    name: string;
    email: string;
    role: UserRole | string;
    status?: UserStatus | string;
    department?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface UserFirestoreDocument {
    uid: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'PROJECT_MANAGER' | 'ENGINEER' | 'RESEARCHER' | 'VIEWER';
    status: 'ACTIVE' | 'INACTIVE';
    department?: string;
    createdAt: unknown;
    updatedAt: unknown;
}

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface RegisterPayload {
    name: string;
    email: string;
    password: string;
    role?: UserRole | string;
    department?: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}

// ---- Project ----
export type Domain = 'engineering' | 'textile';
export type ProjectStatus = 'draft' | 'in-progress' | 'completed' | 'pending';
export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface ProjectComponent {
    id: string;
    name: string;
    type: string;
    material: string;
    dimensions?: string;
    scanStatus: 'scanned' | 'pending' | 'processing';
    faultsDetected: number;
    imageUrl?: string;
    lidarDepthAvailable?: boolean;
}

export interface Project {
    id: string;
    projectId: string;
    userId: string;
    title: string;
    description?: string;
    domain: Domain;
    client?: string;
    organization?: string;
    engineer?: string;
    department?: string;
    priority: Priority;
    status: ProjectStatus;
    currentStep: number;
    imageUrl?: string;
    date: string;
    startDate?: string;
    expectedEndDate?: string;
    createdAt: string;
    updatedAt: string;
    componentsCount?: number;
    faultsCount?: number;
    cadStatus?: 'generated' | 'pending' | 'verified' | 'not-applicable';
    simulationStatus?: 'passed' | 'failed' | 'pending' | 'not-applicable';
    reportStatus?: 'generated' | 'pending';
    components?: ProjectComponent[];
}

export interface CreateProjectPayload {
    title: string;
    projectId?: string;
    description?: string;
    domain: Domain;
    client?: string;
    organization?: string;
    engineer?: string;
    department?: string;
    priority: Priority;
    status?: ProjectStatus;
    startDate?: string;
    expectedEndDate?: string;
}

// ---- Employee & Management ----
export interface Employee {
    id: string;
    employeeId: string;
    name: string;
    email: string;
    department: string;
    designation: string;
    role: 'admin' | 'lead-engineer' | 'researcher' | 'qc-inspector' | 'cad-specialist' | 'viewer';
    status: 'active' | 'on-leave' | 'inactive';
    assignedProjects: string[]; // projectIds or titles
    avatar?: string;
    joinedDate: string;
    phone?: string;
}

// ---- Work Logs ----
export interface WorkLog {
    id: string;
    employeeId: string;
    employeeName: string;
    projectId: string;
    projectTitle: string;
    date: string;
    startTime: string;
    endTime: string;
    hours: number;
    task: string;
    description: string;
    status: 'submitted' | 'approved' | 'in-review';
    createdAt: string;
}

// ---- Time Logs ----
export interface TimeLog {
    id: string;
    projectId: string;
    projectTitle: string;
    employeeName: string;
    date: string;
    startTime: string;
    endTime?: string;
    durationMinutes: number;
    status: 'running' | 'completed';
    note?: string;
}

// ---- Activity Logs ----
export type ActivityType =
    | 'project_created'
    | 'project_updated'
    | 'component_uploaded'
    | 'ai_analysis_completed'
    | 'cad_generated'
    | 'simulation_completed'
    | 'report_generated'
    | 'certificate_generated'
    | 'user_login'
    | 'work_logged';

export interface ActivityLog {
    id: string;
    user: string;
    action: string;
    project: string;
    projectId?: string;
    type: ActivityType;
    time: string;
    timestamp: string;
}

// ---- CAD Item ----
export interface CADItem {
    id: string;
    projectId: string;
    projectTitle: string;
    component: string;
    domain: Domain;
    cadStatus: 'Generated' | 'In-Progress' | 'Pending';
    verificationStatus: 'Verified' | 'Unverified' | 'Needs Review';
    date: string;
    meshType: 'cylinder' | 'torus' | 'bracket' | 'gear' | 'turbine';
    dimensions: Record<string, number | string>;
    material: string;
    fileFormat: 'STEP' | 'IGES' | 'STL' | 'JSON';
    fileSize: string;
}

// ---- Report Item ----
export interface ReportItem {
    id: string;
    projectId: string;
    projectTitle: string;
    component: string;
    domain: Domain;
    analysisSummary: string;
    date: string;
    reportType: 'Full Diagnostic Audit' | 'Material Clearance' | 'Topological Scan' | 'FEA Validation';
    status: 'Generated' | 'Pending' | 'Archived';
    severity: 'low' | 'medium' | 'high' | 'critical';
    clearanceResult: 'Passed' | 'Conditional Pass' | 'Rework Required';
    pdfUrl?: string;
    hasCertificate: boolean;
}

// ---- Analysis ----
export interface GeminiAnalysis {
    material: string;
    specifications: Record<string, string>;
    properties: Record<string, string>;
    observations: string[];
    confidence: number;
    rawResponse?: string;
}

export interface Fault {
    id: string;
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    location: { x: number; y: number; width: number; height: number };
    description: string;
    confidence: number;
}

export interface FaultDetection {
    faults: Fault[];
    totalFaults: number;
    severityScore: number;
    annotatedImageUrl: string;
    processedAt: string;
}

export interface Recommendation {
    id: string;
    category: string;
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    impact: string;
    actionableStep: string;
}

// ---- CAD & Simulation ----
export interface CADModelParams {
    type: string;
    dimensions: Record<string, number>;
    material: string;
    geometryData: unknown;
}

export interface SimulationResult {
    type: string;
    maxStress: number;
    maxDeformation: number;
    safetyFactor: number;
    passStatus: 'pass' | 'fail' | 'marginal';
    heatmapData: number[][];
    summary: string;
}

// ---- API ----
export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
}

export interface ApiError {
    success: false;
    error: { code: string; message: string; details?: unknown };
}

// ---- Certificate ----
export interface Certificate {
    id: string;
    projectId: string;
    certificateNo: string;
    title: string;
    domain: Domain;
    analyst: string;
    date: string;
    summary: string;
    qrCodeData: string;
    pdfUrl?: string;
}

// ---- Report ----
export interface Report {
    id: string;
    projectId: string;
    analysis: GeminiAnalysis;
    faults: FaultDetection;
    recommendations: Recommendation[];
    cadSummary: string;
    simulationSummary: string;
    certificateSummary: string;
    generatedAt: string;
    pdfUrl?: string;
}

// ---- Dashboard ----
export interface DashboardStats {
    totalProjects: number;
    engineeringCount: number;
    textileCount: number;
    aiAnalysesCount: number;
    cadModelsCount: number;
    simulationsCount: number;
    certificatesCount: number;
    pendingTasksCount: number;
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error';
    read: boolean;
    createdAt: string;
}

