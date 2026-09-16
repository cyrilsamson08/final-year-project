// ============================================
// Management Store (Employees, Work Logs, Time Logs, Activity Logs)
// ============================================
import { create } from 'zustand';
import type { Employee, WorkLog, TimeLog, ActivityLog } from '@app-types/index';
import {
    mockEmployees,
    mockWorkLogs,
    mockTimeLogs,
    mockActivityLogs,
} from '@utils/mockData';

const EMPLOYEES_KEY = 'ivd_aps_employees';
const WORKLOGS_KEY = 'ivd_aps_worklogs';
const TIMELOGS_KEY = 'ivd_aps_timelogs';
const ACTIVITY_KEY = 'ivd_aps_activity';

const getInitialData = <T>(key: string, fallback: T[]): T[] => {
    try {
        const saved = localStorage.getItem(key);
        if (saved) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch (e) {
        console.warn(`Failed reading ${key} from storage:`, e);
    }
    return fallback;
};

interface ManagementState {
    employees: Employee[];
    workLogs: WorkLog[];
    timeLogs: TimeLog[];
    activityLogs: ActivityLog[];
    activeTimer: {
        projectId: string;
        projectTitle: string;
        employeeName: string;
        startTime: number | null;
        elapsedSeconds: number;
        isRunning: boolean;
    } | null;

    // Actions
    addEmployee: (employee: Employee) => void;
    updateEmployee: (id: string, updates: Partial<Employee>) => void;
    deleteEmployee: (id: string) => void;

    addWorkLog: (log: WorkLog) => void;
    updateWorkLog: (id: string, updates: Partial<WorkLog>) => void;
    deleteWorkLog: (id: string) => void;

    addTimeLog: (log: TimeLog) => void;
    startTimer: (projectId: string, projectTitle: string, employeeName: string) => void;
    stopTimer: (note?: string) => void;
    tickTimer: () => void;

    addActivityLog: (log: ActivityLog) => void;
}

export const useManagementStore = create<ManagementState>()((set, get) => ({
    employees: getInitialData(EMPLOYEES_KEY, mockEmployees),
    workLogs: getInitialData(WORKLOGS_KEY, mockWorkLogs),
    timeLogs: getInitialData(TIMELOGS_KEY, mockTimeLogs),
    activityLogs: getInitialData(ACTIVITY_KEY, mockActivityLogs),
    activeTimer: null,

    addEmployee: (employee) =>
        set((state) => {
            const updated = [employee, ...state.employees];
            try {
                localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { employees: updated };
        }),

    updateEmployee: (id, updates) =>
        set((state) => {
            const updated = state.employees.map((e) => (e.id === id ? { ...e, ...updates } : e));
            try {
                localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { employees: updated };
        }),

    deleteEmployee: (id) =>
        set((state) => {
            const updated = state.employees.filter((e) => e.id !== id);
            try {
                localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { employees: updated };
        }),

    addWorkLog: (log) =>
        set((state) => {
            const updated = [log, ...state.workLogs];
            try {
                localStorage.setItem(WORKLOGS_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { workLogs: updated };
        }),

    updateWorkLog: (id, updates) =>
        set((state) => {
            const updated = state.workLogs.map((l) => (l.id === id ? { ...l, ...updates } : l));
            try {
                localStorage.setItem(WORKLOGS_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { workLogs: updated };
        }),

    deleteWorkLog: (id) =>
        set((state) => {
            const updated = state.workLogs.filter((l) => l.id !== id);
            try {
                localStorage.setItem(WORKLOGS_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { workLogs: updated };
        }),

    addTimeLog: (log) =>
        set((state) => {
            const updated = [log, ...state.timeLogs];
            try {
                localStorage.setItem(TIMELOGS_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { timeLogs: updated };
        }),

    startTimer: (projectId, projectTitle, employeeName) => {
        set({
            activeTimer: {
                projectId,
                projectTitle,
                employeeName,
                startTime: Date.now(),
                elapsedSeconds: 0,
                isRunning: true,
            },
        });
    },

    tickTimer: () => {
        const timer = get().activeTimer;
        if (timer && timer.isRunning && timer.startTime) {
            const elapsedSeconds = Math.floor((Date.now() - timer.startTime) / 1000);
            set({ activeTimer: { ...timer, elapsedSeconds } });
        }
    },

    stopTimer: (note) => {
        const timer = get().activeTimer;
        if (!timer) return;

        const durationMinutes = Math.max(1, Math.round(timer.elapsedSeconds / 60));
        const newLog: TimeLog = {
            id: `tl-${Date.now()}`,
            projectId: timer.projectId,
            projectTitle: timer.projectTitle,
            employeeName: timer.employeeName,
            date: new Date().toISOString().split('T')[0],
            startTime: new Date(timer.startTime || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            endTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            durationMinutes,
            status: 'completed',
            note: note || 'Completed live tracking session.',
        };

        const updatedLogs = [newLog, ...get().timeLogs];
        try {
            localStorage.setItem(TIMELOGS_KEY, JSON.stringify(updatedLogs));
        } catch (e) {
            console.error(e);
        }

        set({
            timeLogs: updatedLogs,
            activeTimer: null,
        });
    },

    addActivityLog: (log) =>
        set((state) => {
            const updated = [log, ...state.activityLogs];
            try {
                localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated));
            } catch (e) {
                console.error(e);
            }
            return { activityLogs: updated };
        }),
}));
