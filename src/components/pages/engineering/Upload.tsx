import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Card, Typography, Button, Upload as AntUpload, message, Steps, Breadcrumb, Spin, Select, Empty } from 'antd';
import { InboxOutlined, HomeOutlined, RightOutlined, PlusOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { useTheme } from '@contexts/ThemeContext';
import { useProjectStore } from '@store/projectStore';
import ErrorBoundary from '@components/common/ErrorBoundary';

const { Title, Text } = Typography;
const { Dragger } = AntUpload;

export default function Upload() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isDark } = useTheme();
    const { projects, activeProject, fetchProjects, isLoading } = useProjectStore();

    const [selectedProjectId, setSelectedProjectId] = useState<string>(id || '');
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (projects.length === 0) {
            fetchProjects();
        }
    }, [projects.length, fetchProjects]);

    useEffect(() => {
        if (id) {
            setSelectedProjectId(id);
        } else if (!selectedProjectId && projects.length > 0) {
            const defaultProj = activeProject?.id || projects[0].id;
            setSelectedProjectId(defaultProj);
        }
    }, [id, projects, activeProject, selectedProjectId]);

    const project = projects.find(p => p.id === selectedProjectId || p.projectId === selectedProjectId) || projects[0];

    const handleUpload = async () => {
        if (!project) {
            message.error('Please select an active project for specimen ingestion.');
            return;
        }
        if (!file) {
            message.error('Please select a file first.');
            return;
        }

        setIsUploading(true);
        // Simulate upload to backend & Gemini processing
        setTimeout(() => {
            setIsUploading(false);
            message.success('Component image uploaded successfully!');
            navigate(`/app/projects/${project.id}/analysis`);
        }, 2000);
    };

    const uploadProps = {
        name: 'file',
        multiple: false,
        showUploadList: false,
        beforeUpload: (file: File) => {
            setFile(file);
            setPreview(URL.createObjectURL(file));
            return false; // Prevent auto upload
        },
        onDrop(e: any) {
            message.info(`${e.dataTransfer.files.length} material models ingested successfully.`);
        },
    };

    if (isLoading && !project) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Spin size="large" />
            </div>
        );
    }

    if (projects.length === 0 && !isLoading) {
        return (
            <div className="max-w-xl mx-auto py-16 text-center space-y-4">
                <Empty description="No projects found. Create a project to start specimen uploads." />
                <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/app/projects/new')}>
                    Create First Project
                </Button>
            </div>
        );
    }

    return (
        <ErrorBoundary>
            <div className="max-w-5xl mx-auto pb-12 space-y-6">
                <Breadcrumb
                    items={[
                        { title: <Link to="/app" className="text-slate-500 hover:text-slate-800 dark:text-slate-400"><HomeOutlined className="mr-1" /> Home</Link> },
                        { title: <Link to="/app/projects" className="text-slate-500 hover:text-slate-800 dark:text-slate-400">Projects</Link> },
                        { title: <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{project?.projectId || 'General'}</span> },
                        { title: <span className="font-semibold text-slate-800 dark:text-slate-200">Upload Specimen</span> },
                    ]}
                    className="mb-2"
                />

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
                    <div>
                        <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
                            Initialize Scan Pipeline
                        </Title>
                        <Text type="secondary" className="text-sm mt-1 block">
                            Ingest high-resolution specimen imagery and LiDAR scans for AI defect detection and parametric reconstruction.
                        </Text>
                    </div>

                    {!id && projects.length > 0 && (
                        <div className="w-full sm:w-72">
                            <Text type="secondary" className="text-xs font-mono uppercase block mb-1">Target Project</Text>
                            <Select
                                value={selectedProjectId}
                                onChange={setSelectedProjectId}
                                className="w-full"
                                options={projects.map((p) => ({ value: p.id, label: `${p.projectId} — ${p.title}` }))}
                            />
                        </div>
                    )}
                </div>

                <Steps
                    current={0}
                    className="mb-6 font-mono text-xs"
                    items={[
                        { title: 'Upload Specimen' },
                        { title: 'AI Analysis' },
                        { title: 'Fault Detection' },
                        { title: 'Recommendations' },
                    ]}
                />

                <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
                    <Card
                        bordered
                        className="shadow-sm rounded-md border-slate-200 dark:border-slate-800"
                        style={{
                            background: isDark ? '#0f172a' : '#ffffff',
                        }}
                        styles={{ body: { padding: '24px' } }}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Left Zone: Dragger */}
                            <div>
                                <span className="font-semibold text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-3">
                                    SELECT SPECIMEN MEDIA
                                </span>
                                <Dragger
                                    {...uploadProps}
                                    className="p-8 rounded-md bg-slate-50 dark:bg-slate-900/50 hover:bg-blue-50/50 dark:hover:bg-slate-900 transition-colors"
                                    style={{ border: `1px dashed ${isDark ? '#334155' : '#cbd5e1'}` }}
                                >
                                    <p className="ant-upload-drag-icon text-blue-600 text-4xl mb-3">
                                        <InboxOutlined />
                                    </p>
                                    <p className="ant-upload-text font-semibold text-sm text-slate-800 dark:text-slate-200">
                                        Click or drag specimen image to upload
                                    </p>
                                    <p className="ant-upload-hint text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono">
                                        Supports PNG, JPG, TIFF, DICOM up to 50MB. Multi-scale OpenCV kernels will analyze contours automatically.
                                    </p>
                                </Dragger>
                            </div>

                            {/* Right Zone: Preview */}
                            <div className="flex flex-col">
                                <span className="font-semibold text-xs font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-3">
                                    PREVIEW & PIPELINE EXECUTION
                                </span>

                                {preview ? (
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div className="rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 h-64 mb-4 relative bg-slate-900 flex items-center justify-center">
                                            <img src={preview} alt="Upload preview" className="max-h-full max-w-full object-contain" />
                                            <div className="absolute top-2 left-2 bg-slate-900/80 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded border border-slate-700">
                                                INGESTED • READY
                                            </div>
                                        </div>
                                        <Button
                                            type="primary"
                                            size="large"
                                            onClick={handleUpload}
                                            loading={isUploading}
                                            icon={<RightOutlined />}
                                            className="w-full font-semibold text-xs rounded"
                                        >
                                            <span>{isUploading ? 'Executing Analysis Pipeline...' : 'Run Gemini Component Analysis'}</span>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="flex-1 border border-dashed border-slate-200 dark:border-slate-800 rounded-md flex items-center justify-center text-center p-6 bg-slate-50/50 dark:bg-slate-900/30">
                                        <Text type="secondary" className="font-mono text-xs">Waiting for specimen media input...</Text>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Card>
                </motion.div>
            </div>
        </ErrorBoundary>
    );
}
