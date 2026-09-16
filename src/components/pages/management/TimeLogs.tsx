// ============================================
// Time Logs & Live Stopwatch Tracker
// ============================================
import { useState, useEffect, useMemo } from 'react';
import {
    Card,
    Table,
    Typography,
    Tag,
    Button,
    Select,
    Space,
    Input,
    Breadcrumb,
    Row,
    Col,
    Divider,
    message,
    Modal,
} from 'antd';
import {
    PlayCircleOutlined,
    PauseCircleOutlined,
    StopOutlined,
    HomeOutlined,
    ClockCircleOutlined,
    ThunderboltOutlined,
    FolderOpenOutlined,
    CheckCircleOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useManagementStore } from '@store/managementStore';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import StatCard from '@components/common/StatCard';
import type { ColumnsType } from 'antd/es/table';
import type { TimeLog } from '@app-types/index';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function TimeLogs() {
    const { isDark } = useTheme();
    const { timeLogs, activeTimer, startTimer, stopTimer, tickTimer, employees } = useManagementStore();
    const { projects } = useProjectStore();

    const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
    const [selectedEmployee, setSelectedEmployee] = useState<string>(employees[0]?.name || 'Dr. Rajesh Kumar');
    const [stopNote, setStopNote] = useState('');
    const [isStopModalOpen, setIsStopModalOpen] = useState(false);

    // Stopwatch ticker interval
    useEffect(() => {
        let interval: NodeJS.Timeout | null = null;
        if (activeTimer && activeTimer.isRunning) {
            interval = setInterval(() => {
                tickTimer();
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [activeTimer, tickTimer]);

    const formatSeconds = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    };

    const handleStartTimer = () => {
        const targetProj = projects.find((p) => p.id === selectedProjectId);
        if (!targetProj) {
            message.error('Please select a valid project');
            return;
        }
        startTimer(targetProj.id, targetProj.title, selectedEmployee);
        message.success(`Timer started for ${targetProj.title}`);
    };

    const handleConfirmStop = () => {
        stopTimer(stopNote);
        message.success('Time tracking session logged successfully!');
        setIsStopModalOpen(false);
        setStopNote('');
    };

    const totalMinutes = useMemo(() => {
        return timeLogs.reduce((sum, t) => sum + (t.durationMinutes || 0), 0);
    }, [timeLogs]);

    const columns: ColumnsType<TimeLog> = [
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            render: (d) => <span className="font-mono text-xs">{d}</span>,
        },
        {
            title: 'Employee',
            dataIndex: 'employeeName',
            key: 'employeeName',
            render: (name) => <Text strong>{name}</Text>,
        },
        {
            title: 'Associated Project',
            dataIndex: 'projectTitle',
            key: 'projectTitle',
            render: (title, record) => (
                <Link to={`/app/projects/${record.projectId}`} className="text-blue-500 hover:underline">
                    {title}
                </Link>
            ),
        },
        {
            title: 'Time Window',
            key: 'window',
            render: (_, record) => (
                <div className="text-xs">
                    {record.startTime} {record.endTime ? `→ ${record.endTime}` : ''}
                </div>
            ),
        },
        {
            title: 'Duration',
            dataIndex: 'durationMinutes',
            key: 'durationMinutes',
            render: (mins) => <Tag color="blue" className="font-semibold">{mins} mins</Tag>,
        },
        {
            title: 'Notes & Tasks',
            dataIndex: 'note',
            key: 'note',
            render: (note) => <span className="text-xs text-gray-400">{note || 'Standard scan execution'}</span>,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => <Tag color="success" className="capitalize">{status}</Tag>,
        },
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
                                { title: 'Management' },
                                { title: 'Time Logs' },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                                Live Time Tracker & Session Logs
                            </Title>
                            <Tag color="cyan" className="font-semibold px-2.5 py-0.5">
                                Realtime Client Timer
                            </Tag>
                        </div>
                        <Text type="secondary" className="text-sm">
                            Live stopwatch session tracking for R&D inspections, algorithm runs, and specimen calibrations.
                        </Text>
                    </div>
                </div>

                {/* Live Stopwatch Card */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark
                            ? 'linear-gradient(135deg, #111827 0%, #1e1b4b 100%)'
                            : 'linear-gradient(135deg, #eff6ff 0%, #e0e7ff 100%)',
                        borderColor: isDark ? '#3730a3' : '#bfdbfe',
                        borderRadius: 20,
                    }}
                >
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-8 p-4">
                        {/* Timer Display */}
                        <div className="flex flex-col items-center lg:items-start">
                            <div className="flex items-center gap-2 mb-2">
                                <ClockCircleOutlined className="text-blue-500 animate-spin" />
                                <Text strong className="text-xs uppercase tracking-widest text-blue-500">
                                    {activeTimer?.isRunning ? 'Live Tracking Active' : 'Stopwatch Idle'}
                                </Text>
                            </div>
                            <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-gray-900 dark:text-white">
                                {formatSeconds(activeTimer?.elapsedSeconds || 0)}
                            </div>
                            {activeTimer?.isRunning && (
                                <Text className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                    Tracking: <strong>{activeTimer.projectTitle}</strong> ({activeTimer.employeeName})
                                </Text>
                            )}
                        </div>

                        {/* Controls */}
                        <div className="w-full lg:w-auto flex flex-col sm:flex-row items-center gap-4">
                            {!activeTimer?.isRunning ? (
                                <>
                                    <Select
                                        value={selectedProjectId}
                                        onChange={setSelectedProjectId}
                                        className="w-full sm:w-64"
                                        placeholder="Select Project"
                                        options={projects.map((p) => ({ value: p.id, label: p.title }))}
                                    />
                                    <Select
                                        value={selectedEmployee}
                                        onChange={setSelectedEmployee}
                                        className="w-full sm:w-48"
                                        placeholder="Select Specialist"
                                        options={employees.map((e) => ({ value: e.name, label: e.name }))}
                                    />
                                    <Button
                                        type="primary"
                                        size="large"
                                        icon={<PlayCircleOutlined />}
                                        onClick={handleStartTimer}
                                        style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                                    >
                                        Start Work
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    type="primary"
                                    danger
                                    size="large"
                                    icon={<StopOutlined />}
                                    onClick={() => setIsStopModalOpen(true)}
                                >
                                    Stop Work & Log Session
                                </Button>
                            )}
                        </div>
                    </div>
                </Card>

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <StatCard
                        title="Total Tracked Time"
                        value={`${(totalMinutes / 60).toFixed(1)} hrs`}
                        color="#1677ff"
                        icon="clock"
                        change={`${totalMinutes} mins`}
                        trend="up"
                    />
                    <StatCard
                        title="Completed Tracking Sessions"
                        value={timeLogs.length}
                        color="#52c41a"
                        icon="safety"
                        change="All Verified"
                        trend="up"
                    />
                    <StatCard
                        title="Active Projects Tracked"
                        value={new Set(timeLogs.map((t) => t.projectId)).size}
                        color="#fa8c16"
                        icon="appstore"
                        change="Active"
                        trend="up"
                    />
                </div>

                {/* Table */}
                <Card
                    bordered={false}
                    className="shadow-sm"
                    style={{
                        background: isDark ? '#141414' : '#ffffff',
                        borderColor: isDark ? '#303030' : '#f0f0f0',
                        borderRadius: 20,
                    }}
                    title={<Title level={4} style={{ margin: 0 }}>Session Time Log History</Title>}
                >
                    <Table
                        columns={columns}
                        dataSource={timeLogs}
                        rowKey="id"
                        pagination={{ pageSize: 8 }}
                        className="overflow-x-auto"
                    />
                </Card>

                {/* Stop Session Modal */}
                <Modal
                    title="Finish Tracking Session"
                    open={isStopModalOpen}
                    onOk={handleConfirmStop}
                    onCancel={() => setIsStopModalOpen(false)}
                    okText="Save to Time Logs"
                >
                    <div className="space-y-4 my-2">
                        <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800">
                            <div>Project: <strong>{activeTimer?.projectTitle}</strong></div>
                            <div>Duration: <strong>{Math.max(1, Math.round((activeTimer?.elapsedSeconds || 0) / 60))} minutes</strong></div>
                            <div>Specialist: <strong>{activeTimer?.employeeName}</strong></div>
                        </div>
                        <div>
                            <Text type="secondary" className="text-xs mb-1 block">Session Summary / Work Notes</Text>
                            <TextArea
                                rows={3}
                                value={stopNote}
                                onChange={(e) => setStopNote(e.target.value)}
                                placeholder="Describe what was accomplished during this session..."
                            />
                        </div>
                    </div>
                </Modal>
            </div>
        </ErrorBoundary>
    );
}
