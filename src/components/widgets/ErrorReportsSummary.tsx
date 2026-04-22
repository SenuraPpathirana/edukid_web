import React, { useState, useEffect } from 'react';
import { AlertCircle, Clock, User } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface ErrorReport {
  error_report_id: string;
  user_id: string;
  subject: string;
  message: string;
  status: string;
  submitted_at: string;
  user: {
    user_id: string;
    fname: string;
    lname: string;
    email: string;
  };
}

const ErrorReportsSummary: React.FC = () => {
  const [reports, setReports] = useState<ErrorReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchErrorReports();
  }, []);

  const fetchErrorReports = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<{ reports: ErrorReport[] }>('/admin/error-reports');
      setReports(response.reports || []);
    } catch (error: any) {
      console.error('Failed to fetch error reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimeAgo = (isoTime: string) => {
    const date = new Date(isoTime);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleMarkResolved = async (reportId: string) => {
    try {
      await api.patch(`/admin/error-reports/${reportId}`, { status: 'Resolved' });
      
      toast({
        title: 'Status Updated',
        description: 'Error report marked as Resolved',
      });
      
      // Refresh the reports list
      fetchErrorReports();
    } catch (error: any) {
      toast({
        title: 'Failed to Update',
        description: error.message || 'Could not update error report status',
        variant: 'destructive',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'In Progress') {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
          In Progress
        </span>
      );
    }
    if (status === 'Resolved') {
      return (
        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
          Resolved
        </span>
      );
    }
    return null; // No badge for Pending
  };

  const pendingReports = reports.filter(r => r.status === 'Pending');
  const inProgressReports = reports.filter(r => r.status === 'In Progress');
  const resolvedReports = reports.filter(r => r.status === 'Resolved');

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-5 shadow-lg border border-indigo-100/50">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-20 bg-slate-200 rounded-xl"></div>
            <div className="h-20 bg-slate-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-5 shadow-lg border border-indigo-100/50">
      <div className="flex items-center gap-2 mb-4">
        <AlertCircle className="w-5 h-5 text-indigo-600" />
        <h2 className="text-lg font-bold text-slate-800">Error Reports</h2>
      </div>

      {/* Stats Grid - Only In Progress and Resolved */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* In Progress */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 border border-blue-200">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-xs font-semibold text-blue-700">In Progress</span>
          </div>
          <p className="text-2xl font-bold text-blue-800">{inProgressReports.length}</p>
        </div>

        {/* Resolved */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-3 border border-green-200">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-xs font-semibold text-green-700">Resolved</span>
          </div>
          <p className="text-2xl font-bold text-green-800">{resolvedReports.length}</p>
        </div>
      </div>

      {/* All Reports List with Details */}
      {reports.length > 0 ? (
        <div className="space-y-3">
          {reports.slice(0, 5).map((report) => (
            <div key={report.error_report_id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-800 mb-1">{report.subject}</h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      <span>{report.user.fname} {report.user.lname}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatTimeAgo(report.submitted_at)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 items-end">
                  {getStatusBadge(report.status)}
                  {report.status === 'In Progress' && (
                    <button
                      onClick={() => handleMarkResolved(report.error_report_id)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-green-500 text-white hover:bg-green-600 transition-colors"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
              <p className="text-xs text-slate-600 line-clamp-2">{report.message}</p>
            </div>
          ))}
          {reports.length > 5 && (
            <p className="text-xs text-slate-500 text-center pt-2">
              +{reports.length - 5} more reports
            </p>
          )}
        </div>
      ) : (
        <div className="text-center py-6 text-slate-500 text-sm">
          No error reports submitted yet
        </div>
      )}
    </div>
  );
};

export default ErrorReportsSummary;
