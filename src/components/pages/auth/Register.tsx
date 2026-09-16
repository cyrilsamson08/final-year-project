import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Button, message, Spin, Select } from 'antd';
import { UserOutlined, MailOutlined, LockOutlined, EyeInvisibleOutlined, EyeTwoTone, ExperimentOutlined, CompassOutlined, RadarChartOutlined } from '@ant-design/icons';
import { registerSchema, type RegisterFormValues } from '@utils/validators';
import { authApi } from '@api/index';

const { Option } = Select;

export default function Register() {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: { name: '', email: '', password: '', confirmPassword: '', role: 'researcher' },
    });

    const onSubmit = async (values: RegisterFormValues) => {
        setIsLoading(true);
        try {
            // Strip confirmPassword — backend only needs name, email, password, role
            const { confirmPassword: _cp, ...payload } = values;
            await authApi.register(payload as typeof values);
            message.success('Account created successfully. Please log in.');
            setTimeout(() => navigate('/login'), 1000);
        } catch (error: unknown) {
            const err = error as { error?: { message?: string } };
            message.error(err?.error?.message || 'Registration failed.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] py-12" style={{ fontFamily: "'Inter', sans-serif" }}>
            <style>
                {`
                .premium-input .ant-input, .premium-select .ant-select-selection-item {
                    color: #111827 !important;
                    caret-color: #2563EB !important;
                }
                .premium-input .ant-input::placeholder, .premium-select .ant-select-selection-placeholder {
                    color: #6B7280 !important;
                }
                .premium-input::selection, .premium-input *::selection {
                    background: rgba(37,99,235,0.20) !important;
                }
                /* Target the wrapper border and shadows */
                .premium-input, .premium-select .ant-select-selector {
                    background: #FFFFFF !important;
                    border-color: #D1D5DB !important;
                }
                .premium-input:hover, .premium-select:hover .ant-select-selector {
                    border-color: #94A3B8 !important;
                }
                .premium-input.ant-input-affix-wrapper-focused, .premium-input:focus-within, .premium-select.ant-select-focused .ant-select-selector {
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
                        <h2 className="text-[#0F172A] text-[24px] font-bold tracking-tight mb-1.5">Create Account</h2>
                        <p className="text-[#64748B] text-[14px]">Join the research workspace.</p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-[14px] font-medium text-[#111827] mb-[6px]">Full Name</label>
                            <Controller
                                name="name"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        prefix={<UserOutlined className="text-[#64748B] mr-2" />}
                                        placeholder="John Doe"
                                        status={errors.name ? 'error' : ''}
                                        className="h-[44px] rounded-lg shadow-sm premium-input"
                                    />
                                )}
                            />
                            {errors.name && <p className="text-red-500 text-[12px] mt-1.5">{errors.name.message}</p>}
                        </div>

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
                            <label className="block text-[14px] font-medium text-[#111827] mb-[6px]">Primary Role</label>
                            <Controller
                                name="role"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        className="w-full h-[44px] shadow-sm [&>.ant-select-selector]:!rounded-lg premium-select"
                                        status={errors.role ? 'error' : ''}
                                        popupClassName="premium-select-dropdown"
                                    >
                                        <Option value="researcher"><CompassOutlined className="mr-2 text-[#64748B]" /> Lead Researcher</Option>
                                        <Option value="admin"><RadarChartOutlined className="mr-2 text-[#64748B]" /> Admin</Option>
                                    </Select>
                                )}
                            />
                            {errors.role && <p className="text-red-500 text-[12px] mt-1.5">{errors.role.message}</p>}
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
                                        placeholder="Create a password"
                                        iconRender={visible => visible ? <EyeTwoTone twoToneColor="#64748B" /> : <EyeInvisibleOutlined className="text-[#64748B]" />}
                                        status={errors.password ? 'error' : ''}
                                        className="h-[44px] rounded-lg shadow-sm premium-input"
                                    />
                                )}
                            />
                            {errors.password && <p className="text-red-500 text-[12px] mt-1.5">{errors.password.message}</p>}
                        </div>

                        <div>
                            <label className="block text-[14px] font-medium text-[#111827] mb-[6px]">Confirm Password</label>
                            <Controller
                                name="confirmPassword"
                                control={control}
                                render={({ field }) => (
                                    <Input.Password
                                        {...field}
                                        prefix={<LockOutlined className="text-[#64748B] mr-2" />}
                                        placeholder="Repeat your password"
                                        iconRender={visible => visible ? <EyeTwoTone twoToneColor="#64748B" /> : <EyeInvisibleOutlined className="text-[#64748B]" />}
                                        status={errors.confirmPassword ? 'error' : ''}
                                        className="h-[44px] rounded-lg shadow-sm premium-input"
                                    />
                                )}
                            />
                            {errors.confirmPassword && <p className="text-red-500 text-[12px] mt-1.5">{errors.confirmPassword.message}</p>}
                        </div>

                        <div className="pt-4">
                            <Button
                                type="primary"
                                htmlType="submit"
                                block
                                loading={isLoading}
                                className="h-[44px] rounded-lg text-[14px] font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] border-0 shadow-sm transition-all"
                            >
                                {isLoading ? <Spin size="small" /> : 'Create Account'}
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Footer Links */}
                <div className="mt-8 text-center flex flex-col gap-4">
                    <p className="text-[#64748B] text-[14px]">
                        Already have an account?{' '}
                        <span onClick={() => navigate('/login')} className="text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer font-medium transition-colors">
                            Sign In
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
