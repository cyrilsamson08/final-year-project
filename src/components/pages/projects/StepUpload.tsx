import { useState, useCallback } from 'react';
import { Typography, Button, message } from 'antd';
import { motion } from 'framer-motion';
import { InboxOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useDropzone } from 'react-dropzone';
import type { ProjectFormData } from '@hooks/useProjectWizard';
import { useTheme } from '@contexts/ThemeContext';

const { Title, Text } = Typography;

interface StepUploadProps {
    initialData: Partial<ProjectFormData>;
    onNext: (data: Partial<ProjectFormData>) => void;
    onPrev: () => void;
}

export default function StepUpload({ initialData, onNext, onPrev }: StepUploadProps) {
    const [file, setFile] = useState<File | null>(initialData.imageFile || null);
    const [preview, setPreview] = useState<string | null>(initialData.imagePreview || null);
    const { isDark } = useTheme();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const selected = acceptedFiles[0];
        if (selected) {
            if (selected.size > 5 * 1024 * 1024) {
                message.error("File is too large. Max 5MB permitted.");
                return;
            }
            setFile(selected);

            const objectUrl = URL.createObjectURL(selected);
            setPreview(objectUrl);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
        maxFiles: 1
    });

    const removeFile = (e: React.MouseEvent) => {
        e.stopPropagation();
        setFile(null);
        setPreview(null);
    };

    const handleNext = () => {
        // Note: Project can be created without an image in this step
        onNext({ imageFile: file, imagePreview: preview || undefined });
    };

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Title level={4} className="mb-2 text-center">Initial Scan Specimen (Optional)</Title>
            <Text type="secondary" className="block text-center mb-8">
                Upload the core image of the component or material to be analyzed immediately upon project creation.
            </Text>

            <div className="max-w-xl mx-auto">
                {!preview ? (
                    <div
                        {...getRootProps()}
                        className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-colors ${isDragActive
                                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                                : isDark ? 'border-[#434343] hover:border-blue-400' : 'border-gray-300 hover:border-blue-400'
                            }`}
                    >
                        <input {...getInputProps()} />
                        <InboxOutlined className="text-5xl text-blue-500 mb-4" />
                        <Title level={5} style={{ margin: '8px 0' }}>Drop image here or click to browse</Title>
                        <Text type="secondary">Support for JPG, PNG, WEBP up to 5MB.</Text>
                    </div>
                ) : (
                    <div className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-[#303030]">
                        <img src={preview} alt="Preview" className="w-full h-auto object-cover max-h-[400px]" />
                        <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/60 to-transparent flex justify-between items-center">
                            <Text className="text-white font-medium">{file?.name}</Text>
                            <Button type="text" onClick={removeFile} icon={<CloseCircleOutlined className="text-white text-xl" />} />
                        </div>
                    </div>
                )}
            </div>

            <div className="flex justify-between mt-8 max-w-3xl mx-auto">
                <Button size="large" onClick={onPrev}>Previous Back</Button>
                <Button type="primary" size="large" onClick={handleNext}>
                    Continue to Summary
                </Button>
            </div>
        </motion.div>
    );
}
