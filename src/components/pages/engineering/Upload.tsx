import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Typography, Button, Upload as AntUpload, message, Steps, Breadcrumb } from 'antd';
import { InboxOutlined, HomeOutlined, RightOutlined } from '@ant-design/icons';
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
    const { projects } = useProjectStore();

    const project = projects.find(p => p.id === id);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleUpload = async () => {
        if (!file) {
            message.error('Please select a file first.');
            return;
        }

        setIsUploading(true);
        // Simulate upload to backend & Gemini processing
        setTimeout(() => {
            setIsUploading(false);
            message.success('Component image uploaded successfully!');
            navigate(`/app/projects/${id}/analysis`);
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

    if (!project) return <div className="p-8 text-center"><Text>Project not found</Text></div>;

    return (
        <ErrorBoundary>
            <div className="max-w-5xl mx-auto pb-10">
                <Breadcrumb
                    items={[
                        { href: '/app', title: <HomeOutlined /> },
                        { href: '/app/projects', title: 'Projects' },
                        { title: project.projectId },
                        { title: 'Upload Component' },
                    ]}
                    className="mb-6"
                />

                <div className="flex justify-between items-end mb-6">
                    <div>
                        <Title level={2} style={{ margin: 0 }}>Initialize Scan Pipeline</Title>
                        <Text type="secondary">Upload the core engineering component image for AI defect detection and structural analysis.</Text>
                    </div>
                </div>

                <Steps
                    current={0}
                    className="mb-10"
                    items={[
                        { title: 'Upload Specimen' },
                        { title: 'AI Analysis' },
                        { title: 'Fault Detection' },
                        { title: 'Recommendations' },
                    ]}
                />

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <Card
                        bordered={false}
                        style={{
                            borderRadius: 16,
                            background: isDark ? '#1f1f1f' : '#ffffff',
                            boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.05)',
                        }}
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                            {/* Left Zone: Dragger */}
                            <div>
                                <Title level={4} className="mb-4">Select Media</Title>
                                <Dragger {...uploadProps} className="p-8 rounded-xl" style={{ border: `2px dashed ${isDark ? '#434343' : '#d9d9d9'}` }}>
                                    <p className="ant-upload-drag-icon text-blue-500 text-5xl mb-4">
                                        <InboxOutlined />
                                    </p>
                                    <p className="ant-upload-text font-medium text-lg">Click or drag image to this area to upload</p>
                                    <p className="ant-upload-hint text-gray-400 mt-2">
                                        Support for a single image upload. Strict parsing for CAD translation and structural integrity scanning.
                                    </p>
                                </Dragger>
                            </div>

                            {/* Right Zone: Preview */}
                            <div className="flex flex-col">
                                <Title level={4} className="mb-4">Preview & Extract</Title>

                                {preview ? (
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-800 h-64 mb-4 relative bg-gray-50 dark:bg-[#141414] flex items-center justify-center">
                                            <img src={preview} alt="Upload preview" className="max-h-full max-w-full object-contain" />
                                        </div>
                                        <Button
                                            type="primary"
                                            size="large"
                                            onClick={handleUpload}
                                            loading={isUploading}
                                            icon={<RightOutlined />}
                                            className="w-full flex justify-between items-center"
                                        >
                                            <span>{isUploading ? 'Connecting to Models...' : 'Run Gemini Component Analysis'}</span>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="flex-1 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-xl flex items-center justify-center text-center p-6 bg-gray-50/50 dark:bg-[#141414]/50">
                                        <Text type="secondary">Waiting for media input...</Text>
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
