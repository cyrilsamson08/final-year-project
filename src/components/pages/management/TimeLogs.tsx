// ============================================
// Time Logs & Live Stopwatch Tracker — Connected to Firestore
// ============================================
import { useState, useEffect, useMemo } from 'react';
import {
    Card,
    Table,
    Typography,
    Button,
    Select,
    Input,
    Breadcrumb,
    message,
    Modal,
    Popconfirm,
} from 'antd';
import {
    PlayCircleOutlined,
    StopOutlined,
    HomeOutlined,
    SyncOutlined,
    DeleteOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useTheme } from '@contexts/ThemeContext';
import { useManagementStore } from '@store/managementStore';
import { useProjectStore } from '@store/projectStore';
import { useAuthStore } from '@store/authStore';
import ErrorBoundary from '@components/common/ErrorBoundary';
import StatCard from '@components/common/StatCard';
import type { ColumnsType } from 'antd/es/table';
import type { TimeLog } from '@app-types/index';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function TimeLogs() {
    const { isDark } = useTheme();
    const { user } = useAuthStore();
    const {
        timeLogs,
        isLoadingTimeLogs,
        activeTimer,
        startTimer,
        stopTimer,
        tickTimer,
        deleteTimeLog,
        fetchTimeLogs,
        employees,
    } = useManagementStore();
    const { projects } = useProjectStore();

    const [selectedProjectId, setSelectedProjectId] = useState<string>('');
    const [selectedEmployee, setSelectedEmployee] = useState<string>('');
    const [stopNote, setStopNote] = useState('');
    const [isStopModalOpen, setIsStopModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // Synchronize default selected project & employee when lists load
    useEffect(() => {
        if (!selectedProjectId && projects.length > 0) {
            setSelectedProjectId(projects[0].id);
        }
    }, [projects, selectedProjectId]);

    useEffect(() => {
        if (!selectedEmployee && employees.length > 0) {
            setSelectedEmployee(employees[0].name);
        }
    }, [employees, selectedEmployee]);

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
        const empName = selectedEmployee || (user?.name ?? 'Specialist');
        startTimer(targetProj.id, targetProj.title, empName);
        message.success(`Timer started for ${targetProj.title}`);
    };

    const handleConfirmStop = async () => {
        try {
            setIsSaving(true);
            await stopTimer(stopNote, user?.uid);
            message.success('Time tracking session logged to Firestore!');
            setIsStopModalOpen(false);
            setStopNote('');
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to save session';
            message.error(msg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        try {
            await deleteTimeLog(id);
            message.success('Time log deleted from Firestore');
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to delete time log';
            message.error(msg);
        }
    };

    const totalMinutes = useMemo(() => {
        return timeLogs.reduce((sum, t) => sum + (Number(t.durationMinutes) || 0), 0);
    }, [timeLogs]);

    const columns: ColumnsType<TimeLog> = [
        {
            title: 'DATE',
            dataIndex: 'date',
            key: 'date',
            render: (d) => <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{d}</span>,
        },
        {
            title: 'SPECIALIST',
            dataIndex: 'employeeName',
            key: 'employeeName',
            render: (name) => <span className="font-semibold text-slate-900 dark:text-slate-100">{name}</span>,
        },
        {
            title: 'PROJECT',
            dataIndex: 'projectTitle',
            key: 'projectTitle',
            render: (title, record) => (
                <Link to={`/app/projects/${record.projectId}`} className="text-blue-600 dark:text-blue-400 hover:underline font-medium text-xs">
                    {title}
                </Link>
            ),
        },
        {
            title: 'TIME WINDOW',
            key: 'window',
            render: (_, record) => (
                <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                    {record.startTime} {record.endTime ? `→ ${record.endTime}` : ''}
                </div>
            ),
        },
        {
            title: 'DURATION',
            dataIndex: 'durationMinutes',
            key: 'durationMinutes',
            render: (mins) => (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                    {mins} MINS
                </span>
            ),
        },
        {
            title: 'NOTES & PROCEDURES',
            dataIndex: 'note',
            key: 'note',
            render: (note) => <span className="text-xs text-slate-500 dark:text-slate-400">{note || 'Standard scan execution'}</span>,
        },
        {
            title: 'STATUS',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {String(status || 'COMPLETED').toUpperCase()}
                </span>
            ),
        },
        {
            title: 'ACTIONS',
            key: 'actions',
            align: 'right',
            render: (_, record) => (
                <Popconfirm
                    title="Delete Time Log"
                    description="Are you sure you want to delete this log entry from Firestore?"
                    onConfirm={() => handleDelete(record.id)}
                    okText="Yes"
                    cancelText="No"
                >
                    <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                </Popconfirm>
            ),
        },
    ];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto pb-12 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                    <div>
                        <Breadcrumb
                            items={[
                                { title: <Link to="/app" className="text-slate-500 hover:text-slate-800 dark:text-slate-400"><HomeOutlined className="mr-1" /> Home</Link> },
                                { title: <span className="text-slate-500 dark:text-slate-400">Workforce</span> },
                                { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Time Tracking</span> },
                            ]}
                            className="mb-2"
                        />
                        <div className="flex items-center gap-3">
                            <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
                                Live Session Time Tracker
                            </Title>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-mono font-medium bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                                REALTIME STOPWATCH
                            </span>
                        </div>
                        <Text type="secondary" className="text-sm mt-1 block">
                            Real-time session recording for R&D inspections, algorithm runs, and specimen calibrations.
                        </Text>
                    </div>

                    <Button
                        icon={<SyncOutlined spin={isLoadingTimeLogs} />}
                        size="middle"
                        onClick={() => fetchTimeLogs()}
                        className="font-medium text-xs rounded"
                    >
                        Sync Cloud
                    </Button>
                </div>

                {/* Live Stopwatch Card */}
                <Card
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#090d16' : '#f8fafc',
                    }}
                    styles={{
                        body: { padding: '24px' }
                    }}
                >
                    <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                        {/* Timer Display */}
                        <div className="flex flex-col items-center lg:items-start">
                            <div className="flex items-center gap-2 mb-2 font-mono">
                                <span className={`w-2 h-2 rounded-full ${activeTimer?.isRunning ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                                <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                    {activeTimer?.isRunning ? 'Live Tracking Active' : 'Stopwatch Standby'}
                                </span>
                            </div>
                            <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-slate-900 dark:text-slate-100">
                                {formatSeconds(activeTimer?.elapsedSeconds || 0)}
                            </div>
                            {activeTimer?.isRunning && (
                                <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-2">
                                    Project: <span className="text-blue-600 dark:text-blue-400 font-semibold">{activeTimer.projectTitle}</span> | Specialist: {activeTimer.employeeName}
                                </div>
                            )}
                        </div>

                        {/* Controls */}
                        <div className="w-full lg:w-auto flex flex-col sm:flex-row items-center gap-3">
                            {!activeTimer?.isRunning ? (
                                <>
                                    <Select
                                        value={selectedProjectId || undefined}
                                        onChange={setSelectedProjectId}
                                        className="w-full sm:w-64"
                                        placeholder="Select Project"
                                        options={projects.map((p) => ({ value: p.id, label: p.title }))}
                                    />
                                    <Select
                                        value={selectedEmployee || undefined}
                                        onChange={setSelectedEmployee}
                                        className="w-full sm:w-48"
                                        placeholder="Select Specialist"
                                        options={employees.map((e) => ({ value: e.name, label: e.name }))}
                                    />
                                    <Button
                                        type="primary"
                                        icon={<PlayCircleOutlined />}
                                        onClick={handleStartTimer}
                                        className="font-medium text-xs rounded"
                                    >
                                        Start Session
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    type="primary"
                                    danger
                                    icon={<StopOutlined />}
                                    onClick={() => setIsStopModalOpen(true)}
                                    className="font-medium text-xs rounded"
                                >
                                    Stop & Log Session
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
                        change="All Synchronized"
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
                    bordered
                    className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                    style={{
                        background: isDark ? '#0f172a' : '#ffffff',
                    }}
                    styles={{
                        body: { padding: '16px' }
                    }}
                    title={<span className="font-semibold text-sm text-slate-900 dark:text-slate-100">Session Time Log History</span>}
                >
                    <Table
                        columns={columns}
                        dataSource={timeLogs}
                        rowKey="id"
                        loading={isLoadingTimeLogs}
                        pagination={{ pageSize: 8 }}
                        className="overflow-x-auto"
                    />
                </Card>

                {/* Stop Session Modal */}
                <Modal
                    title="Finish Tracking Session"
                    open={isStopModalOpen}
                    onOk={handleConfirmStop}
                    confirmLoading={isSaving}
                    onCancel={() => setIsStopModalOpen(false)}
                    okText="Save to Firestore"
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
