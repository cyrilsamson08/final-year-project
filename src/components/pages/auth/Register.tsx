import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Button, message, Spin, Select } from 'antd';
import {
    UserOutlined,
    MailOutlined,
    LockOutlined,
    EyeInvisibleOutlined,
    EyeTwoTone,
    ExperimentOutlined,
    CompassOutlined,
    CheckCircleFilled,
    CheckCircleOutlined,
    CloseCircleOutlined,
} from '@ant-design/icons';
import { SunIcon, MoonIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { registerSchema, type RegisterFormValues } from '@utils/validators';
import { useTheme } from '@contexts/ThemeContext';
import { authApi } from '@api/index';
import AuthBrandPanel from './AuthBrandPanel';
import AuthModals from './AuthModals';

const { Option } = Select;

export default function Register() {
    const navigate = useNavigate();
    const { isDark, toggleTheme } = useTheme();
    const [isLoading, setIsLoading] = useState(false);

    // Modal states
    const [policyVisible, setPolicyVisible] = useState(false);
    const [termsVisible, setTermsVisible] = useState(false);

    const {
        control,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: { name: '', email: '', password: '', confirmPassword: '', role: 'researcher' },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });

    const watchPassword = watch('password', '');

    // Password strength computation
    const passwordStrength = useMemo(() => {
        const pwd = watchPassword || '';
        if (!pwd) return { score: 0, label: 'None', color: 'bg-slate-300 dark:bg-slate-700', percent: 0 };

        let score = 0;
        if (pwd.length >= 6) score += 1;
        if (pwd.length >= 10) score += 1;
        if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
        if (/[0-9]/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score += 1;

        if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-red-500', percent: 25 };
        if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500', percent: 50 };
        if (score === 3) return { score: 3, label: 'Good', color: 'bg-blue-500', percent: 75 };
        return { score: 4, label: 'Strong', color: 'bg-emerald-500', percent: 100 };
    }, [watchPassword]);

    const hasMinLength = (watchPassword || '').length >= 6;
    const hasUpperLower = /[A-Z]/.test(watchPassword || '') && /[a-z]/.test(watchPassword || '');
    const hasNumberOrSymbol = /[0-9]/.test(watchPassword || '') || /[^A-Za-z0-9]/.test(watchPassword || '');

    const onSubmit = async (values: RegisterFormValues) => {
        setIsLoading(true);
        try {
            // Strip confirmPassword — authApi creates Firebase User and stores initial Firestore profile
            const { confirmPassword: _cp, ...payload } = values;
            await authApi.register({
                ...payload,
                name: payload.name.trim(),
                email: payload.email.trim(),
            });
            message.success('Account created successfully. Please log in.');
            navigate('/login');
        } catch (error: unknown) {
            const err = error as { message?: string; error?: { message?: string } };
            message.error(err?.message || err?.error?.message || 'Registration failed.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-[#F8FAFC] dark:bg-[#070B14] text-slate-900 dark:text-[#F1F5F9] transition-colors duration-200">
            <style>
                {`
                .ivd-auth-input .ant-input {
                    background: transparent !important;
                    font-size: 14px !important;
                }
                .dark .ivd-auth-input .ant-input,
                .dark .ivd-auth-select .ant-select-selection-item {
                    color: #F1F5F9 !important;
                    caret-color: #38BDF8 !important;
                }
                .dark .ivd-auth-input .ant-input::placeholder,
                .dark .ivd-auth-select .ant-select-selection-placeholder {
                    color: #64748B !important;
                }
                .dark .ivd-auth-input,
                .dark .ivd-auth-select .ant-select-selector {
                    background: #0B1120 !important;
                    border-color: rgba(255, 255, 255, 0.12) !important;
                }
                .dark .ivd-auth-input:hover,
                .dark .ivd-auth-select:hover .ant-select-selector {
                    border-color: rgba(56, 189, 248, 0.5) !important;
                }
                .dark .ivd-auth-input.ant-input-affix-wrapper-focused,
                .dark .ivd-auth-input:focus-within,
                .dark .ivd-auth-select.ant-select-focused .ant-select-selector {
                    border-color: #38BDF8 !important;
                    box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.20) !important;
                }
                .dark .ivd-auth-input.ant-input-affix-wrapper-status-error,
                .dark .ivd-auth-select.ant-select-status-error .ant-select-selector {
                    border-color: #EF4444 !important;
                    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.20) !important;
                }

                /* Light mode */
                .light .ivd-auth-input, :not(.dark) .ivd-auth-input,
                .light .ivd-auth-select .ant-select-selector, :not(.dark) .ivd-auth-select .ant-select-selector {
                    background: #FFFFFF !important;
                    border-color: #CBD5E1 !important;
                }
                :not(.dark) .ivd-auth-input .ant-input,
                :not(.dark) .ivd-auth-select .ant-select-selection-item {
                    color: #0F172A !important;
                    caret-color: #2563EB !important;
                }
                :not(.dark) .ivd-auth-input .ant-input::placeholder,
                :not(.dark) .ivd-auth-select .ant-select-selection-placeholder {
                    color: #94A3B8 !important;
                }
                :not(.dark) .ivd-auth-input:hover,
                :not(.dark) .ivd-auth-select:hover .ant-select-selector {
                    border-color: #94A3B8 !important;
                }
                :not(.dark) .ivd-auth-input.ant-input-affix-wrapper-focused,
                :not(.dark) .ivd-auth-input:focus-within,
                :not(.dark) .ivd-auth-select.ant-select-focused .ant-select-selector {
                    border-color: #2563EB !important;
                    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15) !important;
                }
                :not(.dark) .ivd-auth-input.ant-input-affix-wrapper-status-error,
                :not(.dark) .ivd-auth-select.ant-select-status-error .ant-select-selector {
                    border-color: #EF4444 !important;
                    box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15) !important;
                }

                /* Dropdown styling */
                .dark .ivd-select-dropdown {
                    background-color: #121C2E !important;
                    border: 1px solid rgba(255, 255, 255, 0.12) !important;
                }
                .dark .ivd-select-dropdown .ant-select-item {
                    color: #F1F5F9 !important;
                }
                .dark .ivd-select-dropdown .ant-select-item-option-selected {
                    background-color: rgba(37, 99, 235, 0.25) !important;
                    color: #38BDF8 !important;
                }
                .dark .ivd-select-dropdown .ant-select-item-option-active {
                    background-color: rgba(255, 255, 255, 0.06) !important;
                }
                `}
            </style>

            <div className="w-full flex flex-col lg:flex-row min-h-screen">
                {/* LEFT SIDE: Brand & Capabilities Engineering Visual Identity */}
                <div className="w-full lg:w-[48%] xl:w-[50%] bg-[#F1F5F9] dark:bg-[#0A1120] border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800/80 p-6 sm:p-10 lg:p-12 xl:p-16 flex flex-col justify-between relative overflow-hidden">
                    <AuthBrandPanel isDark={isDark} />
                </div>

                {/* RIGHT SIDE: Registration Panel */}
                <div className="w-full lg:w-[52%] xl:w-[50%] flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 bg-[#F8FAFC] dark:bg-[#070B14]">
                    {/* Top Utility Bar with Theme Switcher */}
                    <div className="flex items-center justify-end w-full max-w-lg mx-auto mb-6 lg:mb-0">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label="Toggle Theme Mode"
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-[#0F1726] border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-cyan-500 shadow-sm transition-all"
                        >
                            {isDark ? (
                                <>
                                    <SunIcon className="w-4 h-4 text-amber-400" />
                                    <span>Light Mode</span>
                                </>
                            ) : (
                                <>
                                    <MoonIcon className="w-4 h-4 text-blue-600" />
                                    <span>Dark Lab Mode</span>
                                </>
                            )}
                        </button>
                    </div>

                    {/* Auth Form Center Container */}
                    <div className="w-full max-w-lg mx-auto my-auto py-4">
                        {/* Auth Card */}
                        <div className="bg-white dark:bg-[#0F1726] rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-2xl dark:shadow-black/60 border border-slate-200/80 dark:border-slate-800/80 p-7 sm:p-9">
                            {/* Card Header */}
                            <div className="mb-6 text-left">
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-cyan-400 text-xs font-mono font-semibold uppercase tracking-wider mb-3 border border-blue-200/60 dark:border-blue-800/40">
                                    <ExperimentOutlined />
                                    <span>Specialist Enrollment</span>
                                </div>
                                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                    Create your specialist account
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-500 dark:text-[#94A3B8] mt-1.5 leading-relaxed">
                                    Join the IVD-APS research, vision diagnostics, and parametric engineering platform.
                                </p>
                            </div>

                            {/* Register Form */}
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Full Name */}
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                                            Full Name
                                        </label>
                                        <Controller
                                            name="name"
                                            control={control}
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    prefix={<UserOutlined className="text-slate-400 dark:text-slate-500 mr-2 text-base" />}
                                                    placeholder="Dr. Eleanor Vance"
                                                    status={errors.name ? 'error' : ''}
                                                    className="h-[44px] rounded-xl shadow-sm ivd-auth-input"
                                                />
                                            )}
                                        />
                                        {errors.name && (
                                            <p className="text-red-500 text-xs mt-1.5 font-medium flex items-center gap-1">
                                                <span>•</span> {errors.name.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Email Address */}
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                                            Email Address
                                        </label>
                                        <Controller
                                            name="email"
                                            control={control}
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    prefix={<MailOutlined className="text-slate-400 dark:text-slate-500 mr-2 text-base" />}
                                                    placeholder="specialist@company.com"
                                                    status={errors.email ? 'error' : ''}
                                                    className="h-[44px] rounded-xl shadow-sm ivd-auth-input"
                                                />
                                            )}
                                        />
                                        {errors.email && (
                                            <p className="text-red-500 text-xs mt-1.5 font-medium flex items-center gap-1">
                                                <span>•</span> {errors.email.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Specialist Track Select */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                                        Specialist Track
                                    </label>
                                    <Controller
                                        name="role"
                                        control={control}
                                        render={({ field }) => (
                                            <Select
                                                {...field}
                                                className="w-full h-[44px] shadow-sm [&>.ant-select-selector]:!rounded-xl ivd-auth-select"
                                                status={errors.role ? 'error' : ''}
                                                popupClassName="ivd-select-dropdown"
                                                defaultValue="researcher"
                                            >
                                                <Option value="researcher">
                                                    <div className="flex items-center gap-2 py-0.5">
                                                        <CompassOutlined className="text-blue-500 dark:text-cyan-400" />
                                                        <span className="font-medium">Research Specialist</span>
                                                        <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-auto font-mono">Vision & ML Analysis</span>
                                                    </div>
                                                </Option>
                                                <Option value="engineer">
                                                    <div className="flex items-center gap-2 py-0.5">
                                                        <CompassOutlined className="text-blue-500 dark:text-cyan-400" />
                                                        <span className="font-medium">Inspection & CAD Engineer</span>
                                                        <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-auto font-mono">FEA & STEP CAD</span>
                                                    </div>
                                                </Option>
                                                <Option value="viewer">
                                                    <div className="flex items-center gap-2 py-0.5">
                                                        <CompassOutlined className="text-blue-500 dark:text-cyan-400" />
                                                        <span className="font-medium">Viewer / Quality Auditor</span>
                                                        <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-auto font-mono">Reports & Compliance</span>
                                                    </div>
                                                </Option>
                                            </Select>
                                        )}
                                    />
                                    {errors.role && (
                                        <p className="text-red-500 text-xs mt-1.5 font-medium flex items-center gap-1">
                                            <span>•</span> {errors.role.message}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Password */}
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                                            Password
                                        </label>
                                        <Controller
                                            name="password"
                                            control={control}
                                            render={({ field }) => (
                                                <Input.Password
                                                    {...field}
                                                    prefix={<LockOutlined className="text-slate-400 dark:text-slate-500 mr-2 text-base" />}
                                                    placeholder="Create secure password"
                                                    iconRender={(visible) =>
                                                        visible ? (
                                                            <EyeTwoTone twoToneColor={isDark ? '#38BDF8' : '#2563EB'} />
                                                        ) : (
                                                            <EyeInvisibleOutlined className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300" />
                                                        )
                                                    }
                                                    status={errors.password ? 'error' : ''}
                                                    className="h-[44px] rounded-xl shadow-sm ivd-auth-input"
                                                />
                                            )}
                                        />
                                        {errors.password && (
                                            <p className="text-red-500 text-xs mt-1.5 font-medium flex items-center gap-1">
                                                <span>•</span> {errors.password.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Confirm Password */}
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                                            Confirm Password
                                        </label>
                                        <Controller
                                            name="confirmPassword"
                                            control={control}
                                            render={({ field }) => (
                                                <Input.Password
                                                    {...field}
                                                    prefix={<LockOutlined className="text-slate-400 dark:text-slate-500 mr-2 text-base" />}
                                                    placeholder="Repeat your password"
                                                    iconRender={(visible) =>
                                                        visible ? (
                                                            <EyeTwoTone twoToneColor={isDark ? '#38BDF8' : '#2563EB'} />
                                                        ) : (
                                                            <EyeInvisibleOutlined className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300" />
                                                        )
                                                    }
                                                    status={errors.confirmPassword ? 'error' : ''}
                                                    className="h-[44px] rounded-xl shadow-sm ivd-auth-input"
                                                />
                                            )}
                                        />
                                        {errors.confirmPassword && (
                                            <p className="text-red-500 text-xs mt-1.5 font-medium flex items-center gap-1">
                                                <span>•</span> {errors.confirmPassword.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Password Strength Feedback */}
                                {watchPassword && (
                                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-800/80 space-y-2">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-600 dark:text-slate-400 font-medium">Password Strength:</span>
                                            <span className={`font-mono font-bold ${
                                                passwordStrength.score === 4 ? 'text-emerald-500' :
                                                passwordStrength.score === 3 ? 'text-blue-500 dark:text-cyan-400' :
                                                passwordStrength.score === 2 ? 'text-amber-500' : 'text-red-500'
                                            }`}>
                                                {passwordStrength.label}
                                            </span>
                                        </div>
                                        {/* Progress segments */}
                                        <div className="grid grid-cols-4 gap-1.5 h-1.5">
                                            {[1, 2, 3, 4].map((seg) => (
                                                <div
                                                    key={seg}
                                                    className={`h-full rounded-full transition-all duration-300 ${
                                                        seg <= passwordStrength.score
                                                            ? passwordStrength.color
                                                            : 'bg-slate-200 dark:bg-slate-800'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                        {/* Requirements chips */}
                                        <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                                            <span className="flex items-center gap-1">
                                                {hasMinLength ? <CheckCircleFilled className="text-emerald-500" /> : <CloseCircleOutlined className="text-slate-400" />}
                                                <span>6+ chars</span>
                                            </span>
                                            <span className="flex items-center gap-1">
                                                {hasUpperLower ? <CheckCircleFilled className="text-emerald-500" /> : <CloseCircleOutlined className="text-slate-400" />}
                                                <span>Upper & Lower</span>
                                            </span>
                                            <span className="flex items-center gap-1">
                                                {hasNumberOrSymbol ? <CheckCircleFilled className="text-emerald-500" /> : <CloseCircleOutlined className="text-slate-400" />}
                                                <span>Number / Symbol</span>
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <div className="pt-2">
                                    <Button
                                        type="primary"
                                        htmlType="submit"
                                        block
                                        disabled={isLoading}
                                        className="h-[46px] rounded-xl text-sm font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 active:from-blue-800 active:to-blue-900 text-white border-0 shadow-lg shadow-blue-600/25 hover:shadow-blue-600/35 transition-all flex items-center justify-center gap-2"
                                    >
                                        {isLoading ? (
                                            <Spin size="small" />
                                        ) : (
                                            <>
                                                <span>Create Specialist Account</span>
                                                <ArrowRightIcon className="w-4 h-4" />
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </form>

                            {/* Divider & Switch to Login */}
                            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/80 text-center">
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                                    Already have a specialist account?{' '}
                                    <Link
                                        to="/login"
                                        className="font-semibold text-blue-600 dark:text-cyan-400 hover:text-blue-700 dark:hover:text-cyan-300 hover:underline transition-colors ml-1 inline-flex items-center gap-0.5"
                                    >
                                        Sign In
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Footer Legal & Compliance Links */}
                    <div className="w-full max-w-lg mx-auto pt-6 text-center">
                        <div className="flex items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                            <button
                                type="button"
                                onClick={() => setPolicyVisible(true)}
                                className="hover:text-blue-600 dark:hover:text-cyan-400 hover:underline transition-colors"
                            >
                                Privacy Policy
                            </button>
                            <span className="text-slate-300 dark:text-slate-700">•</span>
                            <button
                                type="button"
                                onClick={() => setTermsVisible(true)}
                                className="hover:text-blue-600 dark:hover:text-cyan-400 hover:underline transition-colors"
                            >
                                Terms of Service
                            </button>
                        </div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-2 font-mono">
                            IVD-APS AI Platform © {new Date().getFullYear()} • Enterprise Grade Security
                        </p>
                    </div>
                </div>
            </div>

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
