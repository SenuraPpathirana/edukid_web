import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, Loader2, Save, X, Menu, BookOpen } from 'lucide-react';
import AdminSidebar from '@/components/layouts/AdminSidebar';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { uploadLearningMaterialFile } from '@/lib/supabaseStorage';
import { tokenService } from '@/services/auth.service';

const EditMaterial: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [formData, setFormData] = useState({
    file: null as File | null,
    title: '',
    description: '',
    accessLevel: 'free',
    grade: '',
    subject: '',
    language: '',
    file_url: '',
  });

  useEffect(() => {
    fetchMaterial();
  }, [id]);

  const fetchMaterial = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<{ material: any }>(`/materials/${id}`);
      const material = response.material;
      
      setFormData({
        file: null,
        title: material.title || '',
        description: material.description || '',
        accessLevel: material.access_type?.toLowerCase() || 'free',
        grade: material.grade || '',
        subject: material.subject || '',
        language: material.language || '',
        file_url: material.file_url || '',
      });
    } catch (error: any) {
      toast({
        title: 'Failed to Load Material',
        description: error.message || 'Could not fetch material details',
        variant: 'destructive',
      });
      navigate('/admin/materials-library');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, file: e.target.files[0] });
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      let fileUrl = formData.file_url;

      // If a new file is selected, upload it
      if (formData.file) {
        const currentUser = tokenService.getUser();
        const { publicUrl } = await uploadLearningMaterialFile({
          file: formData.file,
          userId: currentUser?.user_id,
          preferredName: formData.title,
        });
        fileUrl = publicUrl;
      }

      const fileType = formData.file?.name.split('.').pop()?.toUpperCase() || 
                       formData.file_url.split('.').pop()?.toUpperCase() || 'PDF';

      await api.put(`/materials/${id}`, {
        title: formData.title,
        description: formData.description,
        type: fileType,
        file_url: fileUrl,
        grade: formData.grade,
        subject: formData.subject,
        language: formData.language,
        access_level: formData.accessLevel,
      });

      toast({
        title: 'Material Updated Successfully',
        description: 'The learning material has been updated',
      });

      navigate('/admin/materials-library');
    } catch (error: any) {
      toast({
        title: 'Update Failed',
        description: error.message || 'Failed to update material',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isValid = formData.title && formData.file_url;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      </div>
    );
  }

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
                <h1 className="text-2xl font-bold text-slate-800">Edit Learning Material</h1>
                <p className="text-sm text-slate-500">Update educational content for students</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/admin/materials-library')}
                className="px-6 py-2.5 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-all flex items-center gap-2"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!isValid || isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Update Material
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column - Form Fields */}
          <div className="col-span-8 space-y-6">
            {/* Upload Material */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Replace Material File (Optional)</h3>
              <label className="w-full px-6 py-12 rounded-xl border-2 border-dashed border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all flex flex-col items-center justify-center gap-4 cursor-pointer group">
                <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg group-hover:scale-110 transition-transform">
                  <Upload className="w-8 h-8 text-white" />
                </div>
                <div className="text-center">
                  <span className="text-base font-semibold text-slate-700 block mb-1">
                    {formData.file ? formData.file.name : 'Click to upload new file (optional)'}
                  </span>
                  <span className="text-sm text-slate-500">
                    PDF, DOCX, PPTX, or ZIP files up to 50MB
                  </span>
                </div>
                <input
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.docx,.pptx,.zip"
                />
              </label>
              {!formData.file && formData.file_url && (
                <p className="text-sm text-slate-500 mt-3 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                  Current file: {formData.file_url.split('/').pop()}
                </p>
              )}
            </div>

            {/* Basic Information */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Basic Information</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter material title"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter material description"
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Material Settings */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Material Settings</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Grade</label>
                  <select
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    <option value="">Select grade</option>
                    <option value="grade-1">Grade 1</option>
                    <option value="grade-2">Grade 2</option>
                    <option value="grade-3">Grade 3</option>
                    <option value="grade-4">Grade 4</option>
                    <option value="grade-5">Grade 5</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                  <select
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    <option value="">Select subject</option>
                    <option value="mathematics">Mathematics</option>
                    <option value="science">Science</option>
                    <option value="english">English</option>
                    <option value="sinhala">Sinhala</option>
                    <option value="tamil">Tamil</option>
                    <option value="history">History</option>
                    <option value="geography">Geography</option>
                    <option value="ict">ICT</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Language</label>
                  <select
                    value={formData.language}
                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  >
                    <option value="">Select language</option>
                    <option value="sinhala">සිංහල</option>
                    <option value="tamil">தமிழ்</option>
                    <option value="english">English</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Preview & Settings */}
          <div className="col-span-4 space-y-6">
            {/* Access Level */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Access Level</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:bg-slate-50 cursor-pointer transition-all has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50">
                  <input
                    type="radio"
                    name="accessLevel"
                    value="free"
                    checked={formData.accessLevel === 'free'}
                    onChange={(e) => setFormData({ ...formData, accessLevel: e.target.value })}
                    className="w-5 h-5 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="block font-bold text-slate-700">Free Access</span>
                    <span className="text-xs text-slate-500">Available to all users</span>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-4 rounded-xl border-2 border-slate-200 hover:bg-slate-50 cursor-pointer transition-all has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-50">
                  <input
                    type="radio"
                    name="accessLevel"
                    value="premium"
                    checked={formData.accessLevel === 'premium'}
                    onChange={(e) => setFormData({ ...formData, accessLevel: e.target.value })}
                    className="w-5 h-5 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="block font-bold text-slate-700">Premium Only</span>
                    <span className="text-xs text-slate-500">Requires subscription</span>
                  </div>
                </label>
              </div>
            </div>

            {/* Material Preview Info */}
            <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-xl">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Material Preview
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm opacity-75 mb-1">Title</p>
                  <p className="font-semibold">{formData.title || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm opacity-75 mb-1">Grade</p>
                  <p className="font-semibold">{formData.grade || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm opacity-75 mb-1">Subject</p>
                  <p className="font-semibold">{formData.subject || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm opacity-75 mb-1">Language</p>
                  <p className="font-semibold">{formData.language || 'Not set'}</p>
                </div>
              </div>
            </div>

            {/* Help Card */}
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-amber-900 mb-2">💡 Tips</h3>
              <ul className="text-sm text-amber-800 space-y-2">
                <li>• Use descriptive titles</li>
                <li>• Select appropriate grade level</li>
                <li>• Ensure files are under 50MB</li>
                <li>• Preview before uploading</li>
              </ul>
            </div>
          </div>
        </div>
        </main>
      </div>
    </div>
  );
};

export default EditMaterial;
