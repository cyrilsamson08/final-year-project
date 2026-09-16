// ============================================
// Create New Project Page
// ============================================
import { Typography, Steps, Breadcrumb, Card } from 'antd';
import { HomeOutlined, DatabaseOutlined, ClusterOutlined, FileImageOutlined, CheckSquareOutlined } from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';

import { useProjectWizard } from '@hooks/useProjectWizard';
import StepDetails from './StepDetails';
import StepDomain from './StepDomain';
import StepUpload from './StepUpload';
import StepSummary from './StepSummary';
import { Link } from 'react-router-dom';

const { Title, Text } = Typography;

export default function NewProject() {
    const { isDark } = useTheme();
    const wizard = useProjectWizard();

    const stepItems = [
        { title: 'Project Details', icon: <DatabaseOutlined /> },
        { title: 'Select Domain', icon: <ClusterOutlined /> },
        { title: 'Upload Specimen', icon: <FileImageOutlined /> },
        { title: 'Summary & Verify', icon: <CheckSquareOutlined /> }
    ];

    return (
        <div className="max-w-6xl mx-auto pb-8">
            {/* Page Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <Breadcrumb
                        items={[
                            { title: <Link to="/app"><HomeOutlined /></Link> },
                            { title: <Link to="/app/projects">Projects</Link> },
                            { title: 'New Project' },
                        ]}
                        className="mb-2"
                    />
                    <Title level={2} style={{ margin: 0, fontWeight: 700 }}>
                        Create AI R&D Project
                    </Title>
                    <Text type="secondary">
                        Initialize a new domain-specific engineering or textile analysis workspace.
                    </Text>
                </div>
            </div>

            {/* Main Container */}
            <Card
                bordered={false}
                className="w-full relative overflow-hidden"
                style={{
                    borderRadius: 20,
                    background: isDark ? '#141414' : '#ffffff',
                    boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.05)',
                }}
                bodyStyle={{ padding: '0px' }}
            >
                <div className="flex flex-col lg:flex-row">

                    {/* Left Panel - Vertical Steps Menu */}
                    <div
                        className="lg:w-72 p-6 lg:p-8 flex-shrink-0"
                        style={{
                            background: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc',
                            borderRight: `1px solid ${isDark ? '#303030' : '#f0f0f0'}`
                        }}
                    >
                        <Title level={5} className="mb-8">Pipeline Initialization</Title>
                        <Steps
                            direction="vertical"
                            current={wizard.currentStep}
                            items={stepItems}
                            className="mt-4"
                            size="small"
                        />
                    </div>

                    {/* Right Panel - Step Content */}
                    <div className="flex-1 p-6 lg:p-10 min-h-[500px]">
                        <AnimatePresence mode="wait">
                            {wizard.currentStep === 0 && (
                                <StepDetails key="details" initialData={wizard.formData} onNext={wizard.nextStep} />
                            )}
                            {wizard.currentStep === 1 && (
                                <StepDomain key="domain" initialData={wizard.formData} onNext={wizard.nextStep} onPrev={wizard.prevStep} />
                            )}
                            {wizard.currentStep === 2 && (
                                <StepUpload key="upload" initialData={wizard.formData} onNext={wizard.nextStep} onPrev={wizard.prevStep} />
                            )}
                            {wizard.currentStep === 3 && (
                                <StepSummary key="summary" formData={wizard.formData} onPrev={wizard.prevStep} onSubmit={wizard.submitProject} isSubmitting={wizard.isSubmitting} />
                            )}
                        </AnimatePresence>
                    </div>

                </div>
            </Card >
        </div >
    );
}
