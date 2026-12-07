import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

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
