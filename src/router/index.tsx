// ============================================
// Application Router — IVD-APS Enterprise R&D Platform
// ============================================
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { lazy } from 'react';

// Lazy load pages for optimal bundle splitting
const Login = lazy(() => import('@pages/auth/Login'));
const Register = lazy(() => import('@pages/auth/Register'));
const Dashboard = lazy(() => import('@pages/dashboard/Dashboard'));
const ProjectDirectory = lazy(() => import('@pages/projects/ProjectDirectory'));
const NewProject = lazy(() => import('@pages/projects/NewProject'));
const ProjectOverview = lazy(() => import('@pages/projects/ProjectOverview'));
const EngineeringRD = lazy(() => import('@pages/engineering/EngineeringRD'));
const TextileRD = lazy(() => import('@pages/textile/TextileRD'));
const Upload = lazy(() => import('@pages/engineering/Upload'));
const AIWorkspace = lazy(() => import('@pages/analysis/AIWorkspace'));
const CADModel = lazy(() => import('@pages/cad/CADModel'));
const Simulation = lazy(() => import('@pages/simulation/Simulation'));
const CertificatePage = lazy(() => import('@pages/certificate/Certificate'));
const ReportPage = lazy(() => import('@pages/reports/Report'));
const Analytics = lazy(() => import('@pages/analytics/Analytics'));
const Employees = lazy(() => import('@pages/management/Employees'));
const WorkLogs = lazy(() => import('@pages/management/WorkLogs'));
const TimeLogs = lazy(() => import('@pages/management/TimeLogs'));
const ActivityLogs = lazy(() => import('@pages/management/ActivityLogs'));
const AdminPortal = lazy(() => import('@pages/management/AdminPortal'));
const Settings = lazy(() => import('@pages/settings/Settings'));

import AppLayout from '@components/layouts/AppLayout';
import AuthLayout from '@components/layouts/AuthLayout';
import ProtectedRoute from '@components/common/ProtectedRoute';
import GlobalErrorBoundary from '@components/common/GlobalErrorBoundary';

export const router = createBrowserRouter([
    {
        path: '/',
        element: <AuthLayout />,
        errorElement: <GlobalErrorBoundary />,
        children: [
            { index: true, element: <Navigate to="/login" replace /> },
            { path: 'login', element: <Login /> },
            { path: 'register', element: <Register /> },
        ],
    },
    {
        path: '/app',
        element: (
            <ProtectedRoute>
                <AppLayout />
            </ProtectedRoute>
        ),
        errorElement: <GlobalErrorBoundary />,
        children: [
            { index: true, element: <Dashboard /> },
            { path: 'dashboard', element: <Dashboard /> },

            // Projects Management
            { path: 'projects', element: <ProjectDirectory /> },
            { path: 'projects/new', element: <NewProject /> },
            { path: 'projects/:id', element: <ProjectOverview /> },
            { path: 'projects/:id/upload', element: <Upload /> },
            { path: 'projects/:id/analysis', element: <AIWorkspace /> },
            { path: 'projects/:id/cad', element: <CADModel /> },
            { path: 'projects/:id/simulation', element: <Simulation /> },
            { path: 'projects/:id/certificate', element: <CertificatePage /> },
            { path: 'projects/:id/report', element: <ReportPage /> },

            // Domains
            { path: 'engineering', element: <EngineeringRD /> },
            { path: 'engineering/upload', element: <Upload /> },
            { path: 'textile', element: <TextileRD /> },
            { path: 'textile/upload', element: <Upload /> },

            // Analysis & Tools
            { path: 'analysis', element: <AIWorkspace /> },
            { path: 'cad', element: <CADModel /> },
            { path: 'simulation', element: <Simulation /> },
            { path: 'reports', element: <ReportPage /> },
            { path: 'certificates', element: <CertificatePage /> },
            { path: 'analytics', element: <Analytics /> },

            // Management Roster & Time
            { path: 'employees', element: <Employees /> },
            { path: 'work-logs', element: <WorkLogs /> },
            { path: 'time-logs', element: <TimeLogs /> },
            { path: 'activity-logs', element: <ActivityLogs /> },
            {
                path: 'admin',
                element: (
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                        <AdminPortal />
                    </ProtectedRoute>
                ),
            },

            // User & Configuration
            { path: 'settings', element: <Settings /> },
        ],
    },
    {
        path: '*',
        element: <Navigate to="/app/dashboard" replace />,
    },
]);
