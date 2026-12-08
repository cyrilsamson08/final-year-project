import React from 'react';
import { Modal, Button } from 'antd';
import { SafetyCertificateOutlined, FileTextOutlined } from '@ant-design/icons';

interface AuthModalsProps {
    policyVisible: boolean;
    termsVisible: boolean;
    onClosePolicy: () => void;
    onCloseTerms: () => void;
}

export default function AuthModals({
    policyVisible,
    termsVisible,
    onClosePolicy,
    onCloseTerms,
}: AuthModalsProps) {
    return (
        <>
            {/* Privacy Policy Modal */}
            <Modal
                title={
                    <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100 font-semibold text-base">
                        <SafetyCertificateOutlined className="text-blue-600 dark:text-cyan-400" />
                        <span>IVD-APS Enterprise Privacy Policy</span>
                    </div>
                }
                open={policyVisible}
                onCancel={onClosePolicy}
                footer={[
                    <Button key="close" type="primary" onClick={onClosePolicy} className="bg-blue-600 hover:bg-blue-700">
                        Understood & Agreed
                    </Button>,
                ]}
                centered
                width={620}
            >
                <div className="py-3 text-sm text-slate-600 dark:text-slate-300 space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
                    <p>
                        <strong>1. Enterprise Data Isolation:</strong> All engineering CAD models, computer vision inspection imagery, parametric simulation datasets, and neural defect annotations uploaded to IVD-APS are strictly segregated across dedicated tenant namespaces.
                    </p>
                    <p>
                        <strong>2. AI Model Training & Privacy:</strong> Client industrial inspection data is processed in stateless inference pipelines and is never used to train public models without explicit organizational consent.
                    </p>
                    <p>
                        <strong>3. End-to-End Encryption:</strong> Data in transit is secured using TLS 1.3 cryptographic protocols. Proprietary defect logs and CAD mesh assets in at-rest storage are protected with AES-256 encryption.
                    </p>
                    <p>
                        <strong>4. Regulatory Compliance:</strong> The IVD-APS platform complies with ISO/IEC 27001 data security standards, NIST 800-53 industrial controls, and enterprise audit logging frameworks.
                    </p>
                </div>
            </Modal>

            {/* Terms of Service Modal */}
            <Modal
                title={
                    <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100 font-semibold text-base">
                        <FileTextOutlined className="text-blue-600 dark:text-cyan-400" />
                        <span>IVD-APS Terms of Service & Specialist Usage</span>
                    </div>
                }
                open={termsVisible}
                onCancel={onCloseTerms}
                footer={[
                    <Button key="close" type="primary" onClick={onCloseTerms} className="bg-blue-600 hover:bg-blue-700">
                        Accept Terms
                    </Button>,
                ]}
                centered
                width={620}
            >
                <div className="py-3 text-sm text-slate-600 dark:text-slate-300 space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
                    <p>
                        <strong>1. Authorized Specialist Access:</strong> Access to IVD-APS diagnostic modules, CAD generation tools, and FEA simulation engines is restricted to verified research specialists, inspection engineers, and authorized enterprise personnel.
                    </p>
                    <p>
                        <strong>2. Parametric Simulation Validation:</strong> Automated FEA stress analysis and CAD geometry outputs are algorithmic estimations and must be reviewed by certified mechanical engineers prior to manufacturing sign-off.
                    </p>
                    <p>
                        <strong>3. Role-Based Access Control:</strong> Account credentials must not be shared. Actions taken under specialist credentials are recorded in immutable audit logs for industrial trace integrity.
                    </p>
                    <p>
                        <strong>4. Platform Availability:</strong> High-availability SLA ensures 99.9% uptime for core vision inference APIs and parametric simulation compute nodes.
                    </p>
                </div>
            </Modal>
        </>
    );
}
