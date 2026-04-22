import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, Clock, User, Loader2, BookOpen, Gamepad2, FileText, TrendingUp, Award } from 'lucide-react';
import KidProfileCard from '@/components/widgets/KidProfileCard';
import { kidsService, type KidProfile } from '@/services/kids.service';
import { useToast } from '@/hooks/use-toast';
import { tokenService } from '@/services/auth.service';

const KidProfiles: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [kids, setKids] = useState<KidProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const currentUser = tokenService.getUser();

  useEffect(() => {
    fetchKids();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchKids();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    const refreshFlag = localStorage.getItem('kidProfilesNeedsRefresh');
    if (refreshFlag === 'true') {
      localStorage.removeItem('kidProfilesNeedsRefresh');
      fetchKids();
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const fetchKids = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const kidsRes = await kidsService.getKids();
      setKids(kidsRes.kids || []);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to load kid profiles';
      setError(errorMsg);
      toast({
        title: 'Error',
        description: errorMsg,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const hasFreePlan = kids.some((kid) => (kid.premium_status || 'Free') !== 'Premium');

  const transformKidForCard = (kid: KidProfile) => ({
    id: kid.kid_id,
    name: `${kid.fname} ${kid.lname}`,
    avatar: kid.fname.charAt(0).toUpperCase(),
    isPremium: (kid.premium_status || 'Free') === 'Premium',
    age: kid.age,
    progress: 0,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">EduKid</h1>
              <p className="text-sm text-slate-500">Welcome back, {currentUser?.name || 'Parent'}!</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/add-kid')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Kid Profile
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center"
            >
              <User className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="text-center py-20">
            <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-red-600" />
            </div>
            <p className="text-slate-600 mb-6">{error}</p>
            <button
              onClick={fetchKids}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && kids.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-6">
              <User className="w-12 h-12 text-indigo-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">No Kid Profiles Yet</h3>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">Add your first kid profile to get started with personalized learning!</p>
            <button
              onClick={() => navigate('/add-kid')}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 mx-auto"
            >
              <Plus className="w-6 h-6" />
              Add Kid Profile
            </button>
          </div>
        )}

        {/* Kid Profiles Grid */}
        {!isLoading && !error && kids.length > 0 && (
          <div className="grid grid-cols-12 gap-6">
            {/* Main Content - Kid Cards */}
            <div className="col-span-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {kids.map((kid) => (
                  <div key={kid.kid_id} className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all">
                    <div className="flex items-start gap-4 mb-6">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                        {kid.fname.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-slate-800 mb-1">
                          {kid.fname} {kid.lname}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-slate-500">Grade {kid.grade}</span>
                          {(kid.premium_status === 'Premium') && (
                            <span className="px-2 py-0.5 text-xs font-bold bg-amber-500 text-white rounded-full">
                              Premium
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/edit-kid/${kid.kid_id}`, { state: { kid } })}
                        className="text-sm text-indigo-600 font-semibold hover:text-indigo-700"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <button
                        onClick={() => {
                          sessionStorage.setItem('activeKidId', kid.kid_id);
                          sessionStorage.setItem('activeKidGrade', String(kid.grade || ''));
                          sessionStorage.setItem('activeKidMedium', String(kid.medium || ''));
                          sessionStorage.setItem('activeKidPremiumStatus', String(kid.premium_status || 'Free'));
                          navigate('/learning', { state: { kid_id: kid.kid_id, kid_grade: kid.grade, kid_medium: kid.medium, kid_premium_status: kid.premium_status || 'Free' } });
                        }}
                        className="p-4 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg flex flex-col items-center gap-2"
                      >
                        <BookOpen className="w-6 h-6" />
                        <span className="text-xs font-semibold">Learn</span>
                      </button>
                      <button
                        onClick={() => {
                          sessionStorage.setItem('activeKidId', kid.kid_id);
                          sessionStorage.setItem('activeKidGrade', String(kid.grade || ''));
                          sessionStorage.setItem('activeKidMedium', String(kid.medium || ''));
                          sessionStorage.setItem('activeKidPremiumStatus', String(kid.premium_status || 'Free'));
                          navigate('/games', { state: { kid_id: kid.kid_id, kid_grade: kid.grade, kid_medium: kid.medium, kid_premium_status: kid.premium_status || 'Free' } });
                        }}
                        className="p-4 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white hover:from-emerald-600 hover:to-teal-700 transition-all shadow-md hover:shadow-lg flex flex-col items-center gap-2"
                      >
                        <Gamepad2 className="w-6 h-6" />
                        <span className="text-xs font-semibold">Games</span>
                      </button>
                      <button
                        onClick={() => {
                          sessionStorage.setItem('activeKidId', kid.kid_id);
                          sessionStorage.setItem('activeKidGrade', String(kid.grade || ''));
                          sessionStorage.setItem('activeKidMedium', String(kid.medium || ''));
                          navigate('/quiz-time', { state: { kid_id: kid.kid_id, kid_grade: kid.grade, kid_medium: kid.medium } });
                        }}
                        className="p-4 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700 transition-all shadow-md hover:shadow-lg flex flex-col items-center gap-2"
                      >
                        <FileText className="w-6 h-6" />
                        <span className="text-xs font-semibold">Quiz</span>
                      </button>
                    </div>

                    <button
                      onClick={() => navigate('/progress', { state: { kid_id: kid.kid_id } })}
                      className="w-full p-3 rounded-xl border-2 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all flex items-center justify-between"
                    >
                      <span className="text-sm font-semibold text-slate-700">View Progress</span>
                      <TrendingUp className="w-5 h-5 text-indigo-600" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar */}
            <div className="col-span-4 space-y-6">
              {/* Screen Time Card */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Screen Time</h3>
                    <p className="text-xs text-slate-500">Manage daily limits</p>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/screen-time')}
                  className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md"
                >
                  Set Timers
                </button>
              </div>

              {/* Premium Upsell */}
              {hasFreePlan && (
                <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-xl">
                  <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{t('premium.upgradeToPremium')}</h3>
                  <p className="text-sm opacity-90 mb-4">{t('premium.unlockEverything')}</p>
                  <button
                    onClick={() => navigate('/premium')}
                    className="w-full px-4 py-3 rounded-xl bg-white text-amber-600 font-semibold hover:bg-amber-50 transition-all shadow-md"
                  >
                    Upgrade Now
                  </button>
                </div>
              )}

              {/* Quick Stats */}
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <h3 className="font-bold text-slate-800 mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Total Profiles</span>
                    <span className="text-lg font-bold text-slate-800">{kids.length}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Premium Profiles</span>
                    <span className="text-lg font-bold text-slate-800">
                      {kids.filter(k => k.premium_status === 'Premium').length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default KidProfiles;
