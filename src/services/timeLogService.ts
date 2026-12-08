// ============================================
// Time Log Firestore Service — Centralized CRUD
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
import type { TimeLog } from '@app-types/index';

const TIME_LOGS_COLLECTION = 'timeLogs';

// Helper to convert Firestore document to TimeLog interface
export function mapDocToTimeLog(snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData, id: string): TimeLog {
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
        projectId: data.projectId || '',
        projectTitle: data.projectTitle || 'General R&D Task',
        employeeName: data.employeeName || 'Specialist',
        date: data.date || createdAt.split('T')[0],
        startTime: data.startTime || '09:00 AM',
        endTime: data.endTime || '',
        durationMinutes: typeof data.durationMinutes === 'number' ? data.durationMinutes : (parseInt(data.durationMinutes, 10) || 0),
        status: (data.status as 'running' | 'completed') || 'completed',
        note: data.note || '',
    };
}

export const timeLogService = {
    /**
     * Create a new time log in Firestore
     */
    createTimeLog: async (payload: Partial<TimeLog>, userId?: string): Promise<TimeLog> => {
        const logsRef = collection(db, TIME_LOGS_COLLECTION);
        const newDocRef = doc(logsRef);
        const docId = newDocRef.id;

        const nowIso = new Date().toISOString();
        const logData = {
            id: docId,
            projectId: payload.projectId || '',
            projectTitle: payload.projectTitle || 'General R&D Task',
            employeeName: payload.employeeName || 'Specialist',
            date: payload.date || nowIso.split('T')[0],
            startTime: payload.startTime || '09:00 AM',
            endTime: payload.endTime || '',
            durationMinutes: typeof payload.durationMinutes === 'number' ? payload.durationMinutes : (parseInt(String(payload.durationMinutes || 0), 10) || 0),
            status: payload.status || 'completed',
            note: payload.note || '',
            createdBy: userId || 'system',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        await setDoc(newDocRef, logData);

        return mapDocToTimeLog(logData, docId);
    },

    /**
     * Retrieve all time logs from Firestore
     */
    getTimeLogs: async (): Promise<TimeLog[]> => {
        const logsRef = collection(db, TIME_LOGS_COLLECTION);
        const q = query(logsRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToTimeLog(docSnap, docSnap.id));
    },

    /**
     * Retrieve time logs for a specific project
     */
    getTimeLogsByProject: async (projectId: string): Promise<TimeLog[]> => {
        const logsRef = collection(db, TIME_LOGS_COLLECTION);
        const q = query(logsRef, where('projectId', '==', projectId));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToTimeLog(docSnap, docSnap.id));
    },

    /**
     * Update an existing time log in Firestore
     */
    updateTimeLog: async (id: string, updates: Partial<TimeLog>): Promise<void> => {
        const docRef = doc(db, TIME_LOGS_COLLECTION, id);

        const sanitizedUpdates: Record<string, unknown> = {
            ...updates,
            updatedAt: serverTimestamp(),
        };

        await updateDoc(docRef, sanitizedUpdates as { [x: string]: any });
    },

    /**
     * Delete a time log from Firestore
     */
    deleteTimeLog: async (id: string): Promise<void> => {
        const docRef = doc(db, TIME_LOGS_COLLECTION, id);
        await deleteDoc(docRef);
    },

    /**
     * Real-time subscription to time logs collection
     */
    subscribeTimeLogs: (
        onTimeLogs: (timeLogs: TimeLog[]) => void,
        onError?: (error: Error) => void
    ): (() => void) => {
        const logsRef = collection(db, TIME_LOGS_COLLECTION);
        const q = query(logsRef, orderBy('createdAt', 'desc'));

        return onSnapshot(
            q,
            (snapshot) => {
                const logs = snapshot.docs.map((d) => mapDocToTimeLog(d, d.id));
                onTimeLogs(logs);
            },
            (err) => {
                console.error('TimeLogs subscription error:', err);
                if (onError) onError(err);
            }
        );
    },
};
