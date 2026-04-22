import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { Loader2, Trash2, Lock, ArrowLeft, UserCog } from 'lucide-react';
import { cn } from '@/lib/utils';
import { kidsService, type KidProfile } from '@/services/kids.service';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

const EditKidProfile: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [kidProfile, setKidProfile] = useState<KidProfile | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showPremiumWarning, setShowPremiumWarning] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    grade: '',
    age: '',
    gender: '',
    medium: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadKidData();
  }, [id]);

  const loadKidData = async () => {
    if (!id) {
      navigate('/kids');
      return;
    }

    try {
      setIsFetching(true);
      const stateKid = (location.state as { kid?: KidProfile } | null)?.kid;

      if (stateKid && stateKid.kid_id === id) {
        setKidProfile(stateKid);
        setFormData({
          firstName: stateKid.fname || '',
          lastName: stateKid.lname || '',
          grade: stateKid.grade || '',
          age: String(stateKid.age || ''),
          gender: '',
          medium: stateKid.medium || '',
        });
        return;
      }

      const response = await kidsService.getKids();
      const selectedKid = (response.kids || []).find((kid) => kid.kid_id === id);

      if (!selectedKid) {
        toast({
          title: 'Kid Not Found',
          description: 'Could not find the selected kid profile.',
          variant: 'destructive',
        });
        navigate('/kids');
        return;
      }

      setKidProfile(selectedKid);
      setFormData({
        firstName: selectedKid.fname || '',
        lastName: selectedKid.lname || '',
        grade: selectedKid.grade || '',
        age: String(selectedKid.age || ''),
        gender: '',
        medium: selectedKid.medium || '',
      });
    } catch (error: any) {
      toast({
        title: 'Failed to Load Profile',
        description: error.message || 'Could not fetch kid profile details.',
        variant: 'destructive',
      });
      navigate('/kids');
    } finally {
      setIsFetching(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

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
    } else if (parseInt(formData.age, 10) < 1 || parseInt(formData.age, 10) > 18) {
      newErrors.age = 'Please enter a valid age (1-18)';
    }

    if (!formData.medium) {
      newErrors.medium = 'Please select a medium';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!id || !validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await kidsService.updateKid(id, formData);

      toast({
        title: 'Saved',
        description: response.message || 'Kid profile updated successfully',
      });

      navigate('/kids');
    } catch (error: any) {
      toast({
        title: 'Failed to Save Changes',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteDialog(true);
  };

  const handleDeleteConfirm = () => {
    setShowDeleteDialog(false);
    
    // Check if profile is premium
    const isPremium = kidProfile?.premium_status === 'active';
    
    if (isPremium) {
      setShowPremiumWarning(true);
    } else {
      setShowConfirmDialog(true);
    }
  };

  const handlePremiumWarningContinue = () => {
    setShowPremiumWarning(false);
    setShowConfirmDialog(true);
  };

  const handleFinalDelete = async () => {
    if (!id) return;

    setIsDeleting(true);

    try {
      await kidsService.deleteKid(id);

      toast({
        title: 'Profile Deleted',
        description: 'Kid profile has been deleted successfully',
      });

      navigate('/kids');
    } catch (error: any) {
      toast({
        title: 'Failed to Delete Profile',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
      setShowConfirmDialog(false);
    }
  };

  // Check if the profile is premium
  const isPremium = kidProfile?.premium_status === 'Premium' || kidProfile?.premium_status === 'active';

  if (isFetching) {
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
        <div className="max-w-5xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Edit Kid Profile</h1>
              <p className="text-sm text-slate-500">Update your child's information</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-8 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100">
          <div className="flex items-center gap-4 mb-8 pb-6 border-b border-slate-100">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
              <UserCog className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-slate-800">Profile Information</h2>
              <p className="text-sm text-slate-500">Update your child's details below</p>
            </div>
            {isPremium && (
              <div className="px-3 py-1.5 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Premium
              </div>
            )}
          </div>

          {/* Premium Badge */}
          {isPremium && (
            <div className="mb-6 p-4 rounded-xl bg-amber-50 border-2 border-amber-200 flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500 flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-amber-900 mb-1">Premium Profile</p>
                <p className="text-xs text-amber-700">Age and Grade are locked to maintain appropriate content access.</p>
              </div>
            </div>
          )}

          <div className="space-y-6 mb-8">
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

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                Age
                {isPremium && (
                  <span className="flex items-center gap-1 text-xs text-amber-600 font-medium">
                    <Lock className="w-3 h-3" />
                    Locked
                  </span>
                )}
              </label>
              <input
                type="number"
                placeholder="Enter age (1–18)"
                value={formData.age}
                onChange={(e) => handleInputChange('age', e.target.value)}
                disabled={isPremium}
                min="1"
                max="18"
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all',
                  errors.age ? 'border-red-500' : 'border-slate-200',
                  isPremium && 'opacity-60 cursor-not-allowed bg-slate-50'
                )}
              />
              {errors.age && <p className="text-xs text-red-600 mt-1 font-medium">{errors.age}</p>}
              {isPremium && (
                <p className="text-xs text-slate-500 mt-1">
                  Age cannot be changed for premium profiles to maintain grade-appropriate content access.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                Grade
                {isPremium && (
                  <span className="flex items-center gap-1 text-xs text-amber-600 font-medium">
                    <Lock className="w-3 h-3" />
                    Locked
                  </span>
                )}
              </label>
              <select
                value={formData.grade}
                onChange={(e) => handleInputChange('grade', e.target.value)}
                disabled={isPremium}
                className={cn(
                  'w-full px-4 py-3 rounded-xl border-2 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all',
                  errors.grade ? 'border-red-500' : 'border-slate-200',
                  isPremium && 'opacity-60 cursor-not-allowed bg-slate-50'
                )}
              >
                <option value="">Select grade</option>
                {[1, 2, 3, 4, 5].map((g) => (
                  <option key={g} value={String(g)}>Grade {g}</option>
                ))}
              </select>
              {errors.grade && <p className="text-xs text-red-600 mt-1 font-medium">{errors.grade}</p>}
              {isPremium && (
                <p className="text-xs text-slate-500 mt-1">
                  Grade cannot be changed for premium profiles to prevent unauthorized access to other grade materials.
                </p>
              )}
            </div>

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
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mb-4"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <UserCog className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>

          {/* Delete Profile Button */}
          <button
            type="button"
            onClick={handleDeleteClick}
            disabled={isLoading || isDeleting}
            className="w-full px-6 py-4 rounded-xl border-2 border-red-500 bg-red-50 text-red-600 font-semibold hover:bg-red-600 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Trash2 className="w-5 h-5" />
            Delete Profile
          </button>
        </form>
      </main>

      {/* Initial Delete Warning Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Delete Kid Profile?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {kidProfile?.fname} {kidProfile?.lname}'s profile? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:gap-2">
            <button
              onClick={() => setShowDeleteDialog(false)}
              className="flex-1 px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={handleDeleteConfirm}
              className="flex-1 px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-all font-semibold"
            >
              Yes, Delete
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Premium Profile Warning Dialog */}
      <Dialog open={showPremiumWarning} onOpenChange={setShowPremiumWarning}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Premium Profile Warning</DialogTitle>
            <DialogDescription>
              You are about to delete a premium kid profile. This will remove all premium features and learning progress associated with {kidProfile?.fname} {kidProfile?.lname}'s account. Are you sure you want to continue?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:gap-2">
            <button
              onClick={() => setShowPremiumWarning(false)}
              className="flex-1 px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700"
            >
              Cancel
            </button>
            <button
              onClick={handlePremiumWarningContinue}
              className="flex-1 px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-all font-semibold"
            >
              Continue
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Final Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              This is your final confirmation. Deleting {kidProfile?.fname} {kidProfile?.lname}'s profile will permanently remove all their data, progress, and settings. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:gap-2">
            <button
              onClick={() => setShowConfirmDialog(false)}
              disabled={isDeleting}
              className="flex-1 px-4 py-2 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 transition-all font-semibold text-slate-700 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleFinalDelete}
              disabled={isDeleting}
              className="flex-1 px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-all font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Confirm Delete'
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EditKidProfile;
