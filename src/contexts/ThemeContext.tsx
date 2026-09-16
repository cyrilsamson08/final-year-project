// ============================================
// Theme Context — Dark / Light Mode
// ============================================
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { theme as antdTheme, ConfigProvider } from 'antd';

type ThemeMode = 'light' | 'dark';

interface ThemeContextType {
    mode: ThemeMode;
    toggleTheme: () => void;
    isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const darkTokens = {
    colorPrimary: '#06B6D4', // Aurora cyan
    colorInfo: '#2563EB',
    colorBgBase: '#08111F', // Aurora Navy Base
    colorBgContainer: 'rgba(255,255,255,0.02)', // Glassmorphism container
    colorBgElevated: '#0A1323',
    colorBgLayout: '#040810',
    colorBorder: 'rgba(255,255,255,0.06)',
    colorBorderSecondary: 'rgba(255,255,255,0.03)',
    colorText: '#F8FAFC',
    colorTextSecondary: '#64748B',
    colorTextTertiary: '#475569',
    borderRadius: 8,
    wireframe: false,
    fontFamily: "'Inter', sans-serif",
};

const lightTokens = {
    colorPrimary: '#2563EB', // Professional Blue
    colorInfo: '#06B6D4',
    colorBgBase: '#FFFFFF',
    colorBgContainer: '#F8FAFC',
    colorBgElevated: '#FFFFFF',
    colorBgLayout: '#F1F5F9',
    colorBorder: '#E2E8F0',
    colorBorderSecondary: '#F1F5F9',
    colorText: '#0F172A',
    colorTextSecondary: '#64748B',
    colorTextTertiary: '#94A3B8',
    borderRadius: 8,
    wireframe: false,
    fontFamily: "'Inter', sans-serif",
};

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [mode, setMode] = useState<ThemeMode>(() => {
        const saved = localStorage.getItem('theme-mode');
        return (saved as ThemeMode) || 'light';
    });

    const isDark = mode === 'dark';

    useEffect(() => {
        localStorage.setItem('theme-mode', mode);
        document.documentElement.classList.toggle('dark', isDark);
        document.body.style.background = isDark ? '#000000' : '#f1f5f9';
        document.body.style.color = isDark ? '#f4f4f5' : '#0f172a';
    }, [mode, isDark]);

    const toggleTheme = () => setMode((prev) => (prev === 'light' ? 'dark' : 'light'));

    return (
        <ThemeContext.Provider value={{ mode, toggleTheme, isDark }}>
            <ConfigProvider
                theme={{
                    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
                    token: isDark ? darkTokens : lightTokens,
                }}
            >
                {children}
            </ConfigProvider>
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
}
