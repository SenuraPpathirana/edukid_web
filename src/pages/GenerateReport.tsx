import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '@/components/layouts/AdminSidebar';
import { reportsService, Report } from '../services/reports.service';
import {
  FileText,
  Download,
  Printer,
  Eye,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileBarChart,
  Loader2,
  AlertCircle,
  BarChart3,
  Calendar,
  User,
  Users,
  FileQuestion,
  Gamepad2,
  TrendingUp,
  Clock,
  CreditCard,
  Award,
  Settings,
  Upload,
  FolderOpen,
  Menu,
  Save,
  X,
} from 'lucide-react';

// €”——€ Dynamic table helpers €”—————————————————————————————————————————————————€

type Row = Record<string, unknown>;

function getTableConfig(reportType: string, content: Record<string, unknown>) {
  switch (reportType) {
    case 'Parent Report': {
      const rows = (content.users as Row[]) || [];
      const columns = ['Name', 'Email', 'Account Status', 'Gender', 'Language', 'Join Date'];
      const render = (r: Row) => [
        `${r.fname} ${r.lname}`,
        r.email,
        r.account_status,
        r.gender || '—',
        r.default_language || '—',
        r.join_date ? String(r.join_date).split('T')[0] : '—',
      ];
      return { columns, rows, render };
    }
    case 'Kid Profile Report': {
      const rows = (content.kids as Row[]) || [];
      const columns = ['Name', 'Age', 'Grade', 'Medium', 'Parent'];
      const render = (r: Row) => {
        const u = r.user as Row | undefined;
        return [
          `${r.fname} ${r.lname}`,
          r.age,
          r.grade || '—',
          r.medium || '—',
          u ? `${u.fname} ${u.lname}` : '—',
        ];
      };
      return { columns, rows, render };
    }
    case 'Quiz Performance Report': {
      const rows = (content.quiz_attempts as Row[]) || [];
      const columns = ['Kid', 'Quiz Title', 'Subject', 'Score', 'Status', 'Attempts'];
      const render = (r: Row) => {
        const q = r.quiz as Row | undefined;
        const k = r.kid_profile as Row | undefined;
        return [
          k ? `${k.fname} ${k.lname}` : '—',
          q?.title || '—',
          q?.subject || '—',
          r.score ?? '—',
          r.completion_status,
          r.attempt_count,
        ];
      };
      return { columns, rows, render };
    }
    case 'Game Performance Report': {
      const rows = (content.game_sessions as Row[]) || [];
      const columns = ['Kid', 'Game Title', 'Subject', 'Score', 'Attempts', 'Play Date'];
      const render = (r: Row) => {
        const g = r.game as Row | undefined;
        const k = r.kid_profile as Row | undefined;
        return [
          k ? `${k.fname} ${k.lname}` : '—',
          g?.title || '—',
          g?.subject || '—',
          r.score ?? '—',
          r.attempts,
          r.play_date,
        ];
      };
      return { columns, rows, render };
    }
    case 'Progress Report': {
      const rows = (content.progress_records as Row[]) || [];
      const columns = ['Kid', 'Grade', 'Total Quizzes', 'Total Games', 'Score', 'Last Updated'];
      const render = (r: Row) => {
        const k = r.kid_profile as Row | undefined;
        return [
          k ? `${k.fname} ${k.lname}` : '—',
          k?.grade || '—',
          r.total_quizzes,
          r.total_games,
          r.score ?? '—',
          r.last_updated ? String(r.last_updated).split('T')[0] : '—',
        ];
      };
      return { columns, rows, render };
    }
    case 'Subscription Report': {
      const rows = (content.subscriptions as Row[]) || [];
      const columns = ['User', 'Billing Period', 'Amount', 'Payment Status', 'Start Date', 'Renewal Date'];
      const render = (r: Row) => {
        const u = r.user as Row | undefined;
        return [
          u ? `${u.fname} ${u.lname}` : '—',
          r.billing_period,
          `LKR ${r.total_amount}`,
          r.payment_status,
          r.subscribed_date,
          r.renewal_date || '—',
        ];
      };
      return { columns, rows, render };
    }
    case 'Transaction Report': {
      const rows = (content.transactions as Row[]) || [];
      const columns = ['Transaction ID', 'Amount', 'Method', 'Status', 'Date'];
      const render = (r: Row) => [
        r.transaction_id,
        `LKR ${r.amount}`,
        r.method || '—',
        r.status,
        r.transaction_date,
      ];
      return { columns, rows, render };
    }
    case 'Timer / Screen Time Report': {
      const rows = (content.timer_sessions as Row[]) || [];
      const columns = ['Kid', 'Start Time', 'End Time', 'Total Time (min)', 'Status'];
      const render = (r: Row) => {
        const k = r.kid_profile as Row | undefined;
        return [
          k ? `${k.fname} ${k.lname}` : '—',
          r.start_time ? String(r.start_time).replace('T', ' ').split('.')[0] : '—',
          r.end_time ? String(r.end_time).replace('T', ' ').split('.')[0] : '—',
          r.total_time != null ? Math.round(Number(r.total_time) / 60) : '—',
          r.status,
        ];
      };
      return { columns, rows, render };
    }
    case 'Certificate Report': {
      const rows = (content.certificates as Row[]) || [];
      const columns = ['Certificate ID', 'Kid', 'Issue Date', 'Status'];
      const render = (r: Row) => {
        const p = r.progress as Row | undefined;
        const k = p?.kid_profile as Row | undefined;
        return [
          r.certificate_id,
          k ? `${k.fname} ${k.lname}` : '—',
          r.issue_date,
          r.status,
        ];
      };
      return { columns, rows, render };
    }
    case 'Content Upload Report': {
      const rows = (content.content_items as Row[]) || [];
      const columns = ['Title', 'Type', 'Subject', 'Grade', 'Language', 'Access Type', 'Uploaded Date'];
      const render = (r: Row) => [
        r.title || '—',
        r._type || '—',
        r.subject || '—',
        r.grade || '—',
        r.language || '—',
        r.access_type || '—',
        r.uploaded_date || '—',
      ];
      return { columns, rows, render };
    }
    default:
      return { columns: [], rows: [], render: () => [] };
  }
}

