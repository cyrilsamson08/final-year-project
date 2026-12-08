import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Button, Checkbox, message, Spin, Modal } from 'antd';
import {
    MailOutlined,
    LockOutlined,
    EyeInvisibleOutlined,
    EyeTwoTone,
    KeyOutlined,
    ExperimentOutlined,
} from '@ant-design/icons';
import { SunIcon, MoonIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { loginSchema, forgotPasswordSchema, type LoginFormValues, type ForgotPasswordFormValues } from '@utils/validators';
import { useAuthStore } from '@store/authStore';
import { useTheme } from '@contexts/ThemeContext';
import { authApi } from '@api/index';
import AuthModals from './AuthModals';

export default function Login() {
    const navigate = useNavigate();
    const setAuth = useAuthStore((s) => s.setAuth);
    const { isDark, toggleTheme } = useTheme();

    const [isLoading, setIsLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);

    // Modal states
    const [forgotModalVisible, setForgotModalVisible] = useState(false);
    const [isSendingReset, setIsSendingReset] = useState(false);
    const [policyVisible, setPolicyVisible] = useState(false);
    const [termsVisible, setTermsVisible] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });

    const {
        control: forgotControl,
        handleSubmit: handleForgotSubmit,
        reset: resetForgotForm,
        formState: { errors: forgotErrors },
    } = useForm<ForgotPasswordFormValues>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: '' },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });

    const onSubmit = async (values: LoginFormValues) => {
        setIsLoading(true);
        try {
            const cleanValues = {
                email: values.email.trim(),
                password: values.password,
            };
            const response = await authApi.login(cleanValues);
            const { user, token } = response.data.data;
            setAuth(user, token);
            if (rememberMe) {
                localStorage.setItem('remember_me', 'true');
            } else {
                localStorage.removeItem('remember_me');
            }

            message.success(`Welcome back, ${user.name}`);
            navigate('/app/dashboard');
        } catch (error: unknown) {
            const err = error as { message?: string; error?: { message?: string } };
            message.error(err?.message || err?.error?.message || 'Invalid credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    const onForgotPasswordSubmit = async (values: ForgotPasswordFormValues) => {
        setIsSendingReset(true);
        try {
            await authApi.sendPasswordReset(values.email.trim());
            message.success('If an account is associated with this email, a password reset link has been sent. Please check your inbox.');
            setForgotModalVisible(false);
            resetForgotForm();
        } catch (error: unknown) {
            const err = error as { message?: string };
            message.error(err?.message || 'Failed to send password reset email.');
        } finally {
            setIsSendingReset(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col justify-between items-center bg-[#F8FAFC] dark:bg-[#070B14] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-200 px-4 py-6 sm:py-8 overflow-x-hidden relative">
            <style>
                {`
                .ivd-auth-input .ant-input {
                    background: transparent !important;
                    font-size: 14px !important;
                }
                .dark .ivd-auth-input .ant-input {
                    color: #F1F5F9 !important;
                    caret-color: #38BDF8 !important;
                }
                .dark .ivd-auth-input .ant-input::placeholder {
                    color: #64748B !important;
                }
                .dark .ivd-auth-input {
                    background: #0B1120 !important;
                    border-color: rgba(255, 255, 255, 0.14) !important;
                }
                .dark .ivd-auth-input:hover {
                    border-color: rgba(56, 189, 248, 0.5) !important;
                }
                .dark .ivd-auth-input.ant-input-affix-wrapper-focused,
                .dark .ivd-auth-input:focus-within {
                    border-color: #38BDF8 !important;
                    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.20) !important;
                }
                .dark .ivd-auth-input.ant-input-affix-wrapper-status-error {
                    border-color: #EF4444 !important;
                    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.20) !important;
                }

                /* Light mode */
                .light .ivd-auth-input, :not(.dark) .ivd-auth-input {
                    background: #FFFFFF !important;
                    border-color: #CBD5E1 !important;
                }
                :not(.dark) .ivd-auth-input .ant-input {
                    color: #0F172A !important;
                    caret-color: #2563EB !important;
                }
                :not(.dark) .ivd-auth-input .ant-input::placeholder {
                    color: #94A3B8 !important;
                }
                :not(.dark) .ivd-auth-input:hover {
                    border-color: #94A3B8 !important;
                }
                :not(.dark) .ivd-auth-input.ant-input-affix-wrapper-focused,
                :not(.dark) .ivd-auth-input:focus-within {
                    border-color: #2563EB !important;
                    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15) !important;
                }
                :not(.dark) .ivd-auth-input.ant-input-affix-wrapper-status-error {
                    border-color: #EF4444 !important;
                    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15) !important;
                }
                `}
            </style>

            {/* Top Navigation Bar: Logo & Theme Toggle */}
            <header className="w-full max-w-[440px] flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white shadow-sm">
                        <ExperimentOutlined className="text-base text-cyan-200" />
                    </div>
                    <span className="font-mono font-bold text-base tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                        IVD-APS
                    </span>
                </div>

                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Lab Theme'}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-[#334155] dark:text-slate-300 bg-white dark:bg-[#0F1726] border border-slate-300 dark:border-slate-700/80 hover:border-blue-500 dark:hover:border-cyan-400 hover:text-blue-600 dark:hover:text-cyan-300 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/40 cursor-pointer"
                >
                    {isDark ? (
                        <>
                            <SunIcon className="w-4 h-4 text-amber-400" />
                            <span>Light</span>
                        </>
                    ) : (
                        <>
                            <MoonIcon className="w-4 h-4 text-blue-600" />
                            <span>Dark</span>
                        </>
                    )}
                </button>
            </header>

            {/* Centered Single-Column Login Card Container */}
            <main className="w-full max-w-[440px] my-auto flex flex-col items-center">
                <div className="w-full bg-white dark:bg-[#0F1726] rounded-2xl shadow-xl shadow-slate-200/60 dark:shadow-2xl dark:shadow-black/70 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 md:p-9 box-border">
                    {/* Card Header */}
                    <div className="mb-6 text-left">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-3 border border-blue-200 dark:border-blue-800/60">
                            <ExperimentOutlined />
                            <span>Specialist Access</span>
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
                            Welcome back
                        </h1>
                        <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] mt-1.5 leading-relaxed font-normal">
                            Sign in to your R&D workspace and parametric simulation pipelines.
                        </p>
                    </div>

                    {/* Sign In Form */}
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-slate-200 mb-2">
                                Email Address
                            </label>
                            <Controller
                                name="email"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        prefix={<MailOutlined className="text-slate-500 dark:text-slate-400 mr-2 text-base" />}
                                        placeholder="specialist@company.com"
                                        status={errors.email ? 'error' : ''}
                                        className="h-[48px] rounded-xl shadow-sm ivd-auth-input"
                                    />
                                )}
                            />
                            {errors.email && (
                                <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                                    <span>•</span> {errors.email.message}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-slate-200 mb-2">
                                Password
                            </label>
                            <Controller
                                name="password"
                                control={control}
                                render={({ field }) => (
                                    <Input.Password
                                        {...field}
                                        prefix={<LockOutlined className="text-slate-500 dark:text-slate-400 mr-2 text-base" />}
                                        placeholder="Enter your security password"
                                        iconRender={(visible) =>
                                            visible ? (
                                                <EyeTwoTone twoToneColor={isDark ? '#38BDF8' : '#2563EB'} />
                                            ) : (
                                                <EyeInvisibleOutlined className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" />
                                            )
                                        }
                                        status={errors.password ? 'error' : ''}
                                        className="h-[48px] rounded-xl shadow-sm ivd-auth-input"
                                    />
                                )}
                            />
                            {errors.password && (
                                <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium flex items-center gap-1">
                                    <span>•</span> {errors.password.message}
                                </p>
                            )}
                        </div>

                        {/* Remember me & Forgot Password */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 pb-1">
                            <Checkbox
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="text-xs sm:text-sm text-[#334155] dark:text-slate-300 select-none font-medium"
                            >
                                Remember me
                            </Checkbox>
                            <button
                                type="button"
                                onClick={() => setForgotModalVisible(true)}
                                className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:text-blue-700 dark:hover:text-cyan-300 hover:underline transition-colors focus:outline-none cursor-pointer"
                            >
                                Forgot Password?
                            </button>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-2">
                            <Button
                                type="primary"
                                htmlType="submit"
                                block
                                disabled={isLoading}
                                className="h-[48px] rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white border-0 shadow-md shadow-blue-600/25 hover:shadow-lg hover:shadow-blue-600/35 transition-all flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <Spin size="small" />
                                ) : (
                                    <>
                                        <span>Sign In to Workspace</span>
                                        <ArrowRightIcon className="w-4 h-4" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>

                    {/* Divider & Switch to Register */}
                    <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 text-center">
                        <p className="text-xs sm:text-sm text-[#475569] dark:text-slate-400 font-medium">
                            Don't have a specialist account?{' '}
                            <Link
                                to="/register"
                                className="font-bold text-blue-600 dark:text-cyan-400 hover:text-blue-700 dark:hover:text-cyan-300 hover:underline transition-colors ml-1 inline-flex items-center gap-0.5"
                            >
                                Create Account
                            </Link>
                        </p>
                    </div>
                </div>
            </main>

            {/* Footer Legal & Compliance Links */}
            <footer className="w-full max-w-[440px] pt-4 sm:pt-6 text-center">
                <div className="flex items-center justify-center gap-3 text-xs text-[#475569] dark:text-slate-400 font-medium">
                    <button
                        type="button"
                        onClick={() => setPolicyVisible(true)}
                        className="hover:text-blue-600 dark:hover:text-cyan-400 hover:underline transition-colors cursor-pointer"
                    >
                        Privacy Policy
                    </button>
                    <span className="text-slate-400 dark:text-slate-600">•</span>
                    <button
                        type="button"
                        onClick={() => setTermsVisible(true)}
                        className="hover:text-blue-600 dark:hover:text-cyan-400 hover:underline transition-colors cursor-pointer"
                    >
                        Terms of Service
                    </button>
                </div>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400 mt-2 font-mono">
                    IVD-APS AI Platform © {new Date().getFullYear()} • Enterprise Grade Security
                </p>
            </footer>

            {/* Forgot Password Modal */}
            <Modal
                title={
                    <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100 font-semibold text-base">
                        <KeyOutlined className="text-blue-600 dark:text-cyan-400" />
                        <span>Reset Your Password</span>
                    </div>
                }
                open={forgotModalVisible}
                onCancel={() => {
                    setForgotModalVisible(false);
                    resetForgotForm();
                }}
                footer={null}
                centered
                destroyOnClose
            >
                <div className="pt-2">
                    <p className="text-[#475569] dark:text-slate-300 text-sm mb-4 leading-relaxed font-normal">
                        Enter the registered email address associated with your specialist account. A secure reset link will be dispatched to your inbox.
                    </p>
                    <form onSubmit={handleForgotSubmit(onForgotPasswordSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold uppercase tracking-wider text-[#0F172A] dark:text-slate-200 mb-2">
                                Email Address
                            </label>
                            <Controller
                                name="email"
                                control={forgotControl}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        prefix={<MailOutlined className="text-slate-500 dark:text-slate-400 mr-2" />}
                                        placeholder="specialist@company.com"
                                        status={forgotErrors.email ? 'error' : ''}
                                        className="h-[48px] rounded-xl shadow-sm ivd-auth-input"
                                    />
                                )}
                            />
                            {forgotErrors.email && (
                                <p className="text-red-600 dark:text-red-400 text-xs mt-1.5 font-medium">
                                    {forgotErrors.email.message}
                                </p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2.5 pt-3">
                            <Button
                                onClick={() => {
                                    setForgotModalVisible(false);
                                    resetForgotForm();
                                }}
                                className="h-[40px] rounded-lg"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="primary"
                                htmlType="submit"
                                loading={isSendingReset}
                                className="h-[40px] rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
                            >
                                Send Reset Link
                            </Button>
                        </div>
                    </form>
                </div>
            </Modal>

            {/* Privacy Policy & Terms Modals */}
            <AuthModals
                policyVisible={policyVisible}
                termsVisible={termsVisible}
                onClosePolicy={() => setPolicyVisible(false)}
                onCloseTerms={() => setTermsVisible(false)}
            />
        </div>
    );
}
