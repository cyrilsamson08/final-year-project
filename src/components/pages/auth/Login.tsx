import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Button, Checkbox, message, Spin } from 'antd';
import { MailOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone, ExperimentOutlined } from '@ant-design/icons';
import { loginSchema, type LoginFormValues } from '@utils/validators';
import { useAuthStore } from '@store/authStore';
import { authApi } from '@api/index';

export default function Login() {
    const navigate = useNavigate();
    const setAuth = useAuthStore((s) => s.setAuth);
    const [isLoading, setIsLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: { email: '', password: '' },
    });

    const onSubmit = async (values: LoginFormValues) => {
        setIsLoading(true);
        try {
            const response = await authApi.login(values);
            const { user, token } = response.data.data;
            setAuth(user, token);
            if (rememberMe) localStorage.setItem('remember_me', 'true');

            message.success(`Welcome back, ${user.name}`);
            setTimeout(() => navigate('/app/dashboard'), 500);
        } catch (error: unknown) {
            const err = error as { error?: { message?: string } };
            message.error(err?.error?.message || 'Invalid credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC]" style={{ fontFamily: "'Inter', sans-serif" }}>
            <style>
                {`
                .premium-input .ant-input {
                    color: #111827 !important;
                    caret-color: #2563EB !important;
                }
                .premium-input .ant-input::placeholder {
                    color: #6B7280 !important;
                }
                .premium-input::selection, .premium-input *::selection {
                    background: rgba(37,99,235,0.20) !important;
                }
                /* Target the wrapper border and shadows */
                .premium-input {
                    background: #FFFFFF !important;
                    border-color: #D1D5DB !important;
                }
                .premium-input:hover {
                    border-color: #94A3B8 !important;
                }
                .premium-input.ant-input-affix-wrapper-focused, .premium-input:focus-within {
                    border-color: #2563EB !important;
                    box-shadow: 0 0 0 3px rgba(37,99,235,0.15) !important;
                }
                `}
            </style>

            <div className="w-full max-w-[440px] px-6">

                {/* Header Section */}
                <div className="flex flex-col items-center mb-8 text-center">
                    <div className="w-10 h-10 rounded-lg bg-white border border-[#E2E8F0] shadow-sm flex items-center justify-center text-[#2563EB] mb-4">
                        <ExperimentOutlined className="text-xl" />
                    </div>
                    <h1 className="text-[#0F172A] text-[20px] font-bold tracking-tight">AI R&D Platform</h1>
                    <p className="text-[#64748B] text-[12px] font-semibold uppercase tracking-widest mt-1">Enterprise Research Workspace</p>
                </div>

                {/* Main Card */}
                <div className="bg-white rounded-[16px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[#E2E8F0] p-8 sm:p-10">
                    <div className="text-center mb-8">
                        <h2 className="text-[#0F172A] text-[24px] font-bold tracking-tight mb-1.5">Welcome Back</h2>
                        <p className="text-[#64748B] text-[14px]">Sign in to your workspace.</p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div>
                            <label className="block text-[14px] font-medium text-[#111827] mb-[6px]">Email address</label>
                            <Controller
                                name="email"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        prefix={<MailOutlined className="text-[#64748B] mr-2" />}
                                        placeholder="name@company.com"
                                        status={errors.email ? 'error' : ''}
                                        className="h-[44px] rounded-lg shadow-sm premium-input"
                                    />
                                )}
                            />
                            {errors.email && <p className="text-red-500 text-[12px] mt-1.5">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className="block text-[14px] font-medium text-[#111827] mb-[6px]">Password</label>
                            <Controller
                                name="password"
                                control={control}
                                render={({ field }) => (
                                    <Input.Password
                                        {...field}
                                        prefix={<LockOutlined className="text-[#64748B] mr-2" />}
                                        placeholder="Enter your password"
                                        iconRender={visible => visible ? <EyeTwoTone twoToneColor="#64748B" /> : <EyeInvisibleOutlined className="text-[#64748B]" />}
                                        status={errors.password ? 'error' : ''}
                                        className="h-[44px] rounded-lg shadow-sm premium-input"
                                    />
                                )}
                            />
                            {errors.password && <p className="text-red-500 text-[12px] mt-1.5">{errors.password.message}</p>}
                        </div>

                        <div className="flex items-center justify-between pt-1 pb-3">
                            <Checkbox
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="text-[#374151] text-[14px]"
                            >
                                Remember me
                            </Checkbox>
                            <span className="text-[14px] text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer font-medium transition-colors">Forgot Password?</span>
                        </div>

                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            loading={isLoading}
                            className="h-[44px] rounded-lg text-[14px] font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] border-0 shadow-sm transition-all mb-3"
                        >
                            {isLoading ? <Spin size="small" /> : 'Sign In'}
                        </Button>

                        <Button
                            type="default"
                            block
                            onClick={() => {
                                setAuth(
                                    {
                                        id: '1',
                                        name: 'Dr. Rajesh Kumar',
                                        email: 'rajesh.kumar@siemens.com',
                                        role: 'researcher',
                                        department: 'Mechanical Engineering',
                                        createdAt: new Date().toISOString(),
                                    },
                                    'demo-jwt-token-bypass'
                                );
                                navigate('/app/dashboard');
                            }}
                            className="h-[44px] rounded-lg text-[14px] font-semibold border-[#2563EB] text-[#2563EB] hover:bg-[#EFF6FF] transition-all"
                        >
                            ⚡ Direct Demo Access (Skip Sign-In)
                        </Button>
                    </form>
                </div>

                {/* Footer Links */}
                <div className="mt-8 text-center flex flex-col gap-4">
                    <p className="text-[#64748B] text-[14px]">
                        Don't have an account?{' '}
                        <span onClick={() => navigate('/register')} className="text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer font-medium transition-colors">
                            Create Account
                        </span>
                    </p>
                    <div className="flex items-center justify-center gap-4 text-[#94A3B8] text-[13px]">
                        <span className="hover:text-[#64748B] cursor-pointer transition-colors">Privacy Policy</span>
                        <span>•</span>
                        <span className="hover:text-[#64748B] cursor-pointer transition-colors">Terms of Service</span>
                    </div>
                </div>

            </div>
        </div>
    );
}
