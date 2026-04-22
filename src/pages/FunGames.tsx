import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2, Dices, Gamepad2, FlaskConical, Target, ArrowLeft, Search, Filter, Award, Trophy } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Game {
  game_id: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  file_url: string;
  access_type: string;
  max_score: number;
  uploaded_date: string;
}

const FunGames: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const kidId = location.state?.kid_id as string | undefined;
  const kidGrade = (location.state?.kid_grade as string | undefined) || sessionStorage.getItem('activeKidGrade') || undefined;
  const kidMedium = (location.state?.kid_medium as string | undefined) || sessionStorage.getItem('activeKidMedium') || undefined;
  const kidPremiumStatus = (location.state?.kid_premium_status as string | undefined) || sessionStorage.getItem('activeKidPremiumStatus') || 'Free';
  const isFreePlan = kidPremiumStatus !== 'Premium';

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (kidGrade) params.set('grade', kidGrade);
      if (kidMedium) params.set('language', kidMedium);
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get<{ games: Game[] }>(`/games${query}`);
      setGames(response.games || []);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Games',
        description: error.message || 'Could not fetch games',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredGames = games.filter(game =>
    game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    game.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getSubjectIcon = (subject: string) => {
    const subjectLower = (subject || 'general').toLowerCase();
    const iconMap: { [key: string]: React.ReactNode } = {
      math: <Dices className="w-8 h-8 text-white" />,
      english: <Gamepad2 className="w-8 h-8 text-white" />,
      science: <FlaskConical className="w-8 h-8 text-white" />,
      general: <Target className="w-8 h-8 text-white" />,
    };
    return iconMap[subjectLower] || iconMap.general;
  };

  const getSubjectColor = (subject: string) => {
    const subjectLower = (subject || 'general').toLowerCase();
    const colorMap: { [key: string]: string } = {
      math: 'from-blue-500 to-indigo-600',
      english: 'from-purple-500 to-pink-600',
      science: 'from-emerald-500 to-teal-600',
      general: 'from-amber-500 to-orange-600',
    };
    return colorMap[subjectLower] || colorMap.general;
  };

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
              <h1 className="text-2xl font-bold text-slate-800">{t('games.funGames')}</h1>
              <p className="text-sm text-slate-500">{t('games.learnWhileFun')}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Main Content Area */}
          <div className="col-span-9 space-y-6">
            {/* Search Bar */}
            <div className="bg-white rounded-2xl p-4 shadow-lg border border-slate-100">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search games..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
                <button className="px-4 py-3 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all flex items-center gap-2">
                  <Filter className="w-5 h-5 text-indigo-600" />
                  <span className="font-semibold text-slate-700">Filter</span>
                </button>
              </div>
            </div>

            {/* Games Grid */}
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              </div>
            ) : filteredGames.length === 0 ? (
              <div className="text-center py-20">
                <Gamepad2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium text-lg">No games found</p>
                <p className="text-slate-400 text-sm mt-2">Try adjusting your search</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredGames.map((game) => {
                  const isPremium = game.access_type === 'Premium';
                  const isLocked = isPremium && isFreePlan;
                  
                  return (
                    <button
                      key={game.game_id}
                      onClick={async () => {
                        if (isLocked) {
                          navigate('/premium');
                        } else {
                          navigate('/games/viewer', { state: { game, kid_id: kidId } });
                        }
                      }}
                      className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all text-left group relative overflow-hidden"
                    >
                      {isPremium && (
                        <div className="absolute top-3 right-3 px-2 py-1 bg-amber-500 text-white text-xs font-bold rounded-full">
                          Premium
                        </div>
                      )}
                      {isLocked && (
                        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                          <div className="text-center">
                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-2">
                              <Award className="w-6 h-6 text-white" />
                            </div>
                            <p className="text-white font-semibold text-sm">Upgrade to Premium</p>
                          </div>
                        </div>
                      )}
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getSubjectColor(game.subject)} flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform`}>
                        {getSubjectIcon(game.subject)}
                      </div>
                      <h3 className="font-bold text-slate-800 text-lg mb-2 line-clamp-2">{game.title}</h3>
                      <p className="text-sm text-slate-600 line-clamp-3 mb-3">{game.description}</p>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-semibold">
                          {game.subject}
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold">
                          Grade {game.grade}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Trophy className="w-4 h-4" />
                        <span>Max Score: {game.max_score}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="col-span-3 space-y-6">
            {/* Stats Card */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <div className="text-center">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                  <Gamepad2 className="w-8 h-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-slate-800 mb-1">{games.length}</p>
                <p className="text-sm text-slate-500 font-medium">Total Games</p>
              </div>
            </div>

            {/* Game Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-4">Game Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Free Games</span>
                  <span className="text-lg font-bold text-slate-800">
                    {games.filter(g => g.access_type !== 'Premium').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Premium Games</span>
                  <span className="text-lg font-bold text-slate-800">
                    {games.filter(g => g.access_type === 'Premium').length}
                  </span>
                </div>
              </div>
            </div>

            {/* Premium Upsell */}
            {isFreePlan && (
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-xl">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-2">{t('games.unlockAllGames')}</h3>
                <p className="text-sm opacity-90 mb-4">{t('games.accessAllGamesDesc')}</p>
                <button
                  onClick={() => navigate('/premium')}
                  className="w-full px-4 py-3 rounded-xl bg-white text-emerald-600 font-semibold hover:bg-emerald-50 transition-all shadow-md"
                >
                  Upgrade Now
                </button>
              </div>
            )}

            {/* Help Card */}
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-emerald-900 mb-2">🎮 Game Tips</h3>
              <ul className="text-sm text-emerald-800 space-y-2">
                <li>• Read instructions carefully</li>
                <li>• Try to beat your high score</li>
                <li>• Learn from mistakes</li>
                <li>• Have fun while learning!</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FunGames;
