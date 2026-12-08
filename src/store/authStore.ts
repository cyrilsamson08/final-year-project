// ============================================
// Auth Store (Zustand) — Firebase Authentication & Firestore Source of Truth
// ============================================
import { create } from 'zustand';
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updateProfile,
    onAuthStateChanged,
    type User as FirebaseUser,
} from 'firebase/auth';
import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp,
    type DocumentData,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import type { User, UserRole, UserStatus, LoginCredentials, RegisterPayload } from '@app-types/index';
import { normalizeRole } from '@utils/roles';
import { getFirebaseAuthErrorMessage } from '@utils/firebaseErrors';

interface AuthState {
    user: User | null;
    uid: string | null;
    name: string | null;
    email: string | null;
    role: UserRole | string | null;
    status: UserStatus | string | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    setAuth: (user: User, token: string) => void;
    login: (credentials: LoginCredentials) => Promise<{ user: User; token: string }>;
    register: (payload: RegisterPayload) => Promise<{ user: User; token: string }>;
    logout: () => Promise<void>;
    sendPasswordReset: (email: string) => Promise<void>;
    setLoading: (loading: boolean) => void;
}

// Convert Firestore User Document and Firebase Auth User to App User model
function mapFirebaseDataToUser(firebaseUser: FirebaseUser, docData?: DocumentData | null): User {
    const role: UserRole = normalizeRole(docData?.role);
    const status: UserStatus = docData?.status === 'INACTIVE' || docData?.status === 'inactive' ? 'INACTIVE' : 'ACTIVE';
    const name = docData?.name || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Specialist User';
    const email = docData?.email || firebaseUser.email || '';
    const department = docData?.department || 'Research & Development';

    let createdAt: string = new Date().toISOString();
    if (docData?.createdAt) {
        if (typeof docData.createdAt.toDate === 'function') {
            createdAt = docData.createdAt.toDate().toISOString();
        } else if (typeof docData.createdAt === 'string') {
            createdAt = docData.createdAt;
        }
    }

    let updatedAt: string = new Date().toISOString();
    if (docData?.updatedAt) {
        if (typeof docData.updatedAt.toDate === 'function') {
            updatedAt = docData.updatedAt.toDate().toISOString();
        } else if (typeof docData.updatedAt === 'string') {
            updatedAt = docData.updatedAt;
        }
    }

    return {
        id: firebaseUser.uid,
        uid: firebaseUser.uid,
        name,
        email,
        role,
        status,
        department,
        createdAt,
        updatedAt,
    };
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    uid: null,
    name: null,
    email: null,
    role: null,
    status: null,
    token: localStorage.getItem('auth_token'),
    isAuthenticated: false,
    isLoading: true, // Start as true until Firebase onAuthStateChanged fires

    setAuth: (user, token) => {
        localStorage.setItem('auth_token', token);
        set({
            user,
            uid: user.uid || user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            token,
            isAuthenticated: true,
            isLoading: false,
        });
    },

    login: async (credentials: LoginCredentials) => {
        set({ isLoading: true });
        try {
            const email = credentials.email.trim();
            const userCredential = await signInWithEmailAndPassword(auth, email, credentials.password);
            const firebaseUser = userCredential.user;
            const token = await firebaseUser.getIdToken();

            // Fetch Firestore profile
            const userDocRef = doc(db, 'users', firebaseUser.uid);
            const userDocSnap = await getDoc(userDocRef);

            let appUser: User;
            if (userDocSnap.exists()) {
                appUser = mapFirebaseDataToUser(firebaseUser, userDocSnap.data());
            } else {
                // Initial fallback profile if Firestore doc does not exist yet
                appUser = mapFirebaseDataToUser(firebaseUser, null);
                try {
                    await setDoc(userDocRef, {
                        uid: firebaseUser.uid,
                        name: appUser.name,
                        email: appUser.email.toLowerCase(),
                        role: 'RESEARCHER',
                        status: 'ACTIVE',
                        department: appUser.department,
                        createdAt: serverTimestamp(),
                        updatedAt: serverTimestamp(),
                    });
                } catch (e) {
                    console.warn('Could not auto-create profile document:', e);
                }
            }

            if (appUser.status === 'INACTIVE') {
                await signOut(auth);
                throw new Error('Your account is currently inactive. Please contact the platform administrator.');
            }

            localStorage.setItem('auth_token', token);
            set({
                user: appUser,
                uid: appUser.uid,
                name: appUser.name,
                email: appUser.email,
                role: appUser.role,
                status: appUser.status,
                token,
                isAuthenticated: true,
                isLoading: false,
            });

            return { user: appUser, token };
        } catch (error: unknown) {
            set({ isLoading: false });
            const message = getFirebaseAuthErrorMessage(error);
            throw new Error(message);
        }
    },

    register: async (payload: RegisterPayload) => {
        set({ isLoading: true });
        try {
            const email = payload.email.trim();
            const userCredential = await createUserWithEmailAndPassword(auth, email, payload.password);
            const firebaseUser = userCredential.user;

            // Set display name in Auth
            if (payload.name) {
                await updateProfile(firebaseUser, { displayName: payload.name.trim() });
            }

            // Always enforce RESEARCHER role on registration
            const defaultRole: UserRole = 'RESEARCHER';
            const defaultStatus: UserStatus = 'ACTIVE';

            // Save user document in Firestore users/{uid}
            const userDocRef = doc(db, 'users', firebaseUser.uid);
            await setDoc(userDocRef, {
                uid: firebaseUser.uid,
                name: payload.name.trim(),
                email: email.toLowerCase(),
                role: defaultRole,
                status: defaultStatus,
                department: payload.department || 'Research & Development',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            const token = await firebaseUser.getIdToken();
            const appUser: User = {
                id: firebaseUser.uid,
                uid: firebaseUser.uid,
                name: payload.name.trim(),
                email: email.toLowerCase(),
                role: defaultRole,
                status: defaultStatus,
                department: payload.department || 'Research & Development',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };

            set({ isLoading: false });
            return { user: appUser, token };
        } catch (error: unknown) {
            set({ isLoading: false });
            const message = getFirebaseAuthErrorMessage(error);
            throw new Error(message);
        }
    },

    logout: async () => {
        try {
            await signOut(auth);
        } catch (err) {
            console.error('Firebase signOut error:', err);
        } finally {
            localStorage.removeItem('auth_token');
            set({
                user: null,
                uid: null,
                name: null,
                email: null,
                role: null,
                status: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
            });
        }
    },

    sendPasswordReset: async (email: string) => {
        try {
            await sendPasswordResetEmail(auth, email.trim());
        } catch (error: unknown) {
            const message = getFirebaseAuthErrorMessage(error);
            throw new Error(message);
        }
    },

    setLoading: (loading: boolean) => set({ isLoading: loading }),
}));

