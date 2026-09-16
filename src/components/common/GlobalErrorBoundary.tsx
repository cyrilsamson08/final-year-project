import { Button, Typography, Result } from 'antd';
import { HomeOutlined, SyncOutlined, ExperimentOutlined } from '@ant-design/icons';
import { useNavigate, useRouteError } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '@contexts/ThemeContext';

const { Title, Text } = Typography;

export default function GlobalErrorBoundary() {
    const error: any = useRouteError();
    const navigate = useNavigate();
    const { isDark } = useTheme();

    const is404 = error?.status === 404;

    return (
        <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#08111F]">
            {/* Background Aurora */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <motion.div
                    animate={{ x: [0, -30, 30, 0], y: [0, 30, -30, 0], scale: [1, 1.1, 0.9, 1] }}
                    transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                    className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 mix-blend-screen pointer-events-none"
                    style={{ background: 'radial-gradient(circle, #2563EB 0%, transparent 70%)' }}
                />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full max-w-xl p-12 text-center rounded-[32px] border"
                style={{
                    background: 'rgba(255,255,255,0.02)',
                    borderColor: 'rgba(255,255,255,0.05)',
                    backdropFilter: 'blur(40px)',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
                }}
            >
                <div className="w-20 h-20 mx-auto mb-8 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(37,99,235,0.1), rgba(6,182,212,0.1))', border: '1px solid rgba(6,182,212,0.2)' }}>
                    <ExperimentOutlined style={{ fontSize: 36, color: '#06B6D4' }} />
                </div>

                <h1 className="text-4xl font-bold text-white mb-4 tracking-tight">
                    {is404 ? 'Node Not Found' : 'System Disruption'}
                </h1>

                <p className="text-[#64748B] text-lg mb-8 leading-relaxed max-w-md mx-auto">
                    {is404
                        ? "The requested R&D module or topological node could not be localized within the current workspace."
                        : "An unexpected anomaly has disrupted the simulation engine. The engineering team has been notified."
                    }
                </p>

                {error?.message && !is404 && (
                    <div className="bg-black/30 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs font-mono text-left mb-8 max-h-32 overflow-y-auto">
                        [Trace]: {error.message}
                    </div>
                )}

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button
                        type="primary"
                        onClick={() => navigate('/app')}
                        className="h-12 px-8 rounded-xl font-semibold shadow-lg shadow-blue-500/20 border-0 w-full sm:w-auto"
                        style={{ background: 'linear-gradient(90deg, #2563EB, #06B6D4)' }}
                    >
                        Return to Dashboard
                    </Button>
                    <Button
                        type="default"
                        onClick={() => window.location.reload()}
                        className="h-12 px-8 rounded-xl font-semibold bg-white/5 opacity-80 hover:bg-white/10 hover:opacity-100 border-white/10 text-white w-full sm:w-auto transition-all"
                    >
                        Reboot Instance
                    </Button>
                </div>
            </motion.div>
        </div>
    );
}
