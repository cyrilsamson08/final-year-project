// ============================================
// Form Validation Schemas (Zod)
// ============================================
import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
    .object({
        name: z.string().min(2, 'Name must be at least 2 characters'),
        email: z.string().email('Please enter a valid email address'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        confirmPassword: z.string(),
        role: z.enum(['researcher', 'admin'], { required_error: 'Please select a role' }),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    });

export const createProjectSchema = z.object({
    title: z.string().min(3, 'Project title must be at least 3 characters').max(100),
    description: z.string().max(500).optional(),
    domain: z.enum(['engineering', 'textile'], { required_error: 'Please select a domain' }),
    client: z.string().min(2, 'Client name is required'),
    engineer: z.string().min(2, 'Engineer name is required'),
    department: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high', 'critical']),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;
