import axios from 'axios';
import type { AxiosError, InternalAxiosRequestConfig } from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const AUTH_SESSION_EXPIRED_EVENT = 'mcw:auth-session-expired';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const method = (config.method ?? 'get').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    const csrf = readCookie('mcw_csrf');
    if (csrf) {
      config.headers.set('X-CSRF-Token', csrf);
    }
  }
  return config;
});

let refreshPromise: Promise<void> | null = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as
      (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const url = original?.url ?? '';

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !url.includes('/auth/login') &&
      !url.includes('/auth/register') &&
      !url.includes('/auth/refresh') &&
      !url.includes('/auth/me')
    ) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = apiClient.post('/auth/refresh').then(() => undefined);
        }
        await refreshPromise;
        return apiClient(original);
      } catch (refreshError) {
        if (
          typeof window !== 'undefined' &&
          axios.isAxiosError(refreshError) &&
          refreshError.response?.status === 401
        ) {
          window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
        }
      } finally {
        refreshPromise = null;
      }
    }
    return Promise.reject(error);
  },
);

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message: string;
  errors: Array<{ field?: string; message: string }>;
}

export interface HealthStatus {
  service: string;
  environment: string;
  db: { status: 'connected' | 'disconnected'; mode: string };
  timestamp: string;
}

export async function fetchApiHealth(): Promise<HealthStatus> {
  const res = await apiClient.get<ApiEnvelope<HealthStatus>>('/health');
  return res.data.data;
}
