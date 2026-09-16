// ============================================
// Application Constants
// ============================================

export const APP_NAME = 'IVD-APS: Intelligent Vision Diagnostics and Automated Parametric Simulation System for AI-Assisted Manufacturing Inspection';
export const APP_SHORT_NAME = 'IVD-APS';
export const APP_TAGLINE = 'AI-Assisted Manufacturing Inspection & Automated Parametric Simulation';
export const APP_VERSION = '1.0.0 (Demo/Mock Edition)';

export const DOMAINS = {
    ENGINEERING: 'engineering' as const,
    TEXTILE: 'textile' as const,
};

export const DOMAIN_LABELS: Record<string, string> = {
    engineering: 'Engineering R&D',
    textile: 'Textile R&D',
};

export const DOMAIN_COLORS: Record<string, { primary: string; bg: string; gradient: string }> = {
    engineering: {
        primary: '#1677ff',
        bg: '#e6f4ff',
        gradient: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
    },
    textile: {
        primary: '#722ed1',
        bg: '#f9f0ff',
        gradient: 'linear-gradient(135deg, #722ed1 0%, #531dab 100%)',
    },
};

export const PIPELINE_STEPS = [
    { key: 'upload', label: 'Upload Component', icon: 'CloudUploadOutlined' },
    { key: 'analysis', label: 'AI Classification', icon: 'RobotOutlined' },
    { key: 'faults', label: 'Defect Detection', icon: 'ScanOutlined' },
    { key: 'interpretation', label: 'Gemini Interpretation', icon: 'ExperimentOutlined' },
    { key: 'orchestrator', label: 'Domain Orchestrator', icon: 'PartitionOutlined' },
    { key: 'cad', label: 'CAD Reconstruction', icon: 'BoxPlotOutlined' },
    { key: 'simulation', label: 'FEA Simulation', icon: 'RadarChartOutlined' },
    { key: 'recommendations', label: 'Recommendations', icon: 'BulbOutlined' },
    { key: 'report', label: 'Report & Certificate', icon: 'FileDoneOutlined' },
] as const;

export const SEVERITY_COLORS: Record<string, string> = {
    low: '#52c41a',
    medium: '#faad14',
    high: '#fa8c16',
    critical: '#ff4d4f',
};

export const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low', color: '#52c41a' },
    { value: 'medium', label: 'Medium', color: '#faad14' },
    { value: 'high', label: 'High', color: '#fa8c16' },
    { value: 'critical', label: 'Critical', color: '#ff4d4f' },
] as const;

export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        REFRESH: '/auth/refresh',
    },
    PROJECTS: '/projects',
    PROJECT: (id: string) => `/projects/${id}`,
    UPLOAD: (id: string) => `/projects/${id}/upload`,
    ANALYSIS: (id: string) => `/projects/${id}/analyze`,
    FAULTS: (id: string) => `/projects/${id}/detect-faults`,
    RECOMMENDATIONS: (id: string) => `/projects/${id}/recommendations`,
    CAD: (id: string) => `/projects/${id}/generate-cad`,
    SIMULATION: (id: string) => `/projects/${id}/simulate`,
    CERTIFICATE: (id: string) => `/projects/${id}/certificate`,
    REPORT: (id: string) => `/projects/${id}/report`,
} as const;

