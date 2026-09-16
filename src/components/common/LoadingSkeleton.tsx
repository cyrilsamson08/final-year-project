// ============================================
// Loading Skeleton Component
// ============================================
import { Skeleton, Card } from 'antd';
import { useTheme } from '@contexts/ThemeContext';

interface Props { rows?: number; type?: 'card' | 'table' | 'chart' | 'list'; count?: number; }

function SkeletonCard() {
    const { isDark } = useTheme();
    return (
        <Card bordered={false} style={{ borderRadius: 20, background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}` }}>
            <Skeleton active paragraph={{ rows: 1 }} title={{ width: '60%' }} />
        </Card>
    );
}

function SkeletonChart() {
    const { isDark } = useTheme();
    return (
        <Card bordered={false} style={{ borderRadius: 20, minHeight: 300, background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}` }}>
            <Skeleton active paragraph={{ rows: 6 }} title={{ width: '40%' }} />
        </Card>
    );
}

function SkeletonTable() {
    const { isDark } = useTheme();
    return (
        <Card bordered={false} style={{ borderRadius: 20, background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff', border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}` }}>
            <Skeleton active paragraph={{ rows: 8 }} title={{ width: '30%' }} />
        </Card>
    );
}

export default function LoadingSkeleton({ type = 'card', count = 4 }: Props) {
    switch (type) {
        case 'card':
            return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
                </div>
            );
        case 'chart':
            return <SkeletonChart />;
        case 'table':
            return <SkeletonTable />;
        case 'list':
            return <Skeleton active paragraph={{ rows: count }} />;
        default:
            return <Skeleton active />;
    }
}
