// ============================================
// Activity Log Firestore Service — Centralized Audit Trail
// ============================================
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    deleteDoc,
    query,
    orderBy,
    where,
    limit,
    serverTimestamp,
    onSnapshot,
    type DocumentData,
    type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { ActivityLog, ActivityType } from '@app-types/index';

const ACTIVITY_LOGS_COLLECTION = 'activityLogs';

// Helper to convert Firestore document to ActivityLog interface
export function mapDocToActivityLog(snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData, id: string): ActivityLog {
    const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;

    let timestamp = new Date().toISOString();
    if (data.timestamp) {
        if (typeof data.timestamp.toDate === 'function') {
            timestamp = data.timestamp.toDate().toISOString();
        } else if (typeof data.timestamp === 'string') {
            timestamp = data.timestamp;
        }
    } else if (data.createdAt) {
        if (typeof data.createdAt.toDate === 'function') {
            timestamp = data.createdAt.toDate().toISOString();
        } else if (typeof data.createdAt === 'string') {
            timestamp = data.createdAt;
        }
    }

    return {
        id: id,
        user: data.user || data.userName || 'System Specialist',
        action: data.action || 'System Event',
        project: data.project || 'General Platform',
        projectId: data.projectId || undefined,
        type: (data.type as ActivityType) || 'work_logged',
        time: data.time || 'Just now',
        timestamp: timestamp,
    };
}

export const activityLogService = {
    /**
     * Create a new immutable audit/activity log in Firestore
     */
    createActivityLog: async (payload: Partial<ActivityLog>, userId?: string): Promise<ActivityLog> => {
        const logsRef = collection(db, ACTIVITY_LOGS_COLLECTION);
        const newDocRef = doc(logsRef);
        const docId = newDocRef.id;

        const nowIso = new Date().toISOString();
        const logData = {
            id: docId,
            user: payload.user || 'System Specialist',
            userName: payload.user || 'System Specialist',
            action: payload.action || 'Activity recorded',
            project: payload.project || 'General Platform',
            projectId: payload.projectId || '',
            type: payload.type || 'work_logged',
            time: payload.time || 'Just now',
            timestamp: nowIso,
            userId: userId || 'system',
            createdAt: serverTimestamp(),
        };

        await setDoc(newDocRef, logData);

        return mapDocToActivityLog(logData, docId);
    },

    /**
     * Retrieve all activity logs from Firestore (ordered by recent)
     */
    getActivityLogs: async (maxCount = 50): Promise<ActivityLog[]> => {
        const logsRef = collection(db, ACTIVITY_LOGS_COLLECTION);
        const q = query(logsRef, orderBy('createdAt', 'desc'), limit(maxCount));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToActivityLog(docSnap, docSnap.id));
    },

    /**
     * Retrieve activity logs for a specific project
     */
    getActivityLogsByProject: async (projectId: string, maxCount = 20): Promise<ActivityLog[]> => {
        const logsRef = collection(db, ACTIVITY_LOGS_COLLECTION);
        const q = query(logsRef, where('projectId', '==', projectId), limit(maxCount));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToActivityLog(docSnap, docSnap.id));
    },

    /**
     * Real-time subscription to activity logs collection
     */
    subscribeActivityLogs: (
        onActivityLogs: (logs: ActivityLog[]) => void,
        onError?: (error: Error) => void,
        maxCount = 50
    ): (() => void) => {
        const logsRef = collection(db, ACTIVITY_LOGS_COLLECTION);
        const q = query(logsRef, orderBy('createdAt', 'desc'), limit(maxCount));

        return onSnapshot(
            q,
            (snapshot) => {
                const logs = snapshot.docs.map((d) => mapDocToActivityLog(d, d.id));
                onActivityLogs(logs);
            },
            (err) => {
                console.error('ActivityLogs subscription error:', err);
                if (onError) onError(err);
            }
        );
    },
};
