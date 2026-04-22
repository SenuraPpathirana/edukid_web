import { api } from '@/lib/api';

export interface Certificate {
  certificate_id: string;
  issue_date: string;
  status: 'Active' | 'Revoked' | 'Pending';
  file_url?: string;
  progress_id: string;
  subscription_id: string;
  progress?: {
    kid_profile: {
      kid_id: string;
      fname: string;
      lname: string;
      user_id: string;
    };
  };
  subscription?: {
    subscription_id: string;
    billing_period: string;
    payment_status: string;
  };
}

export interface IssueCertificateRequest {
  progress_id: string;
  subscription_id: string;
  subject?: string;
  file_url?: string;
}

export interface SubjectEligibility {
  subject: string;
  kid_score: number;
  max_score: number;
  percentage: number;
  eligible: boolean;
  certificate_issued: boolean;
  file_url?: string | null;
}

export const certificatesService = {
  // Get all certificates for user's kids
  getUserCertificates: async () => {
    return api.get<{ certificates: Certificate[] }>('/certificates');
  },

  // Get certificates for specific kid
  getKidCertificates: async (kidId: string) => {
    return api.get<{ certificates: Certificate[] }>(`/certificates/kid/${kidId}`);
  },

  // Get specific certificate
  getCertificateById: async (certificateId: string) => {
    return api.get<Certificate>(`/certificates/${certificateId}`);
  },

  // Get per-subject score eligibility for a kid
  getSubjectEligibility: async (kidId: string) => {
    return api.get<{ kid_id: string; subjects: SubjectEligibility[] }>(
      `/certificates/subject-eligibility/${kidId}`
    );
  },

  // Issue new certificate
  issueCertificate: async (request: IssueCertificateRequest) => {
    return api.post<{ message: string; certificate: Certificate }>(
      '/certificates',
      request
    );
  },

  // Update certificate status
  updateCertificateStatus: async (
    certificateId: string,
    status: 'Active' | 'Revoked' | 'Pending'
  ) => {
    return api.patch<{ message: string; certificate: Certificate }>(
      `/certificates/${certificateId}/status`,
      { status }
    );
  },

  // Revoke certificate
  revokeCertificate: async (certificateId: string) => {
    return api.delete<{ message: string; certificate: Certificate }>(
      `/certificates/${certificateId}`
    );
  },
};
