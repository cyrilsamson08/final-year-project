// ============================================
// Root Application Component
// ============================================
import { Suspense } from 'react';
import { RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, Spin } from 'antd';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@contexts/AuthContext';
import { themeConfig } from '@config/app.config';
import { router } from '@router/index';

import { ThemeProvider } from '@contexts/ThemeContext';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            staleTime: 5 * 60 * 1000,
            refetchOnWindowFocus: false,
        },
    },
});

function AppLoading() {
    return (
        <div className="min-h-screen flex items-center justify-center">
            <Spin size="large" tip="Loading..." />
        </div>
    );
}

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <AuthProvider>
                    <Suspense fallback={<AppLoading />}>
                        <RouterProvider router={router} />
                    </Suspense>
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 4000,
                            style: {
                                borderRadius: '8px',
                                background: '#333',
                                color: '#fff',
                                fontSize: '14px',
                            },
                        }}
                    />
                </AuthProvider>
            </ThemeProvider>
        </QueryClientProvider>
    );
}
