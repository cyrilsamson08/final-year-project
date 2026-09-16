// ============================================
// Stats Grid Component — Dynamic Project Data
// ============================================
import StatCard from '@components/common/StatCard';
import { useProjectStore } from '@store/projectStore';
import { calculateDashboardStats } from '@utils/mockData';

export default function StatsGrid() {
    const projects = useProjectStore((s) => s.projects);
    const stats = calculateDashboardStats(projects);

    const cards = [
        {
            key: 'total',
            title: 'Total Projects',
            value: stats.totalProjects,
            change: '+15%',
            trend: 'up' as const,
            color: '#1677ff',
            icon: 'folder',
        },
        {
            key: 'engineering',
            title: 'Engineering Projects',
            value: stats.engineeringCount,
            change: '+8%',
            trend: 'up' as const,
            color: '#0958d9',
            icon: 'tool',
        },
        {
            key: 'textile',
            title: 'Textile Projects',
            value: stats.textileCount,
            change: '+18%',
            trend: 'up' as const,
            color: '#722ed1',
            icon: 'experiment',
        },
        {
            key: 'analyses',
            title: 'AI Analyses',
            value: stats.aiAnalysesCount,
            change: '+24%',
            trend: 'up' as const,
            color: '#13c2c2',
            icon: 'robot',
        },
        {
            key: 'cad',
            title: 'CAD Models',
            value: stats.cadModelsCount,
            change: '+6%',
            trend: 'up' as const,
            color: '#fa8c16',
            icon: 'appstore',
        },
        {
            key: 'simulations',
            title: 'Simulations',
            value: stats.simulationsCount,
            change: '+12%',
            trend: 'up' as const,
            color: '#52c41a',
            icon: 'thunderbolt',
        },
        {
            key: 'certificates',
            title: 'Certificates',
            value: stats.certificatesCount,
            change: '+10%',
            trend: 'up' as const,
            color: '#eb2f96',
            icon: 'safety',
        },
        {
            key: 'pending',
            title: 'Pending Tasks',
            value: stats.pendingTasksCount,
            change: '-4%',
            trend: 'down' as const,
            color: '#faad14',
            icon: 'clock',
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6">
            {cards.map((card, idx) => (
                <StatCard
                    key={card.key}
                    title={card.title}
                    value={card.value}
                    change={card.change}
                    trend={card.trend}
                    color={card.color}
                    icon={card.icon}
                    delay={idx * 0.04}
                />
            ))}
        </div>
    );
}

