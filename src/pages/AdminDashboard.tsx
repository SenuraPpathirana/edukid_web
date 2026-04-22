import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Users, 
  BookOpen, 
  Gamepad2, 
  FileText, 
  Plus, 
  Upload, 
  TrendingUp,
  BarChart3,
  UserCircle,
  Loader2,
  Activity,
  Clock,
  Search,
  Menu
} from 'lucide-react';
import AdminSidebar from '@/components/layouts/AdminSidebar';
import NotificationPanel from '@/components/widgets/NotificationPanel';
import SubscriptionAnalytics from '@/components/widgets/SubscriptionAnalytics';
import ErrorReportsSummary from '@/components/widgets/ErrorReportsSummary';
import { tokenService } from '@/services/auth.service';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface DashboardStats {
  totalUsers: number;
  totalKids: number;
  activeTimers: number;
  activeMaterials: number;
  quizzesTaken: number;
  gameSessions: number;
  trends: {
    users: string;
    kids: string;
    timers: string;
    materials: string;
    quizzes: string;
    games: string;
  };
}

interface Activity {
  type: string;
  text: string;
  time: string;
  user_id?: string;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const statsResponse = await api.get<{ stats: DashboardStats }>('/statistics/dashboard');
      setStats(statsResponse.stats);

      const activitiesResponse = await api.get<{ activities: Activity[] }>('/statistics/activities?limit=5');
      setActivities(activitiesResponse.activities);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Dashboard',
        description: error.message || 'Could not fetch dashboard data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const statsConfig = stats ? [
    { label: t('admin.totalUsers'), value: stats.totalUsers.toLocaleString(), trend: stats.trends.users, icon: Users, color: 'from-blue-500 to-indigo-600' },
    { label: t('admin.activeMaterials'), value: stats.activeMaterials.toLocaleString(), trend: stats.trends.materials, icon: BookOpen, color: 'from-purple-500 to-pink-600' },
    { label: t('admin.quizzesTaken'), value: stats.quizzesTaken.toLocaleString(), trend: stats.trends.quizzes, icon: FileText, color: 'from-amber-500 to-orange-600' },
    { label: t('admin.gameSessions'), value: stats.gameSessions.toLocaleString(), trend: stats.trends.games, icon: Gamepad2, color: 'from-emerald-500 to-teal-600' },
  ] : [];

  const quickActions = [
    { label: t('admin.createQuiz'), icon: FileText, onClick: () => navigate('/admin/create-quiz'), color: 'from-amber-500 to-orange-600' },
    { label: t('admin.addNewUser'), icon: Plus, onClick: () => navigate('/admin/users'), color: 'from-blue-500 to-indigo-600' },
    { label: t('admin.addGame'), icon: Gamepad2, onClick: () => navigate('/admin/add-game'), color: 'from-emerald-500 to-teal-600' },
    { label: t('admin.uploadMaterial'), icon: Upload, onClick: () => navigate('/admin/materials-library'), color: 'from-purple-500 to-pink-600' },
  ];

  const formatTimeAgo = (isoTime: string) => {
    const date = new Date(isoTime);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return 'Today';
    if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
    if (diffDays === 7) return '1 week ago';
    
    return date.toLocaleDateString();
  };

  const currentUser = tokenService.getUser();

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
              
            </div>

            <div className="flex items-center gap-4">
              <NotificationPanel />
              
              <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-800">{currentUser?.name || 'Admin User'}</p>
                  <p className="text-xs text-slate-500">Administrator</p>
                </div>
                <button onClick={() => navigate('/admin/profile')} className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <UserCircle className="w-6 h-6 text-white" />
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-8">
          {isLoading ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-6">
              {/* Left Column - Main Content */}
              <div className="col-span-8 space-y-6">
                {/* Hero Banner */}
                <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
                  <div className="relative z-10">
                    <p className="text-sm font-semibold mb-2 opacity-90">ADMIN DASHBOARD</p>
                    <h1 className="text-3xl font-bold mb-4">Manage Your Educational Platform</h1>
                    <p className="text-lg opacity-90 mb-6">Monitor activities, manage content, and track performance</p>
                    <button 
                      onClick={() => navigate('/admin/generate-report')}
                      className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-indigo-50 transition-all shadow-lg inline-flex items-center gap-2"
                    >
                      <BarChart3 className="w-5 h-5" />
                      Generate Report
                    </button>
                  </div>
                </div>

                {/* Stats Grid */}
                {statsConfig.length > 0 && (
                  <div className="grid grid-cols-2 gap-6">
                    {statsConfig.map((stat, index) => (
                      <div key={index} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all group">
                        <div className="flex items-start justify-between mb-4">
                          <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-md group-hover:scale-110 transition-transform`}>
                            <stat.icon className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex items-center gap-1 text-emerald-600 text-sm font-semibold">
                            <TrendingUp className="w-4 h-4" />
                            <span>{stat.trend}</span>
                          </div>
                        </div>
                        <h3 className="text-3xl font-bold text-slate-800 mb-1">{stat.value}</h3>
                        <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                  <div className="flex items-center gap-2 mb-6">
                    <Activity className="w-6 h-6 text-indigo-600" />
                    <h2 className="text-xl font-bold text-slate-800">{t('admin.quickActions')}</h2>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {quickActions.map((action, index) => (
                      <button
                        key={index}
                        onClick={action.onClick}
                        className={`bg-gradient-to-br ${action.color} text-white rounded-xl p-6 flex flex-col items-center justify-center gap-3 hover:scale-105 transition-all shadow-md hover:shadow-xl`}
                      >
                        <action.icon className="w-8 h-8" />
                        <span className="text-sm font-semibold text-center">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Learning Material Management */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                  <div className="flex items-center gap-2 mb-6">
                    <BookOpen className="w-6 h-6 text-indigo-600" />
                    <h2 className="text-xl font-bold text-slate-800">Content Management</h2>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <button
                      onClick={() => navigate('/admin/materials-library')}
                      className="p-5 rounded-xl border-2 border-slate-100 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform mb-3">
                        <BookOpen className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-bold text-slate-800 mb-1">Materials</h3>
                      <p className="text-xs text-slate-500">Manage learning content</p>
                    </button>
                    
                    <button
                      onClick={() => navigate('/admin/games-library')}
                      className="p-5 rounded-xl border-2 border-slate-100 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform mb-3">
                        <Gamepad2 className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-bold text-slate-800 mb-1">Games</h3>
                      <p className="text-xs text-slate-500">Educational games</p>
                    </button>
                    
                    <button
                      onClick={() => navigate('/admin/quiz-library')}
                      className="p-5 rounded-xl border-2 border-slate-100 hover:border-amber-300 hover:bg-amber-50/50 transition-all group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform mb-3">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-bold text-slate-800 mb-1">Quizzes</h3>
                      <p className="text-xs text-slate-500">Quiz library</p>
                    </button>
                  </div>
                </div>

                {/* Analytics Widgets */}
                <SubscriptionAnalytics />
                <ErrorReportsSummary />
              </div>

              {/* Right Column - Sidebar */}
              <div className="col-span-4 space-y-6">
                {/* User Greeting Card */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 relative">
                    <UserCircle className="w-12 h-12 text-white" />
                    <span className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white flex items-center justify-center">
                      <span className="text-xs text-white font-bold">✓</span>
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">Good Morning {currentUser?.name?.split(' ')[0] || 'Admin'}! 👋</h3>
                  <p className="text-sm text-slate-500">Welcome back to your dashboard</p>
                </div>

                {/* Recent Activity */}
                {activities.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-indigo-600" />
                        <h2 className="text-lg font-bold text-slate-800">Recent Activity</h2>
                      </div>
                      <button className="text-sm text-indigo-600 font-semibold hover:text-indigo-700">See All</button>
                    </div>
                    <div className="space-y-4">
                      {activities.map((activity, index) => (
                        <div key={index} className="flex items-start gap-3 pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                          <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 flex-shrink-0"></div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-700 font-medium leading-relaxed">{activity.text}</p>
                            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatTimeAgo(activity.time)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Stats Summary */}
                <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
                  <h3 className="text-lg font-bold mb-4">Platform Overview</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm opacity-90">Total Users</span>
                      <span className="text-xl font-bold">{stats?.totalUsers || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm opacity-90">Active Materials</span>
                      <span className="text-xl font-bold">{stats?.activeMaterials || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm opacity-90">Quizzes Taken</span>
                      <span className="text-xl font-bold">{stats?.quizzesTaken || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
