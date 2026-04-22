import React, { useState, useEffect } from 'react';
import { Bell, X, AlertCircle, Clock, User } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ErrorReport {
  error_report_id: string;
  user_id: string;
  subject: string;
  message: string;
  status: string;
  submitted_at: string;
  app_version?: string;
  device_info?: string;
  user: {
    user_id: string;
    fname: string;
    lname: string;
    email: string;
  };
}

const NotificationPanel: React.FC = () => {
  const [errorReports, setErrorReports] = useState<ErrorReport[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ErrorReport | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchErrorReports();
  }, []);

  const fetchErrorReports = async () => {
    try {
      const response = await api.get<{ reports: ErrorReport[] }>('/admin/error-reports?status=Pending');
      setErrorReports(response.reports || []);
      setUnreadCount(response.reports?.length || 0);
    } catch (error: any) {
      console.error('Failed to fetch error reports:', error);
    }
  };

  const handleReportClick = (report: ErrorReport) => {
    setSelectedReport(report);
    setIsDialogOpen(true);
    setIsOpen(false);
  };

  const handleStatusUpdate = async (reportId: string, status: string) => {
    try {
      await api.patch(`/admin/error-reports/${reportId}`, { status });
      
      toast({
        title: 'Status Updated',
        description: `Error report marked as ${status}`,
      });
      
      // Refresh the list
      fetchErrorReports();
      setIsDialogOpen(false);
    } catch (error: any) {
      toast({
        title: 'Failed to Update',
        description: error.message || 'Could not update error report status',
        variant: 'destructive',
      });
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

  return (
    <>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <button className="relative p-2 hover:bg-white/80 rounded-xl transition-all shadow-sm">
            <Bell className="w-6 h-6 text-indigo-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80 max-h-96 overflow-y-auto">
          <div className="p-3 border-b border-slate-200">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-indigo-600" />
              Error Reports ({unreadCount})
            </h3>
          </div>
          {errorReports.length === 0 ? (
            <div className="p-4 text-center text-slate-500 text-sm">
              No pending error reports
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {errorReports.map((report) => (
                <DropdownMenuItem
                  key={report.error_report_id}
                  onClick={() => handleReportClick(report)}
                  className="p-3 cursor-pointer hover:bg-indigo-50 border-b border-slate-100 last:border-0"
                >
                  <div className="flex flex-col gap-1 w-full">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-slate-800 line-clamp-1">
                        {report.subject}
                      </p>
                      <span className="text-xs text-slate-400 whitespace-nowrap flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatTimeAgo(report.submitted_at)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-600">
                      <User className="w-3 h-3" />
                      <span>{report.user.fname} {report.user.lname}</span>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2">
                      {report.message}
                    </p>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Error Report Detail Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-indigo-600" />
              Error Report Details
            </DialogTitle>
            <DialogDescription>
              Review and manage user-submitted error reports
            </DialogDescription>
          </DialogHeader>
          
          {selectedReport && (
            <div className="space-y-4">
              {/* Report Info */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">Subject</label>
                  <p className="text-sm font-semibold text-slate-800 mt-1">{selectedReport.subject}</p>
                </div>
                
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">Submitted By</label>
                  <p className="text-sm text-slate-800 mt-1">
                    {selectedReport.user.fname} {selectedReport.user.lname}
                  </p>
                  <p className="text-xs text-slate-500">{selectedReport.user.email}</p>
                </div>
                
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">Submitted At</label>
                  <p className="text-sm text-slate-800 mt-1">
                    {new Date(selectedReport.submitted_at).toLocaleString()}
                  </p>
                </div>
                
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase">Status</label>
                  <p className="text-sm text-slate-800 mt-1">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      {selectedReport.status}
                    </span>
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase block mb-2">Description</label>
                <div className="bg-white border border-slate-200 rounded-xl p-4 max-h-48 overflow-y-auto">
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">{selectedReport.message}</p>
                </div>
              </div>

              {/* Technical Details */}
              {(selectedReport.app_version || selectedReport.device_info) && (
                <div className="bg-slate-50 rounded-xl p-4 space-y-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase block">Technical Details</label>
                  {selectedReport.app_version && (
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold">App Version:</span> {selectedReport.app_version}
                    </p>
                  )}
                  {selectedReport.device_info && (
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold">Device:</span> {selectedReport.device_info}
                    </p>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => handleStatusUpdate(selectedReport.error_report_id, 'In Progress')}
                  className="flex-1 bg-blue-500 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-600 transition-colors"
                >
                  Mark In Progress
                </button>
                <button
                  onClick={() => handleStatusUpdate(selectedReport.error_report_id, 'Resolved')}
                  className="flex-1 bg-green-500 text-white px-4 py-2.5 rounded-xl font-semibold text-sm hover:bg-green-600 transition-colors"
                >
                  Mark Resolved
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default NotificationPanel;
