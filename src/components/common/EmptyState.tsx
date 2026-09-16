import { Button } from 'antd';
import { motion } from 'framer-motion';
import { FolderOpenOutlined, RocketOutlined, BuildOutlined } from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';

interface EmptyStateProps {
    title: string;
    description: string;
    actionText?: string;
    onAction?: () => void;
    icon?: 'folder' | 'rocket' | 'build';
}

export default function EmptyState({ title, description, actionText, onAction, icon = 'folder' }: EmptyStateProps) {
    const { isDark } = useTheme();

    const renderIcon = () => {
        switch (icon) {
            case 'folder': return <FolderOpenOutlined style={{ fontSize: 42, color: '#06B6D4' }} />;
            case 'rocket': return <RocketOutlined style={{ fontSize: 42, color: '#06B6D4' }} />;
            case 'build': return <BuildOutlined style={{ fontSize: 42, color: '#06B6D4' }} />;
            default: return <FolderOpenOutlined style={{ fontSize: 42, color: '#06B6D4' }} />;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="w-full flex flex-col items-center justify-center p-16 text-center border overflow-hidden relative"
            style={{
                borderRadius: 24,
                background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff',
                borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                boxShadow: isDark ? 'inset 0 1px 0 rgba(255,255,255,0.02)' : '0 10px 40px rgba(0,0,0,0.02)',
            } as React.CSSProperties}
        >
            <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full blur-[80px]" style={{ background: '#06B6D4' }} />
            </div>

            <div className="relative z-10 w-24 h-24 rounded-full flex items-center justify-center mb-6" style={{ background: isDark ? 'rgba(6,182,212,0.1)' : 'rgba(6,182,212,0.05)', border: `1px solid ${isDark ? 'rgba(6,182,212,0.2)' : 'rgba(6,182,212,0.1)'}` }}>
                {renderIcon()}
            </div>

            <h3 className="text-xl font-bold mb-3 tracking-tight" style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>
                {title}
            </h3>

            <p className="text-[15px] leading-relaxed max-w-sm mb-8" style={{ color: isDark ? '#64748B' : '#64748B' }}>
                {description}
            </p>

            {actionText && onAction && (
                <Button
                    type="primary"
                    onClick={onAction}
                    className="h-11 px-8 rounded-xl font-medium shadow-md shadow-blue-500/20 border-0"
                    style={{ background: 'linear-gradient(90deg, #2563EB, #06B6D4)' }}
                >
                    {actionText}
                </Button>
            )}
        </motion.div>
    );
}
