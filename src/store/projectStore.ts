// ============================================
// Project Store (Zustand with localStorage Persistence)
// ============================================
import { create } from 'zustand';
import type { Project } from '@app-types/index';
import { mockProjects } from '@utils/mockData';

const STORAGE_KEY = 'ivd_aps_projects_data';

const getInitialProjects = (): Project[] => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed;
            }
        }
    } catch (e) {
        console.warn('Failed to parse saved projects, falling back to mock dataset:', e);
    }
    return mockProjects;
};

interface ProjectState {
    projects: Project[];
    activeProject: Project | null;
    isLoading: boolean;
    setProjects: (projects: Project[]) => void;
    setActiveProject: (project: Project | null) => void;
    addProject: (project: Project) => void;
    updateProject: (id: string, updates: Partial<Project>) => void;
    removeProject: (id: string) => void;
    setLoading: (loading: boolean) => void;
    resetToMock: () => void;
}

export const useProjectStore = create<ProjectState>()((set) => ({
    projects: getInitialProjects(),
    activeProject: null,
    isLoading: false,

    setProjects: (projects) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
        } catch (e) {
            console.error('Failed to save projects to localStorage:', e);
        }
        set({ projects });
    },

    setActiveProject: (project) => set({ activeProject: project }),

    addProject: (project) =>
        set((state) => {
            const updated = [project, ...state.projects];
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { projects: updated };
        }),

    updateProject: (id, updates) =>
        set((state) => {
            const updated = state.projects.map((p) => (p.id === id ? { ...p, ...updates } : p));
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return {
                projects: updated,
                activeProject:
                    state.activeProject?.id === id
                        ? { ...state.activeProject, ...updates }
                        : state.activeProject,
            };
        }),

    removeProject: (id) =>
        set((state) => {
            const updated = state.projects.filter((p) => p.id !== id);
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return {
                projects: updated,
                activeProject: state.activeProject?.id === id ? null : state.activeProject,
            };
        }),

    setLoading: (loading) => set({ isLoading: loading }),

    resetToMock: () => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(mockProjects));
        } catch (e) {
            console.error(e);
        }
        set({ projects: mockProjects });
    },
}));

