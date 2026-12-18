import { apiClient } from './api';
import type { ApiEnvelope } from './api';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  isActive?: boolean;
  createdAt?: string;
}

export interface AddressDTO {
  _id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export async function ensureCsrfToken(): Promise<void> {
  await apiClient.get('/auth/csrf');
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await apiClient.get<ApiEnvelope<{ user: AuthUser | null }>>('/auth/session');
    return res.data.data.user;
  } catch {
    return null;
  }
}

export async function loginApi(payload: {
  email: string;
  password: string;
  rememberMe?: boolean;
}): Promise<AuthUser> {
  const res = await apiClient.post<ApiEnvelope<{ user: AuthUser }>>('/auth/login', payload);
  return res.data.data.user;
}

export async function registerApi(payload: {
  name: string;
  email: string;
  country: string;
  phone: string;
  password: string;
  confirmPassword: string;
}): Promise<AuthUser> {
  const res = await apiClient.post<ApiEnvelope<{ user: AuthUser }>>('/auth/register', payload);
  return res.data.data.user;
}

export async function logoutApi(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function forgotPasswordApi(email: string): Promise<string> {
  const res = await apiClient.post<ApiEnvelope<{ accepted: boolean }>>('/auth/forgot-password', {
    email,
  });
  return res.data.message;
}

export async function resetPasswordApi(
  token: string,
  payload: { password: string; confirmPassword: string },
): Promise<string> {
  const res = await apiClient.post<ApiEnvelope<{ reset: boolean }>>(
    `/auth/reset-password/${token}`,
    payload,
  );
  return res.data.message;
}

export async function updateProfileApi(payload: {
  name: string;
  phone: string;
}): Promise<AuthUser> {
  const res = await apiClient.put<ApiEnvelope<AuthUser>>('/account/profile', payload);
  return res.data.data;
}

export async function changePasswordApi(payload: {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}): Promise<void> {
  await apiClient.put('/account/password', payload);
}

export async function fetchAddressesApi(): Promise<AddressDTO[]> {
  const res = await apiClient.get<ApiEnvelope<AddressDTO[]>>('/account/addresses');
  return res.data.data;
}

export async function createAddressApi(payload: Omit<AddressDTO, '_id'>): Promise<AddressDTO> {
  const res = await apiClient.post<ApiEnvelope<AddressDTO>>('/account/addresses', payload);
  return res.data.data;
}

export async function deleteAddressApi(id: string): Promise<void> {
  await apiClient.delete(`/account/addresses/${id}`);
}
