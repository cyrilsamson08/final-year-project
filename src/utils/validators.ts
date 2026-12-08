// ============================================
// Form Validation Schemas (Zod)
// ============================================
import { z } from 'zod';

export const loginSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, 'Email is required')
        .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'),
    password: z
        .string()
        .min(1, 'Password is required')
        .min(6, 'Password must be at least 6 characters'),
});

export const forgotPasswordSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, 'Email is required')
        .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'),
});

export const registerSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(1, 'Full name is required')
            .min(2, 'Name must be at least 2 characters'),
        email: z
            .string()
            .trim()
            .min(1, 'Email is required')
            .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address'),
        password: z
            .string()
            .min(1, 'Password is required')
            .min(6, 'Password must be at least 6 characters'),
        confirmPassword: z
            .string()
            .min(1, 'Please confirm your password'),
        role: z.enum(['researcher', 'engineer', 'viewer', 'RESEARCHER', 'ENGINEER', 'VIEWER']).optional(),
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
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;
