// ============================================
// Error Boundary Component
// ============================================
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button, Result } from 'antd';

interface Props { children: ReactNode; fallback?: ReactNode; }
interface State { hasError: boolean; error: Error | null; }

export default class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false, error: null };

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('ErrorBoundary caught:', error, info);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback || (
                <div className="flex items-center justify-center min-h-[400px] p-8">
                    <Result
                        status="error"
                        title="Something went wrong"
                        subTitle={this.state.error?.message || 'An unexpected error occurred'}
                        extra={
                            <Button type="primary" onClick={() => this.setState({ hasError: false, error: null })}>
                                Try Again
                            </Button>
                        }
                    />
                </div>
            );
        }
        return this.props.children;
    }
}
