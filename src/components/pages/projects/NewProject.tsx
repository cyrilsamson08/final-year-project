// ============================================
// Create New Project Page — IVD-APS Wizard
// ============================================
import { Typography, Steps, Breadcrumb, Card } from 'antd';
import { HomeOutlined, DatabaseOutlined, ClusterOutlined, FileImageOutlined, CheckSquareOutlined } from '@ant-design/icons';
import { useTheme } from '@contexts/ThemeContext';
import { AnimatePresence } from 'framer-motion';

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
        <div className="max-w-6xl mx-auto pb-8 space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4 pt-1">
                <div>
                    <Breadcrumb
                        items={[
                            { title: <Link to="/app" className="text-slate-500"><HomeOutlined className="mr-1" /> Home</Link> },
                            { title: <Link to="/app/projects" className="text-slate-500">Projects</Link> },
                            { title: <span className="font-semibold text-slate-700 dark:text-slate-300">New Project</span> },
                        ]}
                        className="mb-1.5 text-xs"
                    />
                    <div className="flex items-center gap-2.5 flex-wrap">
                        <Title level={3} style={{ margin: 0, fontWeight: 700, fontSize: '20px' }} className="text-slate-900 dark:text-slate-100">
                            Create Inspection Project
                        </Title>
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-900">
                            WIZARD
                        </span>
                    </div>
                    <Text type="secondary" className="text-xs text-slate-500 dark:text-slate-400">
                        Initialize a new domain-specific engineering or textile vision inspection project
                    </Text>
                </div>
            </div>

            {/* Main Container */}
            <Card
                bordered={false}
                style={{
                    borderRadius: 8,
                    background: isDark ? '#0F1726' : '#ffffff',
                    border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0',
                    boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.04)',
                }}
                styles={{ body: { padding: '0px' } }}
            >
                <div className="flex flex-col lg:flex-row">
                    {/* Left Panel - Vertical Steps Menu */}
                    <div
                        className="lg:w-64 p-5 lg:p-6 flex-shrink-0"
                        style={{
                            background: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc',
                            borderRight: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid #e2e8f0'
                        }}
                    >
                        <Title level={5} style={{ margin: '0 0 16px 0', fontSize: 13, fontWeight: 600 }}>
                            Pipeline Setup Steps
                        </Title>
                        <Steps
                            direction="vertical"
                            current={wizard.currentStep}
                            items={stepItems}
                            className="mt-2"
                            size="small"
                        />
                    </div>

                    {/* Right Panel - Step Content */}
                    <div className="flex-1 p-5 lg:p-8 min-h-[480px]">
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
            </Card>
        </div>
    );
}

