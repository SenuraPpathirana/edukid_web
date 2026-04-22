import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2, ArrowLeft, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { kidsService } from '@/services/kids.service';
import { useToast } from '@/hooks/use-toast';

const AddKidProfile: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    grade: '',
    age: '',
    gender: '',
    medium: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.grade) {
      newErrors.grade = 'Please select a grade';
    }

    if (!formData.age) {
      newErrors.age = 'Age is required';
    } else if (parseInt(formData.age) < 1 || parseInt(formData.age) > 18) {
      newErrors.age = 'Please enter a valid age (1-18)';
    }

    if (!formData.medium) {
      newErrors.medium = 'Please select a medium';
    }

    // Gender is optional now (not in database schema)
    // if (!formData.gender) {
    //   newErrors.gender = 'Please select a gender';
    // }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await kidsService.createKid(formData);

      toast({
        title: 'Success!',
        description: response.message || 'Kid profile created successfully',
      });

      // Navigate back to kids page
      navigate('/kids');
    } catch (error: any) {
      toast({
        title: 'Failed to Create Profile',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Add Kid Profile</h1>
              <p className="text-sm text-slate-500">Create a new profile for your child</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-8 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100">
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">Profile Information</h2>
              <p className="text-sm text-slate-500">Fill in your child's details below</p>
            </div>
          </div>

          <div className="space-y-6 mb-8">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">First Name</label>
                <input
                  type="text"
                  placeholder="First name"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  className={cn(
                    'w-full px-4 py-3 rounded-xl border-2 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all',
                    errors.firstName ? 'border-red-500' : 'border-slate-200'
                  )}
                />
                {errors.firstName && <p className="text-xs text-red-600 mt-1 font-medium">{errors.firstName}</p>}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Last Name</label>
                <input
                  type="text"
                  placeholder="Last name"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  className={cn(
                    'w-full px-4 py-3 rounded-xl border-2 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all',
                    errors.lastName ? 'border-red-500' : 'border-slate-200'
                  )}
                />
                {errors.lastName && <p className="text-xs text-red-600 mt-1 font-medium">{errors.lastName}</p>}
              </div>
            </div>

            {/* Age */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Age</label>
              <input
                type="number"
                placeholder="Enter age (1–18)"
                value={formData.age}
                onChange={(e) => handleInputChange('age', e.target.value)}
                min="1"
                max="18"
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all',
                  errors.age ? 'border-red-500' : 'border-slate-200'
                )}
              />
              {errors.age && <p className="text-xs text-red-600 mt-1 font-medium">{errors.age}</p>}
            </div>

            {/* Grade */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Grade</label>
              <select
                value={formData.grade}
                onChange={(e) => handleInputChange('grade', e.target.value)}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all',
                  errors.grade ? 'border-red-500' : 'border-slate-200'
                )}
              >
                <option value="">Select grade</option>
                {[1, 2, 3, 4, 5].map(g => (
                  <option key={g} value={String(g)}>Grade {g}</option>
                ))}
              </select>
              {errors.grade && <p className="text-xs text-red-600 mt-1 font-medium">{errors.grade}</p>}
            </div>

            {/* Medium */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Medium</label>
              <select
                value={formData.medium}
                onChange={(e) => handleInputChange('medium', e.target.value)}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all',
                  errors.medium ? 'border-red-500' : 'border-slate-200'
                )}
              >
                <option value="">Select medium</option>
                <option value="English">English</option>
                <option value="Sinhala">Sinhala</option>
                <option value="Tamil">Tamil</option>
              </select>
              {errors.medium && <p className="text-xs text-red-600 mt-1 font-medium">{errors.medium}</p>}
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-3">Gender (Optional)</label>
              <div className="flex items-center gap-8">
                {['male', 'female'].map(g => (
                  <label key={g} className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative">
                      <input
                        type="radio"
                        name="gender"
                        value={g}
                        checked={formData.gender === g}
                        onChange={(e) => handleInputChange('gender', e.target.value)}
                        className="peer sr-only"
                      />
                      <div className="w-6 h-6 rounded-full border-2 border-indigo-600 flex items-center justify-center group-hover:border-indigo-700 transition-colors">
                        <div className={cn(
                          'w-3 h-3 rounded-full bg-indigo-600 transition-opacity',
                          formData.gender === g ? 'opacity-100' : 'opacity-0'
                        )} />
                      </div>
                    </div>
                    <span className="text-slate-700 font-medium capitalize">{g}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Creating Profile...
              </>
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                Add Profile
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
};

export default AddKidProfile;