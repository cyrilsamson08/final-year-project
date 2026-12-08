// ============================================
// User Management Firestore Service — RBAC & User Administration
// ============================================
import {
    collection,
    doc,
    getDoc,
    getDocs,
    updateDoc,
    query,
    orderBy,
    serverTimestamp,
    onSnapshot,
    type DocumentData,
    type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User, UserRole, UserStatus } from '@app-types/index';
import { normalizeRole } from '@utils/roles';

const USERS_COLLECTION = 'users';

// Helper to convert Firestore user document to User model
export function mapDocToUser(snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData, id: string): User {
    const data = typeof snapshot.data === 'function' ? snapshot.data() : snapshot;

    let createdAt = new Date().toISOString();
    if (data.createdAt) {
        if (typeof data.createdAt.toDate === 'function') {
            createdAt = data.createdAt.toDate().toISOString();
        } else if (typeof data.createdAt === 'string') {
            createdAt = data.createdAt;
        }
    }

    let updatedAt = new Date().toISOString();
    if (data.updatedAt) {
        if (typeof data.updatedAt.toDate === 'function') {
            updatedAt = data.updatedAt.toDate().toISOString();
        } else if (typeof data.updatedAt === 'string') {
            updatedAt = data.updatedAt;
        }
    }

    const role: UserRole = normalizeRole(data.role);
    const status: UserStatus = data.status === 'INACTIVE' || data.status === 'inactive' ? 'INACTIVE' : 'ACTIVE';

    return {
        id: id,
        uid: data.uid || id,
        name: data.name || 'Specialist User',
        email: data.email || '',
        role: role,
        status: status,
        department: data.department || 'Research & Development',
        createdAt,
        updatedAt,
    };
}

export const userService = {
    /**
     * Retrieve all registered users from Firestore users collection (Admin only)
     */
    getUsers: async (): Promise<User[]> => {
        const usersRef = collection(db, USERS_COLLECTION);
        const q = query(usersRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToUser(docSnap, docSnap.id));
    },

    /**
     * Retrieve a specific user by UID from Firestore
     */
    getUserById: async (uid: string): Promise<User | null> => {
        const docRef = doc(db, USERS_COLLECTION, uid);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            return null;
        }

        return mapDocToUser(docSnap, docSnap.id);
    },

    /**
     * Update user role in Firestore (Admin only)
     */
    updateUserRole: async (uid: string, role: UserRole): Promise<void> => {
        const docRef = doc(db, USERS_COLLECTION, uid);
        await updateDoc(docRef, {
            role: role,
            updatedAt: serverTimestamp(),
        });
    },

    /**
     * Update user status in Firestore (Admin only)
     */
    updateUserStatus: async (uid: string, status: UserStatus): Promise<void> => {
        const docRef = doc(db, USERS_COLLECTION, uid);
        await updateDoc(docRef, {
            status: status,
            updatedAt: serverTimestamp(),
        });
    },

    /**
     * Update user details in Firestore (Admin only or self profile)
     */
    updateUser: async (uid: string, updates: Partial<User>): Promise<void> => {
        const docRef = doc(db, USERS_COLLECTION, uid);

        const sanitizedUpdates: Record<string, unknown> = {
            ...updates,
            updatedAt: serverTimestamp(),
        };

        await updateDoc(docRef, sanitizedUpdates as { [x: string]: any });
    },

    /**
     * Real-time subscription to users collection (Admin only)
     */
    subscribeUsers: (
        onUsers: (users: User[]) => void,
        onError?: (error: Error) => void
    ): (() => void) => {
        const usersRef = collection(db, USERS_COLLECTION);
        const q = query(usersRef, orderBy('createdAt', 'desc'));

        return onSnapshot(
            q,
            (snapshot) => {
                const users = snapshot.docs.map((d) => mapDocToUser(d, d.id));
                onUsers(users);
            },
            (err) => {
                console.error('Users real-time subscription error:', err);
                if (onError) onError(err);
            }
        );
    },
};