// Initialize Firebase Auth State Listener as single source of truth
let authListenerInitialized = false;

export function initAuthListener(): () => void {
    if (authListenerInitialized) {
        return () => {};
    }
    authListenerInitialized = true;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (!firebaseUser) {
            localStorage.removeItem('auth_token');
            useAuthStore.setState({
                user: null,
                uid: null,
                name: null,
                email: null,
                role: null,
                status: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
            });
            return;
        }

        try {
            const token = await firebaseUser.getIdToken();
            const userDocRef = doc(db, 'users', firebaseUser.uid);
            const userDocSnap = await getDoc(userDocRef);

            let appUser: User;
            if (userDocSnap.exists()) {
                appUser = mapFirebaseDataToUser(firebaseUser, userDocSnap.data());
            } else {
                appUser = mapFirebaseDataToUser(firebaseUser, null);
            }

            if (appUser.status === 'INACTIVE') {
                await signOut(auth);
                localStorage.removeItem('auth_token');
                useAuthStore.setState({
                    user: null,
                    uid: null,
                    name: null,
                    email: null,
                    role: null,
                    status: null,
                    token: null,
                    isAuthenticated: false,
                    isLoading: false,
                });
                return;
            }

            localStorage.setItem('auth_token', token);
            useAuthStore.setState({
                user: appUser,
                uid: appUser.uid,
                name: appUser.name,
                email: appUser.email,
                role: appUser.role,
                status: appUser.status,
                token,
                isAuthenticated: true,
                isLoading: false,
            });
        } catch (error) {
            console.error('Error synchronizing Firebase user profile:', error);
            useAuthStore.setState({ isLoading: false });
        }
    });

    return unsubscribe;
}

// Automatically bind the auth listener
initAuthListener();
