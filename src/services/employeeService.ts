// ============================================
// Employee Firestore Service — Centralized CRUD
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
    serverTimestamp,
    onSnapshot,
    type DocumentData,
    type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Employee } from '@app-types/index';

const EMPLOYEES_COLLECTION = 'employees';

// Helper to convert Firestore document to Employee interface
export function mapDocToEmployee(snapshot: QueryDocumentSnapshot<DocumentData> | DocumentData, id: string): Employee {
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
        employeeId: data.employeeId || `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
        name: data.name || 'Specialist Member',
        email: data.email || '',
        department: data.department || 'Research & Development',
        designation: data.designation || 'Research Specialist',
        role: data.role || 'researcher',
        status: data.status || 'active',
        assignedProjects: Array.isArray(data.assignedProjects) ? data.assignedProjects : [],
        avatar: data.avatar || '',
        joinedDate: data.joinedDate || createdAt.split('T')[0],
        phone: data.phone || '+1 (555) 000-1234',
    };
}

export const employeeService = {
    /**
     * Create a new employee document in Firestore
     */
    createEmployee: async (payload: Partial<Employee>): Promise<Employee> => {
        const empRef = collection(db, EMPLOYEES_COLLECTION);
        const newDocRef = doc(empRef);
        const docId = newDocRef.id;

        const generatedEmpId = payload.employeeId || `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
        const nowIso = new Date().toISOString();

        const employeeData = {
            id: docId,
            employeeId: generatedEmpId,
            name: payload.name || 'Specialist Member',
            email: payload.email || '',
            department: payload.department || 'Research & Development',
            designation: payload.designation || 'Research Specialist',
            role: payload.role || 'researcher',
            status: payload.status || 'active',
            assignedProjects: payload.assignedProjects || [],
            avatar: payload.avatar || '',
            joinedDate: payload.joinedDate || nowIso.split('T')[0],
            phone: payload.phone || '+1 (555) 000-1234',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        };

        await setDoc(newDocRef, employeeData);

        return mapDocToEmployee(employeeData, docId);
    },

    /**
     * Get all employees from Firestore
     */
    getEmployees: async (): Promise<Employee[]> => {
        const empRef = collection(db, EMPLOYEES_COLLECTION);
        const q = query(empRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);

        return querySnapshot.docs.map((d) => mapDocToEmployee(d, d.id));
    },

    /**
     * Get employee by ID
     */
    getEmployeeById: async (id: string): Promise<Employee | null> => {
        const docRef = doc(db, EMPLOYEES_COLLECTION, id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
            return null;
        }

        return mapDocToEmployee(docSnap, docSnap.id);
    },

    /**
     * Update an employee in Firestore
     */
    updateEmployee: async (id: string, updates: Partial<Employee>): Promise<void> => {
        const docRef = doc(db, EMPLOYEES_COLLECTION, id);

        const sanitizedUpdates: Record<string, unknown> = {
            ...updates,
            updatedAt: serverTimestamp(),
        };

        await updateDoc(docRef, sanitizedUpdates as { [x: string]: any });
    },

    /**
     * Delete an employee from Firestore
     */
    deleteEmployee: async (id: string): Promise<void> => {
        const docRef = doc(db, EMPLOYEES_COLLECTION, id);
        await deleteDoc(docRef);
    },

    /**
     * Real-time subscription to employees collection
     */
    subscribeEmployees: (
        onEmployees: (employees: Employee[]) => void,
        onError?: (error: Error) => void
    ): (() => void) => {
        const empRef = collection(db, EMPLOYEES_COLLECTION);
        const q = query(empRef, orderBy('createdAt', 'desc'));

        return onSnapshot(
            q,
            (snapshot) => {
                const employees = snapshot.docs.map((d) => mapDocToEmployee(d, d.id));
                onEmployees(employees);
            },
            (err) => {
                console.error('Employees subscription error:', err);
                if (onError) onError(err);
            }
        );
    },
};
