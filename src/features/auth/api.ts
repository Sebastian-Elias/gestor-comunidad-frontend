//features/auth/api.ts
import axios from 'axios';
import type { LoginFormData, RegisterFormData, AuthResponse } from './types';

const API_URL = 'http://localhost:3000/auth';

export const login = async (data: LoginFormData): Promise<AuthResponse> => {
  const response = await axios.post(`${API_URL}/login`, data);
  return response.data;
};

export const register = async (data: RegisterFormData): Promise<AuthResponse> => {
  const response = await axios.post(`${API_URL}/register`, data);
  return response.data;
};

export const getProfile = async (token: string): Promise<any> => {
  const response = await axios.get(`${API_URL}/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

export const forgotPassword = async (email: string): Promise<void> => {
  await axios.post(`${API_URL}/forgot-password`, { email });
};

export const resetPassword = async (token: string, password: string): Promise<void> => {
  await axios.post(`${API_URL}/reset-password?token=${token}`, { password });
};
