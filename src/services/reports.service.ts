import { api } from '@/lib/api';

export interface Report {
  report_id: string;
  report_type: string;
  filepath: string;
  date_generated: string;
  content?: any;
}

export interface ReportFilters {
  email?: string;
  account_status?: string;
  gender?: string;
  default_language?: string;
  age_min?: number;
  age_max?: number;
  grade?: string;
  premium_status?: string;
  subject?: string;
  access_type?: string;
  completion_status?: string;
  score_min?: number;
  score_max?: number;
  from_date?: string;
  to_date?: string;
  payment_status?: string;
  status?: string;
  method?: string;
  duration_min?: number;
  duration_max?: number;
  certificate_id?: string;
  issue_date?: string;
  group_by?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface GenerateReportRequest {
  report_name: string;
  report_type: string;
  filters?: ReportFilters;
  format?: 'pdf' | 'csv' | 'excel';
}

export const reportsService = {
  // Generate a new report
  generateReport: async (request: GenerateReportRequest) => {
    return api.post<{ message: string; report: Report }>(
      '/reports/generate',
      request
    );
  },

  // Get all reports
  getReports: async () => {
    return api.get<{ reports: Report[] }>('/reports');
  },

  // Get specific report
  getReportById: async (reportId: string) => {
    return api.get<Report>(`/reports/${reportId}`);
  },

  // Delete report
  deleteReport: async (reportId: string) => {
    return api.delete<{ message: string }>(`/reports/${reportId}`);
  },
};
