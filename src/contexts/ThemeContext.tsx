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
    colorPrimary: '#2563EB', // Industrial Blue
    colorInfo: '#0284C7',
    colorSuccess: '#10B981',
    colorWarning: '#F59E0B',
    colorError: '#EF4444',
    colorBgBase: '#070B14', // Application background
    colorBgContainer: '#0F1726', // Cards / containers
    colorBgElevated: '#121C2E', // Modals, dropdowns, elevated panels
    colorBgLayout: '#070B14', // App layout background
    colorBorder: 'rgba(255, 255, 255, 0.08)', // Subtle blue-gray border
    colorBorderSecondary: 'rgba(255, 255, 255, 0.04)',
    colorText: '#F1F5F9', // Primary text
    colorTextSecondary: '#94A3B8', // Secondary text
    colorTextTertiary: '#64748B', // Muted text
    colorTextQuaternary: '#475569',
    borderRadius: 8,
    wireframe: false,
    fontFamily: "'Inter', sans-serif",
};

const lightTokens = {
    colorPrimary: '#2563EB', // Professional Blue
    colorInfo: '#0284C7',
    colorSuccess: '#10B981',
    colorWarning: '#F59E0B',
    colorError: '#EF4444',
    colorBgBase: '#FFFFFF',
    colorBgContainer: '#FFFFFF',
    colorBgElevated: '#FFFFFF',
    colorBgLayout: '#F8FAFC',
    colorBorder: '#E2E8F0',
    colorBorderSecondary: '#F1F5F9',
    colorText: '#0F172A',
    colorTextSecondary: '#475569',
    colorTextTertiary: '#94A3B8',
    colorTextQuaternary: '#CBD5E1',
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
        document.body.style.background = isDark ? '#070B14' : '#F8FAFC';
        document.body.style.color = isDark ? '#F1F5F9' : '#0F172A';
    }, [mode, isDark]);

    const toggleTheme = () => setMode((prev) => (prev === 'light' ? 'dark' : 'light'));

    return (
        <ThemeContext.Provider value={{ mode, toggleTheme, isDark }}>
            <ConfigProvider
                theme={{
                    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
                    token: isDark ? darkTokens : lightTokens,
                    components: {
                        Card: {
                            colorBgContainer: isDark ? '#0F1726' : '#FFFFFF',
                            colorBorderSecondary: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                        },
                        Modal: {
                            contentBg: isDark ? '#121C2E' : '#FFFFFF',
                            headerBg: isDark ? '#121C2E' : '#FFFFFF',
                            footerBg: isDark ? '#121C2E' : '#FFFFFF',
                        },
                        Table: {
                            colorBgContainer: isDark ? '#0F1726' : '#FFFFFF',
                            headerBg: isDark ? '#0B1120' : '#F8FAFC',
                            headerColor: isDark ? '#94A3B8' : '#475569',
                            rowHoverBg: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F1F5F9',
                            borderColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
                        },
                        Input: {
                            colorBgContainer: isDark ? '#0B1120' : '#FFFFFF',
                            colorBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : '#CBD5E1',
                            activeBorderColor: '#38BDF8',
                            hoverBorderColor: '#60A5FA',
                        },
                        Select: {
                            colorBgContainer: isDark ? '#0B1120' : '#FFFFFF',
                            colorBgElevated: isDark ? '#121C2E' : '#FFFFFF',
                            colorBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : '#CBD5E1',
                            optionSelectedBg: isDark ? 'rgba(37, 99, 235, 0.2)' : '#EFF6FF',
                        },
                        DatePicker: {
                            colorBgContainer: isDark ? '#0B1120' : '#FFFFFF',
                            colorBgElevated: isDark ? '#121C2E' : '#FFFFFF',
                        },
                        Dropdown: {
                            colorBgElevated: isDark ? '#121C2E' : '#FFFFFF',
                        },
                        Popover: {
                            colorBgElevated: isDark ? '#121C2E' : '#FFFFFF',
                        },
                        Tooltip: {
                            colorBgSpotlight: isDark ? '#1E293B' : '#0F172A',
                        },
                        Descriptions: {
                            colorBgContainer: isDark ? '#0F1726' : '#FFFFFF',
                            labelBg: isDark ? '#0B1120' : '#F8FAFC',
                        },
                        Tabs: {
                            itemColor: isDark ? '#94A3B8' : '#64748B',
                            itemSelectedColor: isDark ? '#38BDF8' : '#2563EB',
                            itemHoverColor: isDark ? '#F1F5F9' : '#1D4ED8',
                        },
                    },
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
