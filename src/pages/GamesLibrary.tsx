import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Gamepad2, Trash2, Loader2, Edit, Plus, Filter, Menu } from 'lucide-react';
import AdminSidebar from '@/components/layouts/AdminSidebar';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Game {
  game_id: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  language: string;
  access_type: string;
  file_url: string;
  max_score: number;
  uploaded_date: string;
}

const GamesLibrary: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<{ games: Game[] }>('/games');
      setGames(response.games);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Games',
        description: error.message || 'Could not fetch games from server',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteGame = async (gameId: string) => {
    if (!confirm('Are you sure you want to delete this game?')) return;

    try {
      await api.delete(`/games/${gameId}`);
      
      toast({
        title: 'Game Deleted',
        description: 'Game has been removed successfully',
      });
      
      fetchGames();
    } catch (error: any) {
      toast({
        title: 'Delete Failed',
        description: error.message || 'Failed to delete game',
        variant: 'destructive',
      });
    }
  };

  const filteredGames = games.filter(game =>
    game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    game.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Sidebar */}
      <AdminSidebar isOpen={sidebarOpen} />

      {/* Main Content */}
      <div className={`transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
              >
                <Menu className="w-6 h-6 text-slate-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-slate-800">Games Library</h1>
                <p className="text-sm text-slate-500">Manage educational games</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/admin/add-game')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add New Game
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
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
                    placeholder="Search games by title, subject, or description..."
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
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredGames.map((game) => (
                  <div
                    key={game.game_id}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all group"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-110 transition-transform">
                        <Gamepad2 className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 text-lg mb-1 truncate">{game.title}</h3>
                        <p className="text-sm text-slate-600 line-clamp-2 mb-3">{game.description}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-3 py-1 rounded-lg bg-emerald-100 text-emerald-700 text-xs font-semibold">
                            {game.subject}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold">
                            {game.grade}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-purple-100 text-purple-700 text-xs font-semibold">
                            {game.access_type}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div className="text-sm text-slate-500">
                        <span className="font-semibold">Max Score:</span> {game.max_score}
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => navigate(`/admin/edit-game/${game.game_id}`)}
                          className="p-2 rounded-lg hover:bg-blue-100 text-blue-600 transition-colors"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteGame(game.game_id)}
                          className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredGames.length === 0 && !isLoading && (
                  <div className="col-span-2 text-center py-20">
                    <Gamepad2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium text-lg">No games found</p>
                    <p className="text-slate-400 text-sm mt-2">Try adjusting your search or add a new game</p>
                  </div>
                )}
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

            {/* Help Card */}
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-emerald-900 mb-2">🎮 Game Tips</h3>
              <ul className="text-sm text-emerald-800 space-y-2">
                <li>• Test games before publishing</li>
                <li>• Use appropriate grade levels</li>
                <li>• Keep descriptions clear</li>
                <li>• Monitor game performance</li>
              </ul>
            </div>
          </div>
        </div>
        </main>
      </div>
    </div>
  );
};

export default GamesLibrary;
