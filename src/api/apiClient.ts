// ============================================
// Axios API Client
// ============================================
import axios from 'axios';
import type { ApiError } from '@app-types/index';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Global error handling
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const apiError: ApiError = error.response?.data || {
            success: false,
            error: { code: 'NETWORK_ERROR', message: 'Network error. Please try again.' },
        };
        if (error.response?.status === 401) {
            localStorage.removeItem('auth_token');
            window.location.href = '/login';
        }
        return Promise.reject(apiError);
    },
);

export default apiClient;
