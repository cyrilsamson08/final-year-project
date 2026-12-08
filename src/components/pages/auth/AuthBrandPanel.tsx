import React from 'react';
import {
    ExperimentOutlined,
    SafetyCertificateOutlined,
    EyeOutlined,
    DeploymentUnitOutlined,
    FileTextOutlined,
} from '@ant-design/icons';

interface AuthBrandPanelProps {
    isDark?: boolean;
}

export default function AuthBrandPanel({ isDark = true }: AuthBrandPanelProps) {
    const capabilities = [
        {
            icon: <EyeOutlined className="text-blue-600 dark:text-cyan-400 text-base" />,
            title: 'AI-Assisted Inspection',
            desc: 'Real-time optical anomaly detection and high-speed defect segmentation.',
        },
        {
            icon: <DeploymentUnitOutlined className="text-blue-600 dark:text-cyan-400 text-base" />,
            title: 'Engineering CAD & Simulation',
            desc: 'Parametric 3D surface reconstruction and structural FEA stress validation.',
        },
        {
            icon: <FileTextOutlined className="text-blue-600 dark:text-cyan-400 text-base" />,
            title: 'Research & Diagnostics',
            desc: 'Material compliance ledger, automated reporting, and failure classification.',
        },
    ];

    return (
        <div className="relative w-full h-full flex flex-col justify-between overflow-hidden select-none">
            {/* Background Engineering Blueprint Grid */}
            <div className="absolute inset-0 pointer-events-none opacity-30 dark:opacity-20">
                <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <pattern id="auth-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                            <path
                                d="M 32 0 L 0 0 0 32"
                                fill="none"
                                stroke={isDark ? 'rgba(56, 189, 248, 0.15)' : 'rgba(37, 99, 235, 0.12)'}
                                strokeWidth="1"
                            />
                            <circle
                                cx="0"
                                cy="0"
                                r="1.5"
                                fill={isDark ? 'rgba(56, 189, 248, 0.3)' : 'rgba(37, 99, 235, 0.25)'}
                            />
                        </pattern>
                        <radialGradient id="auth-glow" cx="20%" cy="20%" r="75%">
                            <stop offset="0%" stopColor="#2563EB" stopOpacity="0.18" />
                            <stop offset="60%" stopColor="#0284C7" stopOpacity="0.05" />
                            <stop offset="100%" stopColor="#070B14" stopOpacity="0" />
                        </radialGradient>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#auth-grid)" />
                    <rect width="100%" height="100%" fill="url(#auth-glow)" />
                    <line
                        x1="10%"
                        y1="22%"
                        x2="90%"
                        y2="22%"
                        stroke={isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(37, 99, 235, 0.15)'}
                        strokeWidth="1"
                        strokeDasharray="4 6"
                    />
                </svg>
            </div>

            {/* Top Bar: System Status & Version */}
            <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 dark:bg-blue-500/15 border border-blue-500/20 text-blue-700 dark:text-cyan-400 text-xs font-mono font-medium tracking-wide">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span>SYSTEM ONLINE</span>
                </div>
                <div className="text-xs font-mono tracking-wider text-slate-500 dark:text-slate-400">
                    CORE v2.4.0
                </div>
            </div>

            {/* Middle Section: Branding & 3 Capabilities */}
            <div className="relative z-10 my-auto py-8">
                {/* Brand Logo & Title */}
                <div className="flex items-center gap-3.5 mb-5">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center text-white shadow-lg shadow-blue-600/25 border border-blue-400/30">
                        <ExperimentOutlined className="text-2xl text-cyan-200" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100 font-mono">
                                IVD-APS
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono tracking-wider bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-cyan-300 border border-blue-500/20">
                                R&D PLATFORM
                            </span>
                        </div>
                        <p className="text-xs font-mono uppercase tracking-wider text-blue-600 dark:text-cyan-400 font-semibold mt-0.5">
                            Automated Vision Diagnostics
                        </p>
                    </div>
                </div>

                {/* Subtitle / Mission */}
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-snug mb-2">
                    Intelligent Vision Diagnostics & Automated Parametric Simulation
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 max-w-lg">
                    Unified industrial workspace combining optical anomaly detection, parametric CAD geometry reconstruction, and structural FEA verification.
                </p>

                {/* 3 Concise Capabilities */}
                <div className="space-y-3 max-w-lg">
                    {capabilities.map((item, idx) => (
                        <div
                            key={idx}
                            className="p-3.5 rounded-xl bg-white/80 dark:bg-[#0F1726]/80 backdrop-blur-sm border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3 transition-colors"
                        >
                            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-[#121C2E] border border-blue-100 dark:border-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                                {item.icon}
                            </div>
                            <div className="min-w-0 flex-1">
                                <h2 className="text-xs font-bold text-slate-900 dark:text-slate-200 font-sans">
                                    {item.title}
                                </h2>
                                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">
                                    {item.desc}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom Security / Compliance Footer */}
            <div className="relative z-10 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-mono">
                <div className="flex items-center gap-2">
                    <SafetyCertificateOutlined className="text-emerald-600 dark:text-emerald-400 text-sm" />
                    <span>ISO/IEC 27001 & NIST Compliant Architecture</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                    RBAC Enforced
                </div>
            </div>
        </div>
    );
}
