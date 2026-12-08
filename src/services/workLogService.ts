// ============================================
// Work Log Firestore Service — Centralized CRUD
// ============================================
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    query,
    orderBy,
    where,
    serverTimestamp,
    onSnapshot,
    type DocumentData,
    type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { WorkLog } from '@app-types/index';

const WORK_LOGS_COLLECTION = 'workLogs';

// Helper to convert Firestore document to WorkLog interface
export function mapDocToWorkLog(snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData, id: string): WorkLog {
    const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;

    let createdAt = new Date().toISOString();
    if (data.createdAt) {
        if (typeof data.createdAt.toDate === 'function') {
            createdAt = data.createdAt.toDate().toISOString();
        } else if (typeof data.createdAt === 'string') {
            createdAt = data.createdAt;
        }
    }

    return {
        id: id,
        employeeId: data.employeeId || 'EMP-1001',
        employeeName: data.employeeName || 'Specialist',
        projectId: data.projectId || '',
        projectTitle: data.projectTitle || 'General R&D Task',
        date: data.date || createdAt.split('T')[0],
        startTime: data.startTime || '09:00',
        endTime: data.endTime || '17:00',
        hours: typeof data.hours === 'number' ? data.hours : (parseFloat(data.hours) || 0),
        task: data.task || 'R&D Task',
        description: data.description || '',
        status: (data.status as 'submitted' | 'approved' | 'in-review') || 'submitted',
        createdAt,
    };
}

export const workLogService = {
    /**
     * Create a new work log in Firestore
     */
    createWorkLog: async (payload: Partial<WorkLog>, userId?: string): Promise<WorkLog> => {
        const logsRef = collection(db, WORK_LOGS_COLLECTION);
        const newDocRef = doc(logsRef);
        const docId = newDocRef.id;

        const nowIso = new Date().toISOString();
        const logData = {
            id: docId,
            employeeId: payload.employeeId || 'EMP-1001',
            employeeName: payload.employeeName || 'Specialist',
            projectId: payload.projectId || '',
            projectTitle: payload.projectTitle || 'General R&D Task',
            date: payload.date || nowIso.split('T')[0],
            startTime: payload.startTime || '09:00',
            endTime: payload.endTime || '17:00',
            hours: typeof payload.hours === 'number' ? payload.hours : (parseFloat(String(payload.hours || 0)) || 0),
            task: payload.task || 'R&D Task',
            description: payload.description || '',
            status: payload.status || 'approved',
            createdBy: userId || payload.employeeId || 'system',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        await setDoc(newDocRef, logData);

        return mapDocToWorkLog(logData, docId);
    },

    /**
     * Retrieve all work logs from Firestore
     */
    getWorkLogs: async (): Promise<WorkLog[]> => {
        const logsRef = collection(db, WORK_LOGS_COLLECTION);
        const q = query(logsRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToWorkLog(docSnap, docSnap.id));
    },

    /**
     * Retrieve work logs for a specific project
     */
    getWorkLogsByProject: async (projectId: string): Promise<WorkLog[]> => {
        const logsRef = collection(db, WORK_LOGS_COLLECTION);
        const q = query(logsRef, where('projectId', '==', projectId));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToWorkLog(docSnap, docSnap.id));
    },

    /**
     * Update an existing work log in Firestore
     */
    updateWorkLog: async (id: string, updates: Partial<WorkLog>): Promise<void> => {
        const docRef = doc(db, WORK_LOGS_COLLECTION, id);

        const sanitizedUpdates: Record<string, unknown> = {
            ...updates,
            updatedAt: serverTimestamp(),
        };

        await updateDoc(docRef, sanitizedUpdates as { [x: string]: any });
    },

    /**
     * Delete a work log from Firestore
     */
    deleteWorkLog: async (id: string): Promise<void> => {
        const docRef = doc(db, WORK_LOGS_COLLECTION, id);
        await deleteDoc(docRef);
    },

    /**
     * Real-time subscription to work logs collection
     */
    subscribeWorkLogs: (
        onWorkLogs: (workLogs: WorkLog[]) => void,
        onError?: (error: Error) => void
    ): (() => void) => {
        const logsRef = collection(db, WORK_LOGS_COLLECTION);
        const q = query(logsRef, orderBy('createdAt', 'desc'));

        return onSnapshot(
            q,
            (snapshot) => {
                const logs = snapshot.docs.map((d) => mapDocToWorkLog(d, d.id));
                onWorkLogs(logs);
            },
            (err) => {
                console.error('WorkLogs subscription error:', err);
                if (onError) onError(err);
            }
        );
    },
};
