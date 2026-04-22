import { api } from '@/lib/api';

export interface RegisterData {
  fname: string;
  lname: string;
  email: string;
  password: string;
  contact_number?: string;
  address?: string;
  gender?: string;
  role?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterResponse {
  message: string;
  user: {
    user_id: string;
    email: string;
    is_verified: boolean;
  };
  otp_debug?: string;
  dev_note?: string;
}

export interface LoginResponse {
  message: string;
  accessToken: string;
  user: {
    user_id: string;
    email: string;
    account_status: string;
    role?: string;
  };
}

export interface VerifyOtpResponse {
  message: string;
  accessToken?: string;
  user: {
    user_id: string;
    email: string;
    is_verified: boolean;
    account_status?: string;
    role?: string;
  };
}

export interface ForgotPasswordResponse {
  message: string;
  otp_debug?: string;
  dev_note?: string;
}

export interface VerifyResetOtpResponse {
  message: string;
  email: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export const authService = {
  // Register a new user
  register: (data: RegisterData) =>
    api.post<RegisterResponse>('/auth/register', data),

  // Verify email with OTP
  verifyOtp: (email: string, otp: string) =>
    api.post<VerifyOtpResponse>('/auth/verify-otp', { email, otp }),

  // Resend OTP for email verification
  resendOtp: (email: string) =>
    api.post<{ message: string; otp_debug?: string; dev_note?: string }>('/auth/resend-otp', { email }),

  // Login
  login: (data: LoginData) =>
    api.post<LoginResponse>('/auth/login', data),

  // Forgot password - request reset OTP
  forgotPassword: (email: string) =>
    api.post<ForgotPasswordResponse>('/auth/forgot-password', { email }),

  // Verify password reset OTP
  verifyResetOtp: (email: string, otp: string) =>
    api.post<VerifyResetOtpResponse>('/auth/verify-reset-otp', { email, otp }),

  // Reset password with new password
  resetPassword: (email: string, newPassword: string) =>
    api.post<ResetPasswordResponse>('/auth/reset-password', { email, newPassword }),
};

// Token management
export const tokenService = {
  setToken: (token: string) => {
    localStorage.setItem('accessToken', token);
  },

  getToken: () => {
    return localStorage.getItem('accessToken');
  },

  removeToken: () => {
    localStorage.removeItem('accessToken');
  },

  setUser: (user: any) => {
    localStorage.setItem('user', JSON.stringify(user));
  },

  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  removeUser: () => {
    localStorage.removeItem('user');
  },

  logout: () => {
    tokenService.removeToken();
    tokenService.removeUser();
  },
};

