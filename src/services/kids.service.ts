import { api } from '@/lib/api';

export interface KidProfile {
  kid_id: string;
  user_id: string;
  fname: string;
  lname: string;
  grade: string;
  age: number;
  medium?: string;
  created_date?: string;
  premium_status?: string;
  report_id?: string;
}

export interface CreateKidProfileData {
  firstName: string;
  lastName: string;
  grade: string;
  age: string;
  gender: string;
  medium?: string;
}

export interface UpdateKidProfileData {
  firstName?: string;
  lastName?: string;
  grade?: string;
  age?: string;
  gender?: string;
  medium?: string;
}

export interface KidProfileResponse {
  message: string;
  kid: KidProfile;
}

export interface KidsListResponse {
  kids: KidProfile[];
}

export const kidsService = {
  // Get all kid profiles for the authenticated user
  getKids: () =>
    api.get<KidsListResponse>('/kids'),

  // Create a new kid profile
  createKid: (data: CreateKidProfileData) =>
    api.post<KidProfileResponse>('/kids', data),

  // Update an existing kid profile
  updateKid: (id: string, data: UpdateKidProfileData) =>
    api.put<KidProfileResponse>(`/kids/${id}`, data),

  // Delete a kid profile
  deleteKid: (id: string) =>
    api.delete<{ message: string }>(`/kids/${id}`),
};
