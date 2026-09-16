// ============================================
// API Service Functions
// ============================================
import apiClient from './apiClient';
import { API_ENDPOINTS } from '@constants/index';
import type {
    AuthResponse,
    LoginCredentials,
    RegisterPayload,
    Project,
    CreateProjectPayload,
    GeminiAnalysis,
    FaultDetection,
    Recommendation,
    CADModelParams,
    SimulationResult,
    Certificate,
    ApiResponse,
    DashboardStats,
} from '@app-types/index';

// ---- Auth ----
export const authApi = {
    login: (credentials: LoginCredentials) =>
        apiClient.post<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.LOGIN, credentials),

    register: (payload: RegisterPayload) =>
        apiClient.post<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.REGISTER, payload),
};

// ---- Projects ----
export const projectApi = {
    getAll: () =>
        apiClient.get<ApiResponse<Project[]>>(API_ENDPOINTS.PROJECTS),

    getById: (id: string) =>
        apiClient.get<ApiResponse<Project>>(API_ENDPOINTS.PROJECT(id)),

    create: (payload: CreateProjectPayload) =>
        apiClient.post<ApiResponse<Project>>(API_ENDPOINTS.PROJECTS, payload),

    update: (id: string, data: Partial<Project>) =>
        apiClient.put<ApiResponse<Project>>(API_ENDPOINTS.PROJECT(id), data),

    delete: (id: string) =>
        apiClient.delete<ApiResponse<void>>(API_ENDPOINTS.PROJECT(id)),

    getStats: () =>
        apiClient.get<ApiResponse<DashboardStats>>(`${API_ENDPOINTS.PROJECTS}/stats`),
};

// ---- Upload ----
export const uploadApi = {
    uploadImage: (projectId: string, file: File) => {
        const formData = new FormData();
        formData.append('image', file);
        return apiClient.post<ApiResponse<{ imageUrl: string }>>(
            API_ENDPOINTS.UPLOAD(projectId),
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } },
        );
    },
};

// ---- Analysis Pipeline ----
export const analysisApi = {
    runGeminiAnalysis: (projectId: string) =>
        apiClient.post<ApiResponse<GeminiAnalysis>>(API_ENDPOINTS.ANALYSIS(projectId)),

    runFaultDetection: (projectId: string) =>
        apiClient.post<ApiResponse<FaultDetection>>(API_ENDPOINTS.FAULTS(projectId)),

    getRecommendations: (projectId: string) =>
        apiClient.post<ApiResponse<Recommendation[]>>(API_ENDPOINTS.RECOMMENDATIONS(projectId)),
};

// ---- CAD & Simulation ----
export const cadApi = {
    generateCAD: (projectId: string) =>
        apiClient.post<ApiResponse<CADModelParams>>(API_ENDPOINTS.CAD(projectId)),
};

export const simulationApi = {
    runSimulation: (projectId: string) =>
        apiClient.post<ApiResponse<SimulationResult>>(API_ENDPOINTS.SIMULATION(projectId)),
};

// ---- Certificate & Report ----
export const certificateApi = {
    generate: (projectId: string) =>
        apiClient.post<ApiResponse<Certificate>>(API_ENDPOINTS.CERTIFICATE(projectId)),
};

export const reportApi = {
    generate: (projectId: string) =>
        apiClient.post<ApiResponse<{ pdfUrl: string }>>(API_ENDPOINTS.REPORT(projectId)),

    download: (projectId: string) =>
        apiClient.get(`${API_ENDPOINTS.REPORT(projectId)}/download`, { responseType: 'blob' }),
};
