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

import { useAuthStore } from '@store/authStore';

// ---- Auth ----
export const authApi = {
    login: async (credentials: LoginCredentials): Promise<{ data: ApiResponse<AuthResponse> }> => {
        const { user, token } = await useAuthStore.getState().login(credentials);
        return {
            data: {
                success: true,
                data: { user, token },
                message: 'Authentication successful',
            },
        };
    },

    register: async (payload: RegisterPayload): Promise<{ data: ApiResponse<AuthResponse> }> => {
        const { user, token } = await useAuthStore.getState().register(payload);
        return {
            data: {
                success: true,
                data: { user, token },
                message: 'Account created successfully',
            },
        };
    },

    sendPasswordReset: async (email: string): Promise<{ data: ApiResponse<{ success: boolean }> }> => {
        await useAuthStore.getState().sendPasswordReset(email);
        return {
            data: {
                success: true,
                data: { success: true },
                message: 'Password reset link sent to your email',
            },
        };
    },

    logout: async (): Promise<void> => {
        await useAuthStore.getState().logout();
    },
};

import { projectService } from '@services/projectService';
import { employeeService } from '@services/employeeService';
import { userService } from '@services/userService';
import { workLogService } from '@services/workLogService';
import { timeLogService } from '@services/timeLogService';
import { activityLogService } from '@services/activityLogService';

export { projectService, employeeService, userService, workLogService, timeLogService, activityLogService };

// ---- Projects ----
export const projectApi = {
    getAll: async (): Promise<{ data: ApiResponse<Project[]> }> => {
        const data = await projectService.getProjects();
        return {
            data: {
                success: true,
                data,
                message: 'Projects retrieved successfully',
            },
        };
    },

    getById: async (id: string): Promise<{ data: ApiResponse<Project> }> => {
        const data = await projectService.getProjectById(id);
        if (!data) throw new Error(`Project ${id} not found`);
        return {
            data: {
                success: true,
                data,
                message: 'Project retrieved successfully',
            },
        };
    },

    create: async (payload: CreateProjectPayload): Promise<{ data: ApiResponse<Project> }> => {
        const userId = useAuthStore.getState().user?.id || 'sys-user';
        const data = await projectService.createProject(payload, userId);
        return {
            data: {
                success: true,
                data,
                message: 'Project created successfully',
            },
        };
    },

    update: async (id: string, data: Partial<Project>): Promise<{ data: ApiResponse<Project> }> => {
        await projectService.updateProject(id, data);
        const updated = await projectService.getProjectById(id);
        return {
            data: {
                success: true,
                data: updated as Project,
                message: 'Project updated successfully',
            },
        };
    },

    delete: async (id: string): Promise<{ data: ApiResponse<void> }> => {
        await projectService.deleteProject(id);
        return {
            data: {
                success: true,
                data: undefined,
                message: 'Project deleted successfully',
            },
        };
    },

    getStats: async (): Promise<{ data: ApiResponse<DashboardStats> }> => {
        const projects = await projectService.getProjects();
        const totalProjects = projects.length;
        const engineeringCount = projects.filter((p) => p.domain === 'engineering').length;
        const textileCount = projects.filter((p) => p.domain === 'textile').length;
        const completedCount = projects.filter((p) => p.status === 'completed').length;
        const pendingTasksCount = projects.filter((p) => p.status === 'in-progress' || p.status === 'pending' || p.status === 'draft').length;

        const stats: DashboardStats = {
            totalProjects,
            engineeringCount,
            textileCount,
            aiAnalysesCount: projects.filter((p) => (p.currentStep && p.currentStep >= 3) || (p.faultsCount && p.faultsCount > 0)).length,
            cadModelsCount: projects.filter((p) => p.cadStatus === 'generated' || p.cadStatus === 'verified').length,
            simulationsCount: projects.filter((p) => p.simulationStatus === 'passed' || p.simulationStatus === 'failed').length,
            certificatesCount: completedCount,
            pendingTasksCount,
        };

        return {
            data: {
                success: true,
                data: stats,
                message: 'Dashboard statistics calculated',
            },
        };
    },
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
