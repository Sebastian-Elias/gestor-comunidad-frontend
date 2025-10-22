//features/auth/types.ts
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  access_token: string;
}

export interface UserProfile {
  id: number;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}