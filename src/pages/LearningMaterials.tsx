import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2, Calculator, BookOpen, Microscope, Book, ArrowLeft, Search, Filter, Award } from 'lucide-react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface Material {
  material_id: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  file_url: string;
  access_type: string;
  uploaded_date: string;
}

const LearningMaterials: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [activeCategory, setActiveCategory] = useState('all');
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  const kidId = location.state?.kid_id as string | undefined;
  const kidGrade = (location.state?.kid_grade as string | undefined) || sessionStorage.getItem('activeKidGrade') || undefined;
  const kidMedium = (location.state?.kid_medium as string | undefined) || sessionStorage.getItem('activeKidMedium') || undefined;
  const kidPremiumStatus = (location.state?.kid_premium_status as string | undefined) || sessionStorage.getItem('activeKidPremiumStatus') || 'Free';
  const isFreePlan = kidPremiumStatus !== 'Premium';

  const categories = [
    { id: 'all', label: t('learning.all'), color: 'from-slate-500 to-slate-600' },
    { id: 'math', label: t('learning.math'), color: 'from-blue-500 to-indigo-600' },
    { id: 'english', label: t('learning.english'), color: 'from-purple-500 to-pink-600' },
    { id: 'science', label: t('learning.science'), color: 'from-emerald-500 to-teal-600' },
  ];

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (kidGrade) params.set('grade', kidGrade);
      if (kidMedium) params.set('language', kidMedium);
      const query = params.toString() ? `?${params.toString()}` : '';
      const response = await api.get<{ materials: Material[] }>(`/materials${query}`);
      setMaterials(response.materials || []);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Materials',
        description: error.message || 'Could not fetch learning materials',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMaterials = materials.filter(material => {
    const matchesCategory = activeCategory === 'all' || material.subject.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch = material.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         material.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getSubjectIcon = (subject: string) => {
    const subjectLower = (subject || 'general').toLowerCase();
    const iconMap: { [key: string]: React.ReactNode } = {
      math: <Calculator className="w-8 h-8 text-white" />,
      english: <BookOpen className="w-8 h-8 text-white" />,
      science: <Microscope className="w-8 h-8 text-white" />,
      general: <Book className="w-8 h-8 text-white" />,
    };
    return iconMap[subjectLower] || iconMap.general;
  };

  const getSubjectColor = (subject: string) => {
    const subjectLower = (subject || 'general').toLowerCase();
    const colorMap: { [key: string]: string } = {
      math: 'from-blue-500 to-indigo-600',
      english: 'from-purple-500 to-pink-600',
      science: 'from-emerald-500 to-teal-600',
      general: 'from-slate-500 to-slate-600',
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
              <h1 className="text-2xl font-bold text-slate-800">{t('learning.learningMaterials')}</h1>
              <p className="text-sm text-slate-500">Explore educational content</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Main Content Area */}
          <div className="col-span-9 space-y-6">
            {/* Category Tabs */}
            <div className="bg-white rounded-2xl p-4 shadow-lg border border-slate-100">
              <div className="flex gap-3 flex-wrap">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={cn(
                      'px-6 py-3 rounded-xl text-sm font-semibold transition-all',
                      activeCategory === cat.id
                        ? `bg-gradient-to-r ${cat.color} text-white shadow-md`
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl p-4 shadow-lg border border-slate-100">
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search materials..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
                <button className="px-4 py-3 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all flex items-center gap-2">
                  <Filter className="w-5 h-5 text-indigo-600" />
                  <span className="font-semibold text-slate-700">Filter</span>
                </button>
              </div>
            </div>

            {/* Materials Grid */}
            {isLoading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              </div>
            ) : filteredMaterials.length === 0 ? (
              <div className="text-center py-20">
                <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 font-medium text-lg">No materials found</p>
                <p className="text-slate-400 text-sm mt-2">Try adjusting your search or category</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {filteredMaterials.map((material) => {
                  const isPremium = material.access_type === 'Premium';
                  const isLocked = isPremium && isFreePlan;
                  
                  return (
                    <button
                      key={material.material_id}
                      onClick={async () => {
                        if (isLocked) {
                          navigate('/premium');
                        } else {
                          if (kidId) {
                            try {
                              await api.post(`/materials/${material.material_id}/access`, {
                                kid_id: kidId,
                                completion_status: 'Completed',
                                score: 10,
                              });
                            } catch (error: any) {
                              console.error('Failed to record material access:', error);
                            }
                          }
                          navigate('/learning/material-viewer', { state: { material } });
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
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${getSubjectColor(material.subject)} flex items-center justify-center mb-4 shadow-md group-hover:scale-110 transition-transform`}>
                        {getSubjectIcon(material.subject)}
                      </div>
                      <h3 className="font-bold text-slate-800 text-lg mb-2 line-clamp-2">{material.title}</h3>
                      <p className="text-sm text-slate-600 line-clamp-3 mb-3">{material.description}</p>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-semibold">
                          {material.subject}
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-blue-100 text-blue-700 text-xs font-semibold">
                          Grade {material.grade}
                        </span>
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
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-slate-800 mb-1">{materials.length}</p>
                <p className="text-sm text-slate-500 font-medium">Total Materials</p>
              </div>
            </div>

            {/* Category Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h3 className="font-bold text-slate-800 mb-4">By Subject</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Math</span>
                  <span className="text-lg font-bold text-slate-800">
                    {materials.filter(m => m.subject.toLowerCase() === 'math').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">English</span>
                  <span className="text-lg font-bold text-slate-800">
                    {materials.filter(m => m.subject.toLowerCase() === 'english').length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Science</span>
                  <span className="text-lg font-bold text-slate-800">
                    {materials.filter(m => m.subject.toLowerCase() === 'science').length}
                  </span>
                </div>
              </div>
            </div>

            {/* Premium Upsell */}
            {isFreePlan && (
              <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-6 text-white shadow-xl">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                  <Award className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold mb-2">{t('learning.unlockAllContent')}</h3>
                <p className="text-sm opacity-90 mb-4">{t('learning.accessPremiumDesc')}</p>
                <button
                  onClick={() => navigate('/premium')}
                  className="w-full px-4 py-3 rounded-xl bg-white text-amber-600 font-semibold hover:bg-amber-50 transition-all shadow-md"
                >
                  Upgrade Now
                </button>
              </div>
            )}

            {/* Help Card */}
            <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-indigo-900 mb-2">📚 Learning Tips</h3>
              <ul className="text-sm text-indigo-800 space-y-2">
                <li>• Read materials carefully</li>
                <li>• Take notes while learning</li>
                <li>• Practice regularly</li>
                <li>• Ask questions when stuck</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LearningMaterials;