function downloadCSV(columns: string[], rows: Row[], render: (r: Row) => unknown[], filename: string) {
  const header = columns.join(',');
  const body = rows
    .map(r => render(r).map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

// €”——€ Component €”——————————————————————————————————————————————————————————————€

export default function GenerateReport() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [reportType, setReportType] = useState('');
  const [reportName, setReportName] = useState('');
  const [exportFormat, setExportFormat] = useState<'pdf' | 'csv' | 'excel'>('csv');
  const [showPreview, setShowPreview] = useState(false);

  // API state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState('');
  const [generatedReport, setGeneratedReport] = useState<Report | null>(null);
  const [savedReports, setSavedReports] = useState<Report[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Expandable sections state
  const [expandedSections, setExpandedSections] = useState({
    timeFilters: true,
    parentFilters: false,
    kidFilters: false,
    quizFilters: false,
    gameFilters: false,
    progressFilters: false,
    timerFilters: false,
    subscriptionFilters: false,
    certificateFilters: false,
    outputConfig: false,
  });

  // Filter states
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [accountStatus, setAccountStatus] = useState('');
  const [gender, setGender] = useState('');
  const [language, setLanguage] = useState('');
  const [ageMin, setAgeMin] = useState('');
  const [ageMax, setAgeMax] = useState('');
  const [grade, setGrade] = useState('');
  const [premiumStatus, setPremiumStatus] = useState('');
  const [subject, setSubject] = useState('');
  const [accessType, setAccessType] = useState('');
  const [scoreMin, setScoreMin] = useState('');
  const [scoreMax, setScoreMax] = useState('');
  const [subscriptionStatus, setSubscriptionStatus] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [transactionStatus, setTransactionStatus] = useState('');
  const [certificateStatus, setCertificateStatus] = useState('');
  const [certificateId, setCertificateId] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [durationMin, setDurationMin] = useState('');
  const [durationMax, setDurationMax] = useState('');
  const [groupBy, setGroupBy] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Load saved reports on mount
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await reportsService.getReports();
        setSavedReports(res.reports || []);
      } catch (e) {
        console.error('Failed to load reports:', e);
      } finally {
        setIsLoadingReports(false);
      }
    };
    fetchReports();
  }, []);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section as keyof typeof prev],
    }));
  };

  const buildFilters = () => ({
    ...(fromDate && { from_date: fromDate }),
    ...(toDate && { to_date: toDate }),
    ...(parentEmail && { email: parentEmail }),
    ...(accountStatus && { account_status: accountStatus }),
    ...(gender && { gender }),
    ...(language && { default_language: language }),
    ...(ageMin && { age_min: Number(ageMin) }),
    ...(ageMax && { age_max: Number(ageMax) }),
    ...(grade && { grade }),
    ...(premiumStatus && premiumStatus !== 'all' && { premium_status: premiumStatus }),
    ...(subject && { subject }),
    ...(accessType && { access_type: accessType }),
    ...(scoreMin && { score_min: Number(scoreMin) }),
    ...(scoreMax && { score_max: Number(scoreMax) }),
    ...(subscriptionStatus && { payment_status: subscriptionStatus }),
    ...(paymentMethod && { method: paymentMethod }),
    ...(transactionStatus && { status: transactionStatus }),
    ...(certificateStatus && { status: certificateStatus }),
    ...(certificateId && { certificate_id: certificateId }),
    ...(issueDate && { issue_date: issueDate }),
    ...(durationMin && { duration_min: Number(durationMin) }),
    ...(durationMax && { duration_max: Number(durationMax) }),
    ...(groupBy && { group_by: groupBy }),
    ...(sortBy && { sort_by: sortBy }),
    sort_order: sortOrder,
  });

  const handleGenerateReport = async () => {
    setGenerateError('');
    setIsGenerating(true);
    try {
      const res = await reportsService.generateReport({
        report_name: reportName,
        report_type: reportType,
        filters: buildFilters(),
        format: exportFormat,
      });
      setGeneratedReport(res.report);
      setShowPreview(true);
      // Add to saved reports list
      setSavedReports(prev => [res.report, ...prev]);
    } catch (e: unknown) {
      setGenerateError(e instanceof Error ? e.message : 'Failed to generate report');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    setDeletingId(reportId);
    try {
      await reportsService.deleteReport(reportId);
      setSavedReports(prev => prev.filter(r => r.report_id !== reportId));
      if (generatedReport?.report_id === reportId) {
        setGeneratedReport(null);
        setShowPreview(false);
      }
    } catch (e) {
      console.error('Failed to delete report:', e);
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportReport = () => {
    if (!generatedReport?.content) return;
    const { columns, rows, render } = getTableConfig(reportType, generatedReport.content);
    if (exportFormat === 'csv') {
      downloadCSV(columns, rows, render, `${reportName || reportType}.csv`);
    } else {
      // For pdf/excel €€“ open the filepath if available
      if (generatedReport.filepath) {
        window.open(generatedReport.filepath, '_blank');
      }
    }
  };

  const reportTypes = [
    'Parent Report',
    'Kid Profile Report',
    'Quiz Performance Report',
    'Game Performance Report',
    'Progress Report',
    'Subscription Report',
    'Transaction Report',
    'Timer / Screen Time Report',
    'Certificate Report',
    'Content Upload Report',
  ];

  // Build table config for the current preview
  const tableConfig = generatedReport?.content
    ? getTableConfig(reportType, generatedReport.content as Record<string, unknown>)
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Sidebar */}
      <AdminSidebar isOpen={sidebarOpen} />

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
          <div className="px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
              >
                <Menu className="w-6 h-6 text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Generate Report</h1>
                <p className="text-sm text-slate-500">Create and export custom reports with advanced filters</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleGenerateReport}
                disabled={!reportType || !reportName || isGenerating}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Eye className="w-5 h-5" />
                    Generate Report
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          <div className="grid grid-cols-12 gap-6">
            {/* Left Column - Filters */}
            <div className="col-span-9 space-y-6">

        {/* Report Type Selection */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-800">Report Type</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Select Report Type <span className="text-red-500">*</span>
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              >
                <option value="">Choose report type...</option>
                {reportTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Report Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={reportName}
                onChange={(e) => setReportName(e.target.value)}
                placeholder="Enter report name..."
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            </div>
          </div>
        </div>

        {/* Time-Based Filters */}
        <div className="bg-white rounded-2xl border-2 border-slate-200 overflow-hidden shadow-lg">
          <button
            onClick={() => toggleSection('timeFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              Date Range Filters
            </h3>
            {expandedSections.timeFilters ? <ChevronUp className="w-5 h-5 text-indigo-600" /> : <ChevronDown className="w-5 h-5 text-indigo-600" />}
          </button>
          {expandedSections.timeFilters && (
            <div className="px-6 pb-6 space-y-4 bg-gradient-to-br from-indigo-50/30 to-purple-50/30">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">From Date</label>
                  <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">To Date</label>
                  <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Parent-Based Filters */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('parentFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <User className="w-5 h-5 text-indigo-600" />
              Parent Filters
            </h3>
            {expandedSections.parentFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.parentFilters && (
            <div className="px-6 pb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Parent Email</label>
                <input type="email" value={parentEmail} onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="Search by email..."
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Account Status</label>
                <select value={accountStatus} onChange={(e) => setAccountStatus(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All</option>
                  <option value="Free">Free</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Default Language</label>
                <select value={language} onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All</option>
                  <option value="sinhala">à·ƒà·’à¶‚à·„à¶½</option>
                  <option value="tamil">à®¤à®®à®¿à®´à¯</option>
                  <option value="english">English</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Kid-Based Filters */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('kidFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-600" />
              Kid Profile Filters
            </h3>
            {expandedSections.kidFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.kidFilters && (
            <div className="px-6 pb-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Min Age</label>
                  <input type="number" value={ageMin} onChange={(e) => setAgeMin(e.target.value)} placeholder="Min"
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Max Age</label>
                  <input type="number" value={ageMax} onChange={(e) => setAgeMax(e.target.value)} placeholder="Max"
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Grade</label>
                <select value={grade} onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All Grades</option>
                  {['1', '2', '3', '4', '5'].map(g => <option key={g} value={g}>Grade {g}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Premium Status</label>
                <div className="flex gap-4">
                  {['all', 'free', 'premium'].map(v => (
                    <label key={v} className="flex items-center capitalize">
                      <input type="radio" name="premiumStatus" value={v}
                        checked={premiumStatus === v || (v === 'all' && !premiumStatus)}
                        onChange={(e) => setPremiumStatus(e.target.value === 'all' ? '' : e.target.value)}
                        className="mr-2 text-primary focus:ring-primary/20" />
                      {v.charAt(0).toUpperCase() + v.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quiz-Based Filters */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('quizFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <FileQuestion className="w-5 h-5 text-indigo-600" />
              Quiz Filters
            </h3>
            {expandedSections.quizFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.quizFilters && (
            <div className="px-6 pb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Subject</label>
                <select value={subject} onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All Subjects</option>
                  {['mathematics', 'science', 'english', 'sinhala', 'tamil', 'history', 'geography', 'ict'].map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Access Type</label>
                <div className="flex gap-4">
                  {['free', 'premium'].map(v => (
                    <label key={v} className="flex items-center capitalize">
                      <input type="checkbox" value={v} checked={accessType.includes(v)}
                        onChange={(e) => setAccessType(e.target.checked ? v : '')}
                        className="mr-2 text-primary focus:ring-primary/20" />
                      {v.charAt(0).toUpperCase() + v.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Min Score</label>
                  <input type="number" value={scoreMin} onChange={(e) => setScoreMin(e.target.value)} placeholder="0"
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Max Score</label>
                  <input type="number" value={scoreMax} onChange={(e) => setScoreMax(e.target.value)} placeholder="100"
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Game-Based Filters */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('gameFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-indigo-600" />
              Game Filters
            </h3>
            {expandedSections.gameFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.gameFilters && (
            <div className="px-6 pb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Subject</label>
                <select value={subject} onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All Subjects</option>
                  {['mathematics', 'science', 'english', 'sinhala', 'tamil', 'history', 'geography', 'ict'].map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Grade</label>
                <select value={grade} onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All Grades</option>
                  {['1', '2', '3', '4', '5'].map(g => <option key={g} value={g}>Grade {g}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Progress & Performance Filters */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('progressFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              Progress & Performance Filters
            </h3>
            {expandedSections.progressFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.progressFilters && (
            <div className="px-6 pb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Minimum Average Score</label>
                <input type="number" value={scoreMin} onChange={(e) => setScoreMin(e.target.value)}
                  placeholder="Minimum average score"
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
              </div>
            </div>
          )}
        </div>

        {/* Timer Filters */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('timerFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-600" />
              Screen Time Filters
            </h3>
            {expandedSections.timerFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.timerFilters && (
            <div className="px-6 pb-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Min Duration (min)</label>
                  <input type="number" value={durationMin} onChange={(e) => setDurationMin(e.target.value)} placeholder="0"
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Max Duration (min)</label>
                  <input type="number" value={durationMax} onChange={(e) => setDurationMax(e.target.value)} placeholder="999"
                    className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Subscription & Payment Filters */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('subscriptionFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-indigo-600" />
              Subscription & Payment Filters
            </h3>
            {expandedSections.subscriptionFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.subscriptionFilters && (
            <div className="px-6 pb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Payment Status</label>
                <select value={subscriptionStatus} onChange={(e) => setSubscriptionStatus(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Payment Method</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="paypal">PayPal</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Transaction Status</label>
                <select value={transactionStatus} onChange={(e) => setTransactionStatus(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All</option>
                  <option value="Success">Success</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Certificate Filters */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('certificateFilters')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              Certificate Filters
            </h3>
            {expandedSections.certificateFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.certificateFilters && (
            <div className="px-6 pb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Certificate Status</label>
                <select value={certificateStatus} onChange={(e) => setCertificateStatus(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">All</option>
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Revoked">Revoked</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Certificate ID</label>
                <input type="text" value={certificateId} onChange={(e) => setCertificateId(e.target.value)}
                  placeholder="Search by certificate ID..."
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Issue Date</label>
                <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary" />
              </div>
            </div>
          )}
        </div>

        {/* Output Configuration */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <button onClick={() => toggleSection('outputConfig')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-accent transition-colors">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Settings className="w-5 h-5 text-indigo-600" />
              Output Configuration
            </h3>
            {expandedSections.outputConfig ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
          {expandedSections.outputConfig && (
            <div className="px-6 pb-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Group By</label>
                <select value={groupBy} onChange={(e) => setGroupBy(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">None</option>
                  <option value="date">Date</option>
                  <option value="grade">Grade</option>
                  <option value="subject">Subject</option>
                  <option value="status">Status</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Sort By</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card">
                  <option value="">Default</option>
                  <option value="date">Date</option>
                  <option value="name">Name</option>
                  <option value="score">Score</option>
                  <option value="status">Status</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Sort Order</label>
                <div className="flex gap-4">
                  {(['asc', 'desc'] as const).map(v => (
                    <label key={v} className="flex items-center">
                      <input type="radio" name="sortOrder" value={v} checked={sortOrder === v}
                        onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                        className="mr-2 text-primary focus:ring-primary/20" />
                      {v === 'asc' ? 'Ascending' : 'Descending'}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Export Format selection (before generating) */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
          <div className="flex items-center gap-2 mb-4">
            <Upload className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-800">Export Format</h3>
          </div>
          <div className="flex gap-6">
            {(['csv', 'pdf', 'excel'] as const).map(f => (
              <label key={f} className="flex items-center uppercase font-semibold text-slate-700">
                <input type="radio" name="exportFormat" value={f} checked={exportFormat === f}
                  onChange={(e) => setExportFormat(e.target.value as typeof exportFormat)}
                  className="mr-2 w-4 h-4 text-indigo-600 focus:ring-indigo-500" />
                {f.toUpperCase()}
              </label>
            ))}
          </div>
        </div>

        {/* Error Banner */}
        {generateError && (
          <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border-2 border-red-200 rounded-xl text-red-600 text-sm font-semibold">
            <AlertCircle className="w-5 h-5 shrink-0" />
            {generateError}
          </div>
        )}
      </div>

      {/* Right Column - Summary & Actions */}
      <div className="col-span-3 space-y-6">
        {/* Report Summary */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <FileBarChart className="w-5 h-5" />
            Report Summary
          </h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm opacity-75 mb-1">Report Type</p>
              <p className="font-semibold">{reportType || 'Not selected'}</p>
            </div>
            <div>
              <p className="text-sm opacity-75 mb-1">Report Name</p>
              <p className="font-semibold">{reportName || 'Not set'}</p>
            </div>
            <div>
              <p className="text-sm opacity-75 mb-1">Export Format</p>
              <p className="font-semibold uppercase">{exportFormat}</p>
            </div>
            {fromDate && (
              <div>
                <p className="text-sm opacity-75 mb-1">Date Range</p>
                <p className="font-semibold text-sm">{fromDate} to {toDate || 'Now'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Help Card */}
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-amber-900 mb-2">💡 Tips</h3>
          <ul className="text-sm text-amber-800 space-y-2">
            <li>• Select report type first</li>
            <li>• Use filters to narrow results</li>
            <li>• Export in your preferred format</li>
            <li>• Save reports for later access</li>
          </ul>
        </div>
      </div>
    </div>

    {/* Report Preview Section */}
    {showPreview && generatedReport && tableConfig && (
      <div className="mt-6 bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-800">{reportName} — {tableConfig.rows.length} record(s)</h3>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExportReport}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download {exportFormat.toUpperCase()}
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-all flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
          </div>
        </div>

        {tableConfig.rows.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-12">No data found for the selected filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-indigo-50">
                <tr>
                  {tableConfig.columns.map(col => (
                    <th key={col} className="px-4 py-3 text-left font-semibold text-slate-800 whitespace-nowrap">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {tableConfig.rows.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    {tableConfig.render(row).map((cell, j) => (
                      <td key={j} className="px-4 py-3 whitespace-nowrap text-slate-700">{String(cell ?? '—')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    )}

    {/* Saved Reports Section */}
    <div className="mt-6 bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
      <div className="flex items-center gap-2 mb-4">
        <FolderOpen className="w-5 h-5 text-indigo-600" />
        <h3 className="text-lg font-bold text-slate-800">Saved Reports</h3>
      </div>
      {isLoadingReports ? (
        <div className="flex items-center justify-center py-12 text-slate-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">Loading reports…</span>
        </div>
      ) : savedReports.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-12">No saved reports yet.</p>
      ) : (
        <div className="space-y-3">
          {savedReports.map(report => (
            <div key={report.report_id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{report.report_type}</p>
                  <p className="text-sm text-slate-500">
                    Generated: {report.date_generated}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {report.filepath && (
                  <a href={report.filepath} target="_blank" rel="noreferrer"
                    className="p-2 hover:bg-indigo-100 rounded-lg transition-colors">
                    <Download className="w-5 h-5 text-indigo-600" />
                  </a>
                )}
                <button
                  onClick={() => handleDeleteReport(report.report_id)}
                  disabled={deletingId === report.report_id}
                  className="p-2 hover:bg-red-100 rounded-lg transition-colors disabled:opacity-50"
                >
                  {deletingId === report.report_id
                    ? <Loader2 className="w-5 h-5 text-red-600 animate-spin" />
                    : <Trash2 className="w-5 h-5 text-red-600" />
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </main>
</div>
</div>
  );
}
