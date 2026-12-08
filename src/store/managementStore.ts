// ============================================
// Management Store (Employees, Work Logs, Time Logs, Activity Logs on Firestore)
// ============================================
import { create } from 'zustand';
import type { Employee, WorkLog, TimeLog, ActivityLog } from '@app-types/index';
import { employeeService } from '@services/employeeService';
import { workLogService } from '@services/workLogService';
import { timeLogService } from '@services/timeLogService';
import { activityLogService } from '@services/activityLogService';

interface ManagementState {
    // Employees
    employees: Employee[];
    isLoadingEmployees: boolean;
    employeeError: string | null;

    // Work Logs
    workLogs: WorkLog[];
    isLoadingWorkLogs: boolean;
    workLogError: string | null;

    // Time Logs
    timeLogs: TimeLog[];
    isLoadingTimeLogs: boolean;
    timeLogError: string | null;

    // Activity Logs
    activityLogs: ActivityLog[];
    isLoadingActivityLogs: boolean;
    activityLogError: string | null;

    // Stopwatch Timer
    activeTimer: {
        projectId: string;
        projectTitle: string;
        employeeName: string;
        startTime: number | null;
        elapsedSeconds: number;
        isRunning: boolean;
    } | null;

    // Actions - Employees
    fetchEmployees: () => Promise<Employee[]>;
    addEmployee: (employee: Partial<Employee>) => Promise<Employee>;
    updateEmployee: (id: string, updates: Partial<Employee>) => Promise<void>;
    deleteEmployee: (id: string) => Promise<void>;
    setEmployees: (employees: Employee[]) => void;

    // Actions - Work Logs
    fetchWorkLogs: () => Promise<WorkLog[]>;
    addWorkLog: (log: Partial<WorkLog>, userId?: string) => Promise<WorkLog>;
    updateWorkLog: (id: string, updates: Partial<WorkLog>) => Promise<void>;
    deleteWorkLog: (id: string) => Promise<void>;
    setWorkLogs: (logs: WorkLog[]) => void;

    // Actions - Time Logs
    fetchTimeLogs: () => Promise<TimeLog[]>;
    addTimeLog: (log: Partial<TimeLog>, userId?: string) => Promise<TimeLog>;
    updateTimeLog: (id: string, updates: Partial<TimeLog>) => Promise<void>;
    deleteTimeLog: (id: string) => Promise<void>;
    setTimeLogs: (logs: TimeLog[]) => void;
    startTimer: (projectId: string, projectTitle: string, employeeName: string) => void;
    stopTimer: (note?: string, userId?: string) => Promise<TimeLog | void>;
    tickTimer: () => void;

    // Actions - Activity Logs
    fetchActivityLogs: () => Promise<ActivityLog[]>;
    addActivityLog: (log: Partial<ActivityLog>, userId?: string) => Promise<ActivityLog>;
    setActivityLogs: (logs: ActivityLog[]) => void;
}

const TIMER_STORAGE_KEY = 'ivd_aps_active_timer';

interface PersistedTimerData {
    projectId: string;
    projectTitle: string;
    employeeName: string;
    startTime: number;
}

function getStoredTimer(): ManagementState['activeTimer'] {
    if (typeof window === 'undefined') return null;
    try {
        const raw = localStorage.getItem(TIMER_STORAGE_KEY);
        if (!raw) return null;
        const parsed: PersistedTimerData = JSON.parse(raw);
        if (parsed && typeof parsed.startTime === 'number' && parsed.projectId) {
            const elapsedSeconds = Math.max(0, Math.floor((Date.now() - parsed.startTime) / 1000));
            return {
                projectId: parsed.projectId,
                projectTitle: parsed.projectTitle || 'Active Project',
                employeeName: parsed.employeeName || 'Specialist',
                startTime: parsed.startTime,
                elapsedSeconds,
                isRunning: true,
            };
        }
    } catch (e) {
        console.warn('Failed restoring active timer from localStorage:', e);
    }
    return null;
}

function persistTimer(data: PersistedTimerData | null) {
    if (typeof window === 'undefined') return;
    try {
        if (data) {
            localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(data));
        } else {
            localStorage.removeItem(TIMER_STORAGE_KEY);
        }
    } catch (e) {
        console.warn('Failed updating localStorage timer:', e);
    }
}

