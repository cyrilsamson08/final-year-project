// ============================================
// Project Firestore Service — Centralized CRUD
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
import type { Project, Domain, CreateProjectPayload } from '@app-types/index';

const PROJECTS_COLLECTION = 'projects';

// Helper to convert Firestore document to Project interface
export function mapDocToProject(snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData, id: string): Project {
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

    const domain: Domain = data.domain === 'textile' ? 'textile' : 'engineering';

    return {
        id: id,
        projectId: data.projectId || `PRJ-${id.slice(0, 8).toUpperCase()}`,
        userId: data.userId || data.createdBy || 'sys-user',
        title: data.title || data.name || 'Untitled Project',
        description: data.description || '',
        domain: domain,
        client: data.client || '',
        organization: data.organization || 'Advanced R&D Laboratory',
        engineer: data.engineer || data.leadEngineer || 'Specialist Engineer',
        department: data.department || (domain === 'engineering' ? 'Mechanical Engineering' : 'Textile Technology'),
        priority: data.priority || 'medium',
        status: data.status || 'in-progress',
        currentStep: data.currentStep ?? 2,
        date: data.date || data.startDate || createdAt.split('T')[0],
        startDate: data.startDate || data.date || createdAt.split('T')[0],
        expectedEndDate: data.expectedEndDate || data.targetDate || '',
        createdAt,
        updatedAt,
        componentsCount: data.componentsCount ?? (data.components?.length || 1),
        faultsCount: data.faultsCount ?? 0,
        cadStatus: data.cadStatus || (domain === 'engineering' ? 'pending' : 'not-applicable'),
        simulationStatus: data.simulationStatus || (domain === 'engineering' ? 'pending' : 'not-applicable'),
        reportStatus: data.reportStatus || 'pending',
        imageUrl: data.imageUrl || (domain === 'engineering'
            ? 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=600&q=80'
            : 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80'),
        components: data.components || [],
    };
}

export const projectService = {
    /**
     * Create a new project in Firestore projects collection
     */
    createProject: async (payload: Partial<Project>, userId: string): Promise<Project> => {
        const projectsRef = collection(db, PROJECTS_COLLECTION);
        const newDocRef = doc(projectsRef);
        const docId = newDocRef.id;

        const generatedProjectId = payload.projectId || `PRJ-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
        const domain: Domain = payload.domain === 'textile' ? 'textile' : 'engineering';
        const nowIso = new Date().toISOString();

        const projectData = {
            id: docId,
            projectId: generatedProjectId,
            userId: userId,
            createdBy: userId,
            title: payload.title || 'New Inspection Project',
            name: payload.title || 'New Inspection Project',
            description: payload.description || '',
            domain: domain,
            client: payload.client || '',
            organization: payload.organization || 'R&D Department',
            engineer: payload.engineer || 'Lead Specialist',
            leadEngineer: payload.engineer || 'Lead Specialist',
            department: payload.department || (domain === 'engineering' ? 'Mechanical Engineering' : 'Textile Technology'),
            priority: payload.priority || 'medium',
            status: payload.status || 'in-progress',
            currentStep: payload.currentStep ?? 2,
            date: payload.startDate || nowIso.split('T')[0],
            startDate: payload.startDate || nowIso.split('T')[0],
            expectedEndDate: payload.expectedEndDate || '',
            targetDate: payload.expectedEndDate || '',
            progress: payload.status === 'completed' ? 100 : 40,
            componentsCount: payload.componentsCount ?? 1,
            faultsCount: payload.faultsCount ?? 0,
            cadStatus: payload.cadStatus || (domain === 'engineering' ? 'pending' : 'not-applicable'),
            simulationStatus: payload.simulationStatus || (domain === 'engineering' ? 'pending' : 'not-applicable'),
            reportStatus: payload.reportStatus || 'pending',
            imageUrl: payload.imageUrl || (domain === 'engineering'
                ? 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=600&q=80'
                : 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=600&q=80'),
            components: payload.components || [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        await setDoc(newDocRef, projectData);

        return mapDocToProject(projectData, docId);
    },

    /**
     * Retrieve all projects from Firestore
     */
    getProjects: async (): Promise<Project[]> => {
        const projectsRef = collection(db, PROJECTS_COLLECTION);
        const q = query(projectsRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToProject(docSnap, docSnap.id));
    },

    /**
     * Retrieve projects by domain
     */
    getProjectsByDomain: async (domain: Domain): Promise<Project[]> => {
        const projectsRef = collection(db, PROJECTS_COLLECTION);
        const q = query(projectsRef, where('domain', '==', domain));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((docSnap) => mapDocToProject(docSnap, docSnap.id));
    },

    /**
     * Retrieve a single project by ID
     */
    getProjectById: async (id: string): Promise<Project | null> => {
        const docRef = doc(db, PROJECTS_COLLECTION, id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            return null;
        }

        return mapDocToProject(docSnap, docSnap.id);
    },

    /**
     * Update an existing project in Firestore
     */
    updateProject: async (id: string, updates: Partial<Project>): Promise<void> => {
        const docRef = doc(db, PROJECTS_COLLECTION, id);

        const sanitizedUpdates: { [x: string]: unknown } = {
            ...updates,
            updatedAt: serverTimestamp(),
        };

        if (updates.title) {
            sanitizedUpdates.name = updates.title;
        }
        if (updates.engineer) {
            sanitizedUpdates.leadEngineer = updates.engineer;
        }
        if (updates.expectedEndDate) {
            sanitizedUpdates.targetDate = updates.expectedEndDate;
        }

        await updateDoc(docRef, sanitizedUpdates as { [x: string]: any });
    },

    /**
     * Delete a project from Firestore
     */
    deleteProject: async (id: string): Promise<void> => {
        const docRef = doc(db, PROJECTS_COLLECTION, id);
        await deleteDoc(docRef);
    },

    /**
     * Real-time subscription to projects collection
     */
    subscribeProjects: (
        onProjects: (projects: Project[]) => void,
        onError?: (error: Error) => void
    ): (() => void) => {
        const projectsRef = collection(db, PROJECTS_COLLECTION);
        const q = query(projectsRef, orderBy('createdAt', 'desc'));

        return onSnapshot(
            q,
            (snapshot) => {
                const projects = snapshot.docs.map((d) => mapDocToProject(d, d.id));
                onProjects(projects);
            },
            (err) => {
                console.error('Projects real-time subscription error:', err);
                if (onError) onError(err);
            }
        );
    },

    /**
     * Real-time subscription to a single project document
     */
    subscribeProjectById: (
        id: string,
        onProject: (project: Project | null) => void,
        onError?: (error: Error) => void
    ): (() => void) => {
        const docRef = doc(db, PROJECTS_COLLECTION, id);

        return onSnapshot(
            docRef,
            (docSnap) => {
                if (docSnap.exists()) {
                    onProject(mapDocToProject(docSnap, docSnap.id));
                } else {
                    onProject(null);
                }
            },
            (err) => {
                console.error(`Project ${id} subscription error:`, err);
                if (onError) onError(err);
            }
        );
    },
};
