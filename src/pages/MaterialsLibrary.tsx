import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, FileText, Trash2, Loader2, Edit, Plus, Filter, Menu } from 'lucide-react';
import AdminSidebar from '@/components/layouts/AdminSidebar';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface Material {
  material_id: string;
  title: string;
  description: string;
  type: string;
  downloads: number;
  uploaded_at: string;
  file_url: string;
}

const MaterialsLibrary: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<{ materials: Material[] }>('/materials');
      setMaterials(response.materials);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Materials',
        description: error.message || 'Could not fetch materials from server',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteMaterial = async (materialId: string) => {
    if (!confirm('Are you sure you want to delete this material?')) return;

    try {
      await api.delete(`/materials/${materialId}`);
      
      toast({
        title: 'Material Deleted',
        description: 'Learning material has been removed successfully',
      });
      
      fetchMaterials();
    } catch (error: any) {
      toast({
        title: 'Delete Failed',
        description: error.message || 'Failed to delete material',
        variant: 'destructive',
      });
    }
  };

  const filteredMaterials = materials.filter(material =>
    material.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    material.description.toLowerCase().includes(searchQuery.toLowerCase())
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
                <h1 className="text-2xl font-bold text-slate-800">Materials Library</h1>
                <p className="text-sm text-slate-500">Manage learning materials</p>
              </div>
            </div>

            <button
              onClick={() => navigate('/admin/upload-material')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Upload Material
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
                    placeholder="Search materials by title or description..."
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
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredMaterials.map((material) => (
                  <div
                    key={material.material_id}
                    className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 hover:shadow-xl transition-all group"
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md group-hover:scale-110 transition-transform">
                        <FileText className="w-8 h-8 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-slate-800 text-lg mb-1 truncate">{material.title}</h3>
                        <p className="text-sm text-slate-600 line-clamp-2 mb-3">{material.description}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-3 py-1 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-semibold">
                            {material.type}
                          </span>
                          <span className="text-xs text-slate-500">
                            {new Date(material.uploaded_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                      <div className="text-sm text-slate-500">
                        <span className="font-semibold">Downloads:</span> {material.downloads || 0}
                      </div>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => navigate(`/admin/edit-material/${material.material_id}`)}
                          className="p-2 rounded-lg hover:bg-blue-100 text-blue-600 transition-colors"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteMaterial(material.material_id)}
                          className="p-2 rounded-lg hover:bg-red-100 text-red-600 transition-colors"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredMaterials.length === 0 && !isLoading && (
                  <div className="col-span-2 text-center py-20">
                    <BookOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium text-lg">No materials found</p>
                    <p className="text-slate-400 text-sm mt-2">Try adjusting your search or upload new material</p>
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
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-4 shadow-md">
                  <BookOpen className="w-8 h-8 text-white" />
                </div>
                <p className="text-4xl font-bold text-slate-800 mb-1">{materials.length}</p>
                <p className="text-sm text-slate-500 font-medium">Total Materials</p>
              </div>
            </div>

            {/* Help Card */}
            <div className="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-indigo-900 mb-2">📚 Material Tips</h3>
              <ul className="text-sm text-indigo-800 space-y-2">
                <li>• Use clear, descriptive titles</li>
                <li>• Add detailed descriptions</li>
                <li>• Organize by subject/grade</li>
                <li>• Keep files under 50MB</li>
              </ul>
            </div>
          </div>
        </div>
        </main>
      </div>
    </div>
  );
};

export default MaterialsLibrary;
