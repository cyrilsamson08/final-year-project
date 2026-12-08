// ============================================
// Charts Component for Dashboard — Industrial R&D Analytics
// ============================================
import { Card, Typography } from 'antd';
import { useTheme } from '@contexts/ThemeContext';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { mockMonthlyProgress, mockAnalysisStats } from '@utils/mockData';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const { Title: AntTitle, Text } = Typography;

export default function DashboardCharts() {
    const { isDark } = useTheme();

    // Common chart options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: {
                    color: isDark ? '#cbd5e1' : '#475569',
                    font: { size: 11, family: "'Inter', sans-serif" },
                    boxWidth: 12,
                    boxHeight: 12,
                },
            },
            tooltip: {
                backgroundColor: isDark ? '#121c2e' : '#ffffff',
                titleColor: isDark ? '#f8fafc' : '#0f172a',
                bodyColor: isDark ? '#cbd5e1' : '#334155',
                borderColor: isDark ? 'rgba(255,255,255,0.12)' : '#e2e8f0',
                borderWidth: 1,
                padding: 10,
                bodyFont: { size: 11 },
                titleFont: { size: 12, weight: 'bold' as const },
            },
        },
        scales: {
            x: {
                grid: { color: isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9' },
                ticks: { color: isDark ? '#94a3b8' : '#64748b', font: { size: 11 } },
            },
            y: {
                grid: { color: isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9' },
                ticks: { color: isDark ? '#94a3b8' : '#64748b', font: { size: 11 } },
            },
        },
    };

    // Line Chart Data (Monthly Progress)
    const lineChartData = {
        labels: mockMonthlyProgress.map((d) => d.month),
        datasets: [
            {
                label: 'Engineering R&D',
                data: mockMonthlyProgress.map((d) => d.engineering),
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.08)',
                borderWidth: 2,
                tension: 0.3,
                fill: true,
            },
            {
                label: 'Textile R&D',
                data: mockMonthlyProgress.map((d) => d.textile),
                borderColor: '#7c3aed',
                backgroundColor: 'rgba(124, 58, 237, 0.08)',
                borderWidth: 2,
                tension: 0.3,
                fill: true,
            },
        ],
    };

    // Bar Chart Data (Analysis Stats)
    const barChartData = {
        labels: mockAnalysisStats.map((d) => d.name),
        datasets: [
            {
                label: 'Total Completed',
                data: mockAnalysisStats.map((d) => d.completed),
                backgroundColor: '#2563eb',
                borderRadius: 4,
            },
            {
                label: 'Avg. Accuracy (%)',
                data: mockAnalysisStats.map((d) => d.accuracy),
                backgroundColor: '#10b981',
                borderRadius: 4,
            },
        ],
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mt-4">
            <Card
                bordered={false}
                style={{
                    borderRadius: 8,
                    background: isDark ? '#0F1726' : '#ffffff',
                    border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                    boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                }}
                styles={{ body: { padding: '18px 20px' } }}
            >
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <AntTitle level={5} style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
                            R&D Inspection Throughput Timeline
                        </AntTitle>
                        <Text type="secondary" className="text-xs">
                            Monthly completed analyses across engineering & textile domains
                        </Text>
                    </div>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                        TREND
                    </span>
                </div>
                <div style={{ height: 260 }}>
                    <Line data={lineChartData} options={commonOptions} />
                </div>
            </Card>

            <Card
                bordered={false}
                style={{
                    borderRadius: 8,
                    background: isDark ? '#0F1726' : '#ffffff',
                    border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                    boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                }}
                styles={{ body: { padding: '18px 20px' } }}
            >
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <AntTitle level={5} style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>
                            AI Diagnostics Accuracy & Module Benchmarks
                        </AntTitle>
                        <Text type="secondary" className="text-xs">
                            Classification and defect localization metrics
                        </Text>
                    </div>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
                        PERFORMANCE
                    </span>
                </div>
                <div style={{ height: 260 }}>
                    <Bar data={barChartData} options={commonOptions} />
                </div>
            </Card>
        </div>
    );
}

