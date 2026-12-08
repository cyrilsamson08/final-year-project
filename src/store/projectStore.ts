// ============================================
// Project Store (Zustand) — Cloud Firestore Source of Truth
// ============================================
import { create } from 'zustand';
import type { Project } from '@app-types/index';
import { projectService } from '@services/projectService';
import { useAuthStore } from '@store/authStore';

interface ProjectState {
    projects: Project[];
    activeProject: Project | null;
    isLoading: boolean;
    error: string | null;
    setProjects: (projects: Project[]) => void;
    setActiveProject: (project: Project | null) => void;
    fetchProjects: () => Promise<Project[]>;
    fetchProjectById: (id: string) => Promise<Project | null>;
    addProject: (project: Partial<Project>, userId?: string) => Promise<Project>;
    updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
    removeProject: (id: string) => Promise<void>;
    setLoading: (loading: boolean) => void;
}

export const useProjectStore = create<ProjectState>()((set, get) => ({
    projects: [],
    activeProject: null,
    isLoading: false,
    error: null,

    setProjects: (projects) => set({ projects, isLoading: false }),

    setActiveProject: (project) => set({ activeProject: project }),

    fetchProjects: async () => {
        set({ isLoading: true, error: null });
        try {
            const projects = await projectService.getProjects();
            set({ projects, isLoading: false });
            return projects;
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to fetch projects from Firestore';
            set({ error: message, isLoading: false });
            return [];
        }
    },

    fetchProjectById: async (id: string) => {
        try {
            const project = await projectService.getProjectById(id);
            if (project) {
                set({ activeProject: project });
            }
            return project;
        } catch (err: unknown) {
            console.error(`Failed to fetch project ${id}:`, err);
            return null;
        }
    },

    addProject: async (projectPayload, userId) => {
        set({ isLoading: true, error: null });
        try {
            const currentUserId = userId || useAuthStore.getState().user?.id || 'sys-user';
            const created = await projectService.createProject(projectPayload, currentUserId);
            // Optimistically update local state if real-time listener is connecting
            const updated = [created, ...get().projects.filter((p) => p.id !== created.id)];
            set({ projects: updated, activeProject: created, isLoading: false });
            return created;
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to create project';
            set({ error: message, isLoading: false });
            throw new Error(message);
        }
    },

    updateProject: async (id, updates) => {
        set({ isLoading: true, error: null });
        try {
            await projectService.updateProject(id, updates);
            const updatedProjects = get().projects.map((p) =>
                p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
            );
            const updatedActive =
                get().activeProject?.id === id
                    ? { ...get().activeProject!, ...updates, updatedAt: new Date().toISOString() }
                    : get().activeProject;

            set({ projects: updatedProjects, activeProject: updatedActive, isLoading: false });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to update project';
            set({ error: message, isLoading: false });
            throw new Error(message);
        }
    },

    removeProject: async (id) => {
        set({ isLoading: true, error: null });
        try {
            await projectService.deleteProject(id);
            const filtered = get().projects.filter((p) => p.id !== id);
            const updatedActive = get().activeProject?.id === id ? null : get().activeProject;
            set({ projects: filtered, activeProject: updatedActive, isLoading: false });
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Failed to delete project';
            set({ error: message, isLoading: false });
            throw new Error(message);
        }
    },

    setLoading: (loading) => set({ isLoading: loading }),
}));

// Real-time Firestore synchronization subscription
let projectsSubscribed = false;

export function initProjectsSubscription(): () => void {
    if (projectsSubscribed) return () => {};
    projectsSubscribed = true;

    useProjectStore.setState({ isLoading: true });

    return projectService.subscribeProjects(
        (projects) => {
            useProjectStore.setState({ projects, isLoading: false, error: null });
        },
        (error) => {
            console.error('Projects subscription error:', error);
            useProjectStore.setState({ isLoading: false, error: error.message });
        }
    );
}

// Automatically initiate real-time subscription
initProjectsSubscription();
