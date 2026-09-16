// ============================================
// Analytics & Quality Inspection Intelligence
// ============================================
import { useMemo } from 'react';
import { Card, Typography, Breadcrumb, Row, Col, Tag, Progress, Divider } from 'antd';
import {
    HomeOutlined,
    DotChartOutlined,
    BarChartOutlined,
    PieChartOutlined,
    RiseOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
} from 'recharts';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import StatCard from '@components/common/StatCard';
import { mockMonthlyProgress } from '@utils/mockData';

const { Title, Text } = Typography;

const SEVERITY_DATA = [
    { name: 'Low (Cosmetic)', value: 45, color: '#52c41a' },
    { name: 'Medium (Rework)', value: 32, color: '#faad14' },
    { name: 'High (Critical Shear)', value: 14, color: '#fa8c16' },
    { name: 'Critical (Rejection)', value: 5, color: '#ff4d4f' },
];

export default function Analytics() {
    const { isDark } = useTheme();
    const { projects } = useProjectStore();

    const domainData = useMemo(() => {
        const eng = projects.filter((p) => p.domain === 'engineering').length;
        const tex = projects.filter((p) => p.domain === 'textile').length;
        return [
            { name: 'Engineering R&D', value: eng, color: '#1677ff' },
            { name: 'Textile R&D', value: tex, color: '#722ed1' },
        ];
    }, [projects]);

    const defectTypes = [
        { type: 'Micro-cracks / Pitting', count: 28, domain: 'Engineering' },
        { type: 'Warp/Weft Skew', count: 19, domain: 'Textile' },
        { type: 'Porosity & Voids', count: 14, domain: 'Engineering' },
        { type: 'Broken Filaments', count: 11, domain: 'Textile' },
        { type: 'Dye Lot Variation', count: 8, domain: 'Textile' },
        { type: 'Interlaminar Delamination', count: 6, domain: 'Engineering' },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-12 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: 'Analysis' },
                                { title: 'Analytics' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Inspection & Defect Analytics
                            </Title>
                            <Tag color="blue" className="font-semibold px-2.5 py-0.5">
                                Cross-Domain Quality Intelligence
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Aggregate trends, defect frequency distributions, and clearance pass ratios across all manufacturing R&D departments.
                        </Text>
                    </div>
                </div>

                {/* Metric Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard
                        title="Average First-Pass Yield"
                        value="94.2%"
                        color="#52c41a"
                        icon="safety"
                        change="+2.4%"
                        trend="up"
                    />
                    <StatCard
                        title="Total Defects Analyzed"
                        value="86"
                        color="#fa8c16"
                        icon="tool"
                        change="All Domains"
                        trend="up"
                    />
                    <StatCard
                        title="Mean Detection Time"
                        value="1.8s"
                        color="#13c2c2"
                        icon="thunderbolt"
                        change="High Speed"
                        trend="up"
                    />
                    <StatCard
                        title="FEA Verification Pass Rate"
                        value="91.5%"
                        color="#1677ff"
                        icon="folder"
                        change="+4.1%"
                        trend="up"
                    />
                </div>

                {/* Charts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Monthly Inspection Volume */}
                    <Card
                        bordered={false}
                        className="shadow-sm"
                        style={{
                            background: isDark ? '#141414' : '#ffffff',
                            borderColor: isDark ? '#303030' : '#f0f0f0',
                            borderRadius: 20,
                        }}
                        title={<Title level={5} style={{ margin: 0 }}>Monthly Inspection Throughput</Title>}
                    >
                        <div className="h-72 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={mockMonthlyProgress}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#88888820" />
                                    <XAxis dataKey="month" />
                                    <YAxis />
                                    <RechartsTooltip />
                                    <Legend />
                                    <Bar dataKey="engineering" name="Engineering Specimens" fill="#1677ff" radius={[4, 4, 0, 0]} />
                                    <Bar dataKey="textile" name="Textile Swatches" fill="#722ed1" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Defect Severity Distribution */}
                    <Card
                        bordered={false}
                        className="shadow-sm"
                        style={{
                            background: isDark ? '#141414' : '#ffffff',
                            borderColor: isDark ? '#303030' : '#f0f0f0',
                            borderRadius: 20,
                        }}
                        title={<Title level={5} style={{ margin: 0 }}>Defect Severity Classification</Title>}
                    >
                        <div className="h-72 w-full flex items-center justify-center">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={SEVERITY_DATA}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={90}
                                        paddingAngle={4}
                                        dataKey="value"
                                        label={({ name, percent }: { name?: string; percent?: number }) => `${name || ''} ${((percent ?? 0) * 100).toFixed(0)}%`}
                                    >
                                        {SEVERITY_DATA.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Defect Frequency Table */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                    title={<Title level={5} style={{ margin: 0 }}>Top Identified Anomalies by Frequency</Title>}
                >
                    <div className="space-y-4">
                        {defectTypes.map((df, idx) => (
                            <div key={idx} className="space-y-1">
                                <div className="flex justify-between text-xs font-medium">
                                    <span>
                                        {df.type} <Tag color={df.domain === 'Engineering' ? 'blue' : 'purple'} className="text-[10px] ml-1">{df.domain}</Tag>
                                    </span>
                                    <span>{df.count} occurrences</span>
                                </div>
                                <Progress
                                    percent={Math.round((df.count / 30) * 100)}
                                    size="small"
                                    strokeColor={df.domain === 'Engineering' ? '#1677ff' : '#722ed1'}
                                />
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </ErrorBoundary>
    );
}
