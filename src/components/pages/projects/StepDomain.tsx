import { useState } from 'react';
import { Typography, Button } from 'antd';
import { motion } from 'framer-motion';
import { ExperimentOutlined, ScanOutlined, CheckCircleFilled } from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import type { ProjectFormData } from '@hooks/useProjectWizard';

const { Title, Text } = Typography;

interface StepDomainProps {
    initialData: Partial<ProjectFormData>;
    onNext: (data: Partial<ProjectFormData>) => void;
    onPrev: () => void;
}

export default function StepDomain({ initialData, onNext, onPrev }: StepDomainProps) {
    const [selectedDomain, setSelectedDomain] = useState<'engineering' | 'textile' | undefined>(initialData.domain);
    const { isDark } = useTheme();

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Title level={4} className="mb-6 text-center">Select R&D Domain</Title>
            <Text type="secondary" className="block text-center mb-8">
                Choose the specialized module for this project workflow. The AI and logic pipeline will adapt accordingly.
            </Text>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-10">

                {/* Engineering Card */}
                <div
                    onClick={() => setSelectedDomain('engineering')}
                    className={`relative cursor-pointer rounded-2xl p-6 border-2 transition-all duration-300 ${selectedDomain === 'engineering'
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : isDark ? 'border-[#303030] hover:border-blue-400/50' : 'border-gray-200 hover:border-blue-300'
                        }`}
                >
                    {selectedDomain === 'engineering' && (
                        <div className="absolute top-4 right-4 text-blue-500 text-xl">
                            <CheckCircleFilled />
                        </div>
                    )}
                    <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 text-3xl mb-4">
                        <ExperimentOutlined />
                    </div>
                    <Title level={4}>Engineering R&D</Title>
                    <Text type="secondary" className="block text-sm mt-2">
                        AI analysis for mechanical components, fatigue, thermal stress, and materials science testing.
                    </Text>
                </div>

                {/* Textile Card */}
                <div
                    onClick={() => setSelectedDomain('textile')}
                    className={`relative cursor-pointer rounded-2xl p-6 border-2 transition-all duration-300 ${selectedDomain === 'textile'
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                            : isDark ? 'border-[#303030] hover:border-purple-400/50' : 'border-gray-200 hover:border-purple-300'
                        }`}
                >
                    {selectedDomain === 'textile' && (
                        <div className="absolute top-4 right-4 text-purple-500 text-xl">
                            <CheckCircleFilled />
                        </div>
                    )}
                    <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center text-purple-600 text-3xl mb-4">
                        <ScanOutlined />
                    </div>
                    <Title level={4}>Textile R&D</Title>
                    <Text type="secondary" className="block text-sm mt-2">
                        AI defect detection for fabrics, density scanning, color inconsistency, and weave pattern analysis.
                    </Text>
                </div>

            </div>

            <div className="flex justify-between mt-8 max-w-3xl mx-auto">
                <Button size="large" onClick={onPrev}>Previous Back</Button>
                <Button
                    type="primary"
                    size="large"
                    onClick={() => onNext({ domain: selectedDomain })}
                    disabled={!selectedDomain}
                >
                    Next Step
                </Button>
            </div>
        </motion.div >
    );
}
