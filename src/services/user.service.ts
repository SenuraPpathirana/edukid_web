import { api } from '@/lib/api';

export interface UserProfile {
  user_id: string;
  fname: string;
  lname: string;
  email: string;
  gender?: string;
  contact_number?: string;
  address?: string;
  default_language?: string;
  account_status: string;
  is_verified: boolean;
  role?: string;
  join_date?: string;
}

export interface UserProfileResponse {
  user: UserProfile;
}

export const userService = {
  // Get current user profile
  getProfile: () =>
    api.get<UserProfileResponse>('/users/me'),

  // Update user profile
  updateProfile: (data: Partial<UserProfile>) =>
    api.put<UserProfileResponse>('/users/me', data),

  // Submit an error report
  reportError: (data: { subject: string; message: string }) =>
    api.post<{ message: string }>('/users/me/report-error', data),
};
