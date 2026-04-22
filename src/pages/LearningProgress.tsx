import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Trophy, Clock, Award, Loader2, ArrowLeft, TrendingUp, Target, Zap, BookOpen, Gamepad2 } from 'lucide-react';
import { progressService, type Progress, type QuizSession } from '@/services/progress.service';
import { subscriptionsService } from '@/services/subscriptions.service';
import { kidsService } from '@/services/kids.service';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface Activity {
  id: string;
  name: string;
  duration: string;
  date: string;
  percentage: number;
  type: 'quiz' | 'game';
}

const parsePgTimeToSeconds = (timeValue?: string | null): number => {
  if (!timeValue) return 0;
  const parts = timeValue.split(':').map((part) => Number(part));
  if (parts.some((part) => !Number.isFinite(part))) return 0;

  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return hours * 3600 + minutes * 60 + seconds;
  }

  if (parts.length === 2) {
    const [hours, minutes] = parts;
    return hours * 3600 + minutes * 60;
  }

  return 0;
};

const LearningProgress: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const selectedKidId = (location.state as { kid_id?: string } | null)?.kid_id;
  
  const [progressData, setProgressData] = useState<Progress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [totalQuizzes, setTotalQuizzes] = useState(0);
  const [totalGames, setTotalGames] = useState(0);
  const [totalTimeSeconds, setTotalTimeSeconds] = useState(0);
  const [recentActivities, setRecentActivities] = useState<Activity[]>([]);
  const [isGeneratingCert, setIsGeneratingCert] = useState(false);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    fetchProgressData();
    checkPremiumStatus();
  }, []);

  const fetchProgressData = async () => {
    setIsLoading(true);
    try {
      const response = await progressService.getUserKidsProgress();
      const allProgress = response.progress || [];
      const filteredProgress = selectedKidId
        ? allProgress.filter((progress) => progress.kid_id === selectedKidId)
        : allProgress;

      setProgressData(filteredProgress);
      
      const totalScoreSum = filteredProgress.reduce((sum, p) => sum + (p.score || 0), 0);
      const totalQuizzesSum = filteredProgress.reduce((sum, p) => sum + (p.total_quizzes || 0), 0);
      const totalGamesSum = filteredProgress.reduce((sum, p) => sum + (p.total_games || 0), 0);
      
      setTotalScore(totalScoreSum);
      setTotalQuizzes(totalQuizzesSum);
      setTotalGames(totalGamesSum);

      const totalTimeFromProgress = filteredProgress.reduce(
        (sum, p) => sum + parsePgTimeToSeconds(p.total_time),
        0
      );

      const allSessions: QuizSession[] = response.quiz_sessions || [];
      const sessions = selectedKidId
        ? allSessions.filter((session) => session.kid_id === selectedKidId)
        : allSessions;
      const elapsedSecondsFromSessions = sessions.reduce((sum, session) => {
        const startMs = new Date(session.start_time).getTime();
        const endMs = new Date(session.end_time).getTime();
        if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
          return sum;
        }
        return sum + Math.floor((endMs - startMs) / 1000);
      }, 0);

      const elapsedSeconds = totalTimeFromProgress > 0 ? totalTimeFromProgress : elapsedSecondsFromSessions;
      setTotalTimeSeconds(elapsedSeconds);
      
      generateRecentActivities(filteredProgress);
      
    } catch (error: any) {
      console.error('Error fetching progress:', error);
      
      if (error.status === 401) {
        setSessionExpired(true);
        setIsLoading(false);
        return;
      }
      
      const errorMessage = error.message || 'Could not fetch learning progress';
      
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('Network error') || errorMessage.includes('fetch')) {
        toast({
          title: 'Cannot connect to server',
          description: 'Make sure the backend is running: cd backend && npm run dev',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Failed to Load Progress',
          description: errorMessage,
          variant: 'destructive',
        });
      }
      
      setProgressData([]);
      setTotalScore(0);
      setTotalQuizzes(0);
      setTotalGames(0);
      setTotalTimeSeconds(0);
    } finally {
      setIsLoading(false);
    }
  };

  const checkPremiumStatus = async () => {
    try {
      if (selectedKidId) {
        const kidsResponse = await kidsService.getKids();
        const kid = (kidsResponse.kids || []).find((k) => k.kid_id === selectedKidId);
        setIsPremium(kid?.premium_status === 'Premium');
      } else {
        const response = await subscriptionsService.getActiveSubscription();
        setIsPremium(!!response.subscription && response.subscription.payment_status === 'Paid');
      }
    } catch {
      setIsPremium(false);
    }
  };

  const generateRecentActivities = (progressList: Progress[]) => {
    const activities: Activity[] = [];
    
    progressList.forEach((progress) => {
      const kidName = progress.kid_profile ? 
        `${progress.kid_profile.fname} ${progress.kid_profile.lname}` : 
        'Student';
      
      if (progress.total_quizzes > 0) {
        activities.push({
          id: `quiz-${progress.kid_id}`,
          name: `${kidName} - Quizzes`,
          duration: `${progress.total_quizzes} completed`,
          date: new Date(progress.last_updated).toLocaleDateString(),
          percentage: Math.min(100, Math.round((progress.score / (progress.total_quizzes * 100)) * 100)),
          type: 'quiz'
        });
      }
      
      if (progress.total_games > 0) {
        activities.push({
          id: `game-${progress.kid_id}`,
          name: `${kidName} - Games`,
          duration: `${progress.total_games} played`,
          date: new Date(progress.last_updated).toLocaleDateString(),
          percentage: Math.min(100, Math.round((progress.score / (progress.total_games * 50)) * 100)),
          type: 'game'
        });
      }
    });
    
    activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setRecentActivities(activities.slice(0, 5));
  };

  const handleGetCertificate = () => {
    navigate('/certificates', { state: { kid_id: selectedKidId } });
  };

  const formatTime = () => {
    const hours = Math.floor(totalTimeSeconds / 3600);
    const minutes = Math.floor((totalTimeSeconds % 3600) / 60);
    const seconds = totalTimeSeconds % 60;
    return `${hours}h ${minutes}m ${seconds}s`;
  };

  if (sessionExpired) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col items-center justify-center px-6 gap-4">
        <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
          <Award className="w-10 h-10 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 text-center">Session Expired</h2>
        <p className="text-sm text-slate-600 text-center max-w-md">Your login session has expired. Please log in again to continue.</p>
        <button
          onClick={() => {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
            navigate('/login');
          }}
          className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg"
        >
          Log In Again
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Learning Progress</h1>
              <p className="text-sm text-slate-500">Track your learning journey</p>
            </div>
          </div>

          {isPremium && progressData.length > 0 && (
            <button
              onClick={handleGetCertificate}
              disabled={isGeneratingCert}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white font-semibold hover:from-amber-700 hover:to-orange-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isGeneratingCert ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Award className="w-5 h-5" />
                  Get Certificate
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Main Content Area */}
          <div className="col-span-8 space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-6">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto mb-3 shadow-md">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <p className="text-3xl font-bold text-slate-800 mb-1">{totalScore}</p>
                <p className="text-sm text-slate-500 font-medium">Total Score</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mx-auto mb-3 shadow-md">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <p className="text-3xl font-bold text-slate-800 mb-1">{formatTime()}</p>
                <p className="text-sm text-slate-500 font-medium">Time Spent</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mx-auto mb-3 shadow-md">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <p className="text-3xl font-bold text-slate-800 mb-1">{totalQuizzes}</p>
                <p className="text-sm text-slate-500 font-medium">Quizzes</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 text-center">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-3 shadow-md">
                  <Gamepad2 className="w-6 h-6 text-white" />
                </div>
                <p className="text-3xl font-bold text-slate-800 mb-1">{totalGames}</p>
                <p className="text-sm text-slate-500 font-medium">Games</p>
              </div>
            </div>

            {/* Recent Activities */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Zap className="w-6 h-6 text-indigo-600" />
                  <h2 className="text-xl font-bold text-slate-800">Recent Activities</h2>
                </div>
              </div>
              <div className="space-y-3">
                {recentActivities.length === 0 ? (
                  <div className="text-center py-12">
                    <Award className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                    <p className="text-slate-500 font-medium">No activities yet</p>
                    <p className="text-slate-400 text-sm mt-2">Start learning to see your progress!</p>
                  </div>
                ) : (
                  recentActivities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all"
                    >
                      <div className={cn(
                        'w-12 h-12 rounded-xl flex items-center justify-center shadow-md',
                        activity.type === 'quiz' 
                          ? 'bg-gradient-to-br from-purple-500 to-pink-600' 
                          : 'bg-gradient-to-br from-emerald-500 to-teal-600'
                      )}>
                        {activity.type === 'quiz' ? (
                          <BookOpen className="w-6 h-6 text-white" />
                        ) : (
                          <Gamepad2 className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-slate-800">{activity.name}</p>
                        <p className="text-sm text-slate-500">
                          {activity.duration} • {activity.date}
                        </p>
                      </div>
                      <div className={cn(
                        'px-3 py-1.5 rounded-full text-sm font-bold',
                        activity.percentage >= 90 ? 'bg-emerald-100 text-emerald-700' :
                        activity.percentage >= 70 ? 'bg-blue-100 text-blue-700' :
                        'bg-amber-100 text-amber-700'
                      )}>
                        {activity.percentage}%
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Progress by Child */}
            {progressData.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="w-6 h-6 text-indigo-600" />
                  <h2 className="text-xl font-bold text-slate-800">Progress by Child</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {progressData.map((progress) => (
                    <div
                      key={progress.progress_id}
                      className="p-5 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-100"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-bold text-slate-800 text-lg">
                            {progress.kid_profile?.fname} {progress.kid_profile?.lname}
                          </h4>
                          <p className="text-sm text-slate-500">
                            {progress.kid_profile?.grade && `Grade ${progress.kid_profile.grade}`}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-indigo-600">{progress.score}</p>
                          <p className="text-xs text-slate-500">points</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-white rounded-lg p-3">
                          <p className="text-xs text-slate-500 mb-1">Quizzes</p>
                          <p className="text-lg font-bold text-slate-800">{progress.total_quizzes}</p>
                        </div>
                        <div className="bg-white rounded-lg p-3">
                          <p className="text-xs text-slate-500 mb-1">Games</p>
                          <p className="text-lg font-bold text-slate-800">{progress.total_games}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="col-span-4 space-y-6">
            {/* Achievement Card */}
            {isPremium ? (
              <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-xl">
                <div className="w-16 h-16 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-2">Achievements</h3>
                <p className="text-sm opacity-90 mb-4">
                  {progressData.length > 0 
                    ? `Congratulations! You've completed ${totalQuizzes + totalGames} activities.`
                    : 'Complete activities to unlock your learning certificate.'
                  }
                </p>
                {progressData.length > 0 && (
                  <button
                    onClick={handleGetCertificate}
                    disabled={isGeneratingCert}
                    className="w-full px-4 py-3 rounded-xl bg-white text-amber-600 font-semibold hover:bg-amber-50 transition-all shadow-md disabled:opacity-50"
                  >
                    {isGeneratingCert ? 'Generating...' : 'Generate Certificate'}
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-2">Unlock Premium</h3>
                <p className="text-sm opacity-90 mb-4">Get access to certificates and track detailed progress for all your kids.</p>
                <button
                  onClick={() => navigate('/premium')}
                  className="w-full px-4 py-3 rounded-xl bg-white text-indigo-600 font-semibold hover:bg-indigo-50 transition-all shadow-md"
                >
                  Upgrade Now
                </button>
              </div>
            )}

            {/* Summary Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-4">Summary</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Total Activities</span>
                  <span className="text-lg font-bold text-slate-800">{totalQuizzes + totalGames}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Average Score</span>
                  <span className="text-lg font-bold text-slate-800">
                    {totalQuizzes + totalGames > 0 
                      ? Math.round(totalScore / (totalQuizzes + totalGames)) 
                      : 0}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Kids Tracked</span>
                  <span className="text-lg font-bold text-slate-800">{progressData.length}</span>
                </div>
              </div>
            </div>

            {/* Motivation Card */}
            <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-blue-900 mb-2">🌟 Keep Going!</h3>
              <ul className="text-sm text-blue-800 space-y-2">
                <li>• Practice makes perfect</li>
                <li>• Set daily learning goals</li>
                <li>• Review your mistakes</li>
                <li>• Celebrate small wins</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LearningProgress;
