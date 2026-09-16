// ============================================
// App Configuration
// ============================================

export const appConfig = {
    name: import.meta.env.VITE_APP_NAME || 'AI R&D Platform',
    version: import.meta.env.VITE_APP_VERSION || '1.0.0',
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
} as const;

export const themeConfig = {
    token: {
        colorPrimary: '#1677ff',
        colorSuccess: '#52c41a',
        colorWarning: '#faad14',
        colorError: '#ff4d4f',
        colorInfo: '#1677ff',
        borderRadius: 8,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        fontSize: 14,
        wireframe: false,
    },
} as const;
