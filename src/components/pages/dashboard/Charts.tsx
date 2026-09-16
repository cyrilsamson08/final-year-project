// ============================================
// Charts Component for Dashboard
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

const { Title: AntTitle } = Typography;

export default function DashboardCharts() {
    const { isDark } = useTheme();

    // Common chart options
    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: { color: isDark ? '#e5e7eb' : '#374151' },
            },
            tooltip: {
                backgroundColor: isDark ? '#1f2937' : '#ffffff',
                titleColor: isDark ? '#f3f4f6' : '#111827',
                bodyColor: isDark ? '#d1d5db' : '#4b5563',
                borderColor: isDark ? '#374151' : '#e5e7eb',
                borderWidth: 1,
                padding: 12,
            },
        },
        scales: {
            x: {
                grid: { color: isDark ? '#374151' : '#f3f4f6' },
                ticks: { color: isDark ? '#9ca3af' : '#6b7280' },
            },
            y: {
                grid: { color: isDark ? '#374151' : '#f3f4f6' },
                ticks: { color: isDark ? '#9ca3af' : '#6b7280' },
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
                borderColor: '#1677ff',
                backgroundColor: 'rgba(22, 119, 255, 0.1)',
                tension: 0.4,
                fill: true,
            },
            {
                label: 'Textile R&D',
                data: mockMonthlyProgress.map((d) => d.textile),
                borderColor: '#722ed1',
                backgroundColor: 'rgba(114, 46, 209, 0.1)',
                tension: 0.4,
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
                backgroundColor: '#1677ff',
                borderRadius: 4,
            },
            {
                label: 'Avg. Accuracy (%)',
                data: mockAnalysisStats.map((d) => d.accuracy),
                backgroundColor: '#52c41a',
                borderRadius: 4,
            },
        ],
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mt-6">
            <Card
                bordered={false}
                style={{
                    borderRadius: 20,
                    background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}`,
                    boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.3)' : '0 4px 24px rgba(0,0,0,0.02)',
                }}
            >
                <AntTitle level={5} style={{ marginBottom: 24, fontWeight: 700, fontSize: 16 }}>
                    R&D Projects Timeline
                </AntTitle>
                <div style={{ height: 320 }}>
                    <Line data={lineChartData} options={commonOptions} />
                </div>
            </Card>

            <Card
                bordered={false}
                style={{
                    borderRadius: 20,
                    background: isDark ? 'rgba(24, 24, 27, 0.4)' : '#ffffff',
                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}`,
                    boxShadow: isDark ? '0 10px 40px rgba(0,0,0,0.3)' : '0 4px 24px rgba(0,0,0,0.02)',
                }}
            >
                <AntTitle level={5} style={{ marginBottom: 24, fontWeight: 700, fontSize: 16 }}>
                    AI Module Performance
                </AntTitle>
                <div style={{ height: 320 }}>
                    <Bar data={barChartData} options={commonOptions} />
                </div>
            </Card>
        </div>
    );
}