export const useManagementStore = create<ManagementState>()((set, get) => ({
    // Initial State
    employees: [],
    isLoadingEmployees: false,
    employeeError: null,

    workLogs: [],
    isLoadingWorkLogs: false,
    workLogError: null,

    timeLogs: [],
    isLoadingTimeLogs: false,
    timeLogError: null,

    activityLogs: [],
    isLoadingActivityLogs: false,
    activityLogError: null,

    activeTimer: getStoredTimer(),

    // ============================================
    // Employees Actions
    // ============================================
    setEmployees: (employees) => set({ employees, isLoadingEmployees: false }),

    fetchEmployees: async () => {
        set({ isLoadingEmployees: true, employeeError: null });
        try {
            const employees = await employeeService.getEmployees();
            set({ employees, isLoadingEmployees: false });
            return employees;
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch employees';
            set({ employeeError: msg, isLoadingEmployees: false });
            return [];
        }
    },

    addEmployee: async (payload) => {
        set({ isLoadingEmployees: true, employeeError: null });
        try {
            const created = await employeeService.createEmployee(payload);
            const updated = [created, ...get().employees.filter((e) => e.id !== created.id)];
            set({ employees: updated, isLoadingEmployees: false });

            // Automatically record activity log
            activityLogService.createActivityLog({
                user: created.name,
                action: `Added team member: ${created.name} (${created.department})`,
                project: 'Workforce Roster',
                type: 'work_logged',
                time: 'Just now',
            }).catch((e) => console.warn('Activity log write error:', e));

            return created;
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to add employee';
            set({ employeeError: msg, isLoadingEmployees: false });
            throw new Error(msg);
        }
    },

    updateEmployee: async (id, updates) => {
        set({ isLoadingEmployees: true, employeeError: null });
        try {
            await employeeService.updateEmployee(id, updates);
            const updated = get().employees.map((e) => (e.id === id ? { ...e, ...updates } : e));
            set({ employees: updated, isLoadingEmployees: false });
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to update employee';
            set({ employeeError: msg, isLoadingEmployees: false });
            throw new Error(msg);
        }
    },

    deleteEmployee: async (id) => {
        set({ isLoadingEmployees: true, employeeError: null });
        try {
            const empToDelete = get().employees.find((e) => e.id === id);
            await employeeService.deleteEmployee(id);
            const filtered = get().employees.filter((e) => e.id !== id);
            set({ employees: filtered, isLoadingEmployees: false });

            if (empToDelete) {
                activityLogService.createActivityLog({
                    user: 'System Admin',
                    action: `Removed team member: ${empToDelete.name}`,
                    project: 'Workforce Roster',
                    type: 'work_logged',
                    time: 'Just now',
                }).catch((e) => console.warn('Activity log write error:', e));
            }
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to delete employee';
            set({ employeeError: msg, isLoadingEmployees: false });
            throw new Error(msg);
        }
    },

    // ============================================
    // Work Logs Actions
    // ============================================
    setWorkLogs: (workLogs) => set({ workLogs, isLoadingWorkLogs: false }),

    fetchWorkLogs: async () => {
        set({ isLoadingWorkLogs: true, workLogError: null });
        try {
            const logs = await workLogService.getWorkLogs();
            set({ workLogs: logs, isLoadingWorkLogs: false });
            return logs;
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch work logs';
            set({ workLogError: msg, isLoadingWorkLogs: false });
            return [];
        }
    },

    addWorkLog: async (log, userId) => {
        set({ isLoadingWorkLogs: true, workLogError: null });
        try {
            const created = await workLogService.createWorkLog(log, userId);
            const updated = [created, ...get().workLogs.filter((w) => w.id !== created.id)];
            set({ workLogs: updated, isLoadingWorkLogs: false });

            // Automatically record activity log
            activityLogService.createActivityLog({
                user: created.employeeName,
                action: `Logged ${created.hours}h work on "${created.task}"`,
                project: created.projectTitle,
                projectId: created.projectId,
                type: 'work_logged',
                time: 'Just now',
            }, userId).catch((e) => console.warn('Activity log write error:', e));

            return created;
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to add work log';
            set({ workLogError: msg, isLoadingWorkLogs: false });
            throw new Error(msg);
        }
    },

    updateWorkLog: async (id, updates) => {
        set({ isLoadingWorkLogs: true, workLogError: null });
        try {
            await workLogService.updateWorkLog(id, updates);
            const updated = get().workLogs.map((w) => (w.id === id ? { ...w, ...updates } : w));
            set({ workLogs: updated, isLoadingWorkLogs: false });
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to update work log';
            set({ workLogError: msg, isLoadingWorkLogs: false });
            throw new Error(msg);
        }
    },

    deleteWorkLog: async (id) => {
        set({ isLoadingWorkLogs: true, workLogError: null });
        try {
            await workLogService.deleteWorkLog(id);
            const filtered = get().workLogs.filter((w) => w.id !== id);
            set({ workLogs: filtered, isLoadingWorkLogs: false });
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to delete work log';
            set({ workLogError: msg, isLoadingWorkLogs: false });
            throw new Error(msg);
        }
    },

    // ============================================
    // Time Logs Actions
    // ============================================
    setTimeLogs: (timeLogs) => set({ timeLogs, isLoadingTimeLogs: false }),

    fetchTimeLogs: async () => {
        set({ isLoadingTimeLogs: true, timeLogError: null });
        try {
            const logs = await timeLogService.getTimeLogs();
            set({ timeLogs: logs, isLoadingTimeLogs: false });
            return logs;
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch time logs';
            set({ timeLogError: msg, isLoadingTimeLogs: false });
            return [];
        }
    },

    addTimeLog: async (log, userId) => {
        set({ isLoadingTimeLogs: true, timeLogError: null });
        try {
            const created = await timeLogService.createTimeLog(log, userId);
            const updated = [created, ...get().timeLogs.filter((t) => t.id !== created.id)];
            set({ timeLogs: updated, isLoadingTimeLogs: false });
            return created;
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to add time log';
            set({ timeLogError: msg, isLoadingTimeLogs: false });
            throw new Error(msg);
        }
    },

    updateTimeLog: async (id, updates) => {
        set({ isLoadingTimeLogs: true, timeLogError: null });
        try {
            await timeLogService.updateTimeLog(id, updates);
            const updated = get().timeLogs.map((t) => (t.id === id ? { ...t, ...updates } : t));
            set({ timeLogs: updated, isLoadingTimeLogs: false });
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to update time log';
            set({ timeLogError: msg, isLoadingTimeLogs: false });
            throw new Error(msg);
        }
    },

    deleteTimeLog: async (id) => {
        set({ isLoadingTimeLogs: true, timeLogError: null });
        try {
            await timeLogService.deleteTimeLog(id);
            const filtered = get().timeLogs.filter((t) => t.id !== id);
            set({ timeLogs: filtered, isLoadingTimeLogs: false });
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to delete time log';
            set({ timeLogError: msg, isLoadingTimeLogs: false });
            throw new Error(msg);
        }
    },

    startTimer: (projectId, projectTitle, employeeName) => {
        const startTime = Date.now();
        persistTimer({ projectId, projectTitle, employeeName, startTime });
        set({
            activeTimer: {
                projectId,
                projectTitle,
                employeeName,
                startTime,
                elapsedSeconds: 0,
                isRunning: true,
            },
        });
    },

    tickTimer: () => {
        const timer = get().activeTimer;
        if (timer && timer.isRunning && timer.startTime) {
            const elapsedSeconds = Math.max(0, Math.floor((Date.now() - timer.startTime) / 1000));
            set({ activeTimer: { ...timer, elapsedSeconds } });
        }
    },

    stopTimer: async (note, userId) => {
        const timer = get().activeTimer;
        if (!timer) return;

        persistTimer(null);

        const durationMinutes = Math.max(1, Math.round(timer.elapsedSeconds / 60));
        const startTimeStr = new Date(timer.startTime || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const endTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const dateStr = new Date().toISOString().split('T')[0];

        try {
            const created = await timeLogService.createTimeLog({
                projectId: timer.projectId,
                projectTitle: timer.projectTitle,
                employeeName: timer.employeeName,
                date: dateStr,
                startTime: startTimeStr,
                endTime: endTimeStr,
                durationMinutes,
                status: 'completed',
                note: note || 'Completed live tracking session.',
            }, userId);

            set({
                timeLogs: [created, ...get().timeLogs.filter((t) => t.id !== created.id)],
                activeTimer: null,
            });

            // Activity Log entry
            activityLogService.createActivityLog({
                user: timer.employeeName,
                action: `Completed ${durationMinutes} min tracking session`,
                project: timer.projectTitle,
                projectId: timer.projectId,
                type: 'work_logged',
                time: 'Just now',
            }, userId).catch((e) => console.warn('Activity log error:', e));

            return created;
        } catch (err: unknown) {
            console.error('Failed saving time log to Firestore:', err);
            set({ activeTimer: null });
        }
    },

    // ============================================
    // Activity Logs Actions
    // ============================================
    setActivityLogs: (activityLogs) => set({ activityLogs, isLoadingActivityLogs: false }),

    fetchActivityLogs: async () => {
        set({ isLoadingActivityLogs: true, activityLogError: null });
        try {
            const logs = await activityLogService.getActivityLogs();
            set({ activityLogs: logs, isLoadingActivityLogs: false });
            return logs;
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch activity logs';
            set({ activityLogError: msg, isLoadingActivityLogs: false });
            return [];
        }
    },

    addActivityLog: async (log, userId) => {
        try {
            const created = await activityLogService.createActivityLog(log, userId);
            const updated = [created, ...get().activityLogs.filter((a) => a.id !== created.id)];
            set({ activityLogs: updated });
            return created;
        } catch (err: unknown) {
            console.warn('Failed writing activity log:', err);
            // Fallback optimistic addition to in-memory list
            const fallback: ActivityLog = {
                id: `act-${Date.now()}`,
                user: log.user || 'System Specialist',
                action: log.action || 'Event recorded',
                project: log.project || 'General Platform',
                projectId: log.projectId,
                type: log.type || 'work_logged',
                time: 'Just now',
                timestamp: new Date().toISOString(),
            };
            set({ activityLogs: [fallback, ...get().activityLogs] });
            return fallback;
        }
    },
}));

// ============================================
// Real-time Firestore Subscriptions Initialization
// ============================================
let subscriptionsInitialized = false;

export function initManagementSubscriptions(): () => void {
    if (subscriptionsInitialized) return () => {};
    subscriptionsInitialized = true;

    useManagementStore.setState({
        isLoadingEmployees: true,
        isLoadingWorkLogs: true,
        isLoadingTimeLogs: true,
        isLoadingActivityLogs: true,
    });

    const unsubEmployees = employeeService.subscribeEmployees(
        (employees) => {
            useManagementStore.setState({ employees, isLoadingEmployees: false, employeeError: null });
        },
        (error) => {
            console.error('Employees subscription error:', error);
            useManagementStore.setState({ isLoadingEmployees: false, employeeError: error.message });
        }
    );

    const unsubWorkLogs = workLogService.subscribeWorkLogs(
        (workLogs) => {
            useManagementStore.setState({ workLogs, isLoadingWorkLogs: false, workLogError: null });
        },
        (error) => {
            console.error('WorkLogs subscription error:', error);
            useManagementStore.setState({ isLoadingWorkLogs: false, workLogError: error.message });
        }
    );

    const unsubTimeLogs = timeLogService.subscribeTimeLogs(
        (timeLogs) => {
            useManagementStore.setState({ timeLogs, isLoadingTimeLogs: false, timeLogError: null });
        },
        (error) => {
            console.error('TimeLogs subscription error:', error);
            useManagementStore.setState({ isLoadingTimeLogs: false, timeLogError: error.message });
        }
    );

    const unsubActivityLogs = activityLogService.subscribeActivityLogs(
        (activityLogs) => {
            useManagementStore.setState({ activityLogs, isLoadingActivityLogs: false, activityLogError: null });
        },
        (error) => {
            console.error('ActivityLogs subscription error:', error);
            useManagementStore.setState({ isLoadingActivityLogs: false, activityLogError: error.message });
        }
    );

    return () => {
        unsubEmployees();
        unsubWorkLogs();
        unsubTimeLogs();
        unsubActivityLogs();
        subscriptionsInitialized = false;
    };
}

// Automatically subscribe to all management collections
initManagementSubscriptions();
