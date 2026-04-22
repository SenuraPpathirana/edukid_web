import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Mail, Save, X, Menu, UserCircle } from 'lucide-react';
import AdminSidebar from '@/components/layouts/AdminSidebar';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/lib/api';

export default function AdminProfile() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingProfile, setIsFetchingProfile] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    contactNo: '',
    address: '',
    gender: 'male',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [originalEmail, setOriginalEmail] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsFetchingProfile(true);
    try {
      const response = await api.get<{ user: any }>('/users/me');
      const user = response.user;

      setForm({
        firstName: user.fname || '',
        lastName: user.lname || '',
        email: user.email || '',
        contactNo: user.contact_number || '',
        address: user.address || '',
        gender: user.gender || 'male',
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      setOriginalEmail(user.email || '');
    } catch (error: any) {
      toast({
        title: 'Failed to Load Profile',
        description: error.message || 'Could not fetch profile data',
        variant: 'destructive',
      });
    } finally {
      setIsFetchingProfile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (form.currentPassword && form.newPassword) {
        if (form.newPassword !== form.confirmPassword) {
          toast({
            title: 'Error',
            description: 'New passwords do not match',
            variant: 'destructive',
          });
          setIsLoading(false);
          return;
        }
      }

      const response = await api.put<{ message: string; user: any; email_changed: boolean }>('/users/me', {
        fname: form.firstName,
        lname: form.lastName,
        email: form.email,
        gender: form.gender,
        contact_number: form.contactNo,
        address: form.address,
        current_password: form.currentPassword || undefined,
        new_password: form.newPassword || undefined,
      });

      if (response.email_changed) {
        toast({
          title: 'Email Verification Required',
          description: 'A verification code has been sent to your new email address',
        });
        navigate('/verify-email', { state: { email: form.email, from: 'admin-profile' } });
        return;
      }

      toast({
        title: 'Success!',
        description: 'Profile updated successfully',
      });

      setOriginalEmail(form.email);
      setForm({ 
        ...form, 
        currentPassword: '', 
        newPassword: '', 
        confirmPassword: '' 
      });

    } catch (error: any) {
      toast({
        title: 'Update Failed',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isValid = form.firstName && form.lastName && form.email && form.contactNo && form.address;

  if (isFetchingProfile) {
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
                <h1 className="text-2xl font-bold text-slate-800">Admin Profile</h1>
                <p className="text-sm text-slate-500">Manage your account settings</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="px-6 py-2.5 rounded-xl border-2 border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-all flex items-center gap-2"
              >
                <X className="w-5 h-5" />
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!isValid || isLoading}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-12 gap-6">
              {/* Left Column - Form Fields */}
              <div className="col-span-8 space-y-6">
                {/* Personal Information */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-4">Personal Information</h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">First Name</label>
                        <input
                          type="text"
                          value={form.firstName}
                          onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                          placeholder="First Name"
                          className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Last Name</label>
                        <input
                          type="text"
                          value={form.lastName}
                          onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                          placeholder="Last Name"
                          className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Contact Number</label>
                      <input
                        type="tel"
                        value={form.contactNo}
                        onChange={(e) => setForm({ ...form, contactNo: e.target.value })}
                        placeholder="Contact No"
                        className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Address</label>
                      <textarea
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="Address"
                        rows={3}
                        className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Gender</label>
                      <div className="flex gap-4">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="gender"
                            value="male"
                            checked={form.gender === 'male'}
                            onChange={(e) => setForm({ ...form, gender: e.target.value })}
                            className="mr-2 w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-slate-700">Male</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="gender"
                            value="female"
                            checked={form.gender === 'female'}
                            onChange={(e) => setForm({ ...form, gender: e.target.value })}
                            className="mr-2 w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-slate-700">Female</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="gender"
                            value="other"
                            checked={form.gender === 'other'}
                            onChange={(e) => setForm({ ...form, gender: e.target.value })}
                            className="mr-2 w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span className="text-sm font-medium text-slate-700">Other</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Account Security */}
                <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100">
                  <h3 className="text-lg font-bold text-slate-800 mb-4">Account Security</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Email Address
                        {form.email !== originalEmail && (
                          <span className="ml-2 text-xs text-amber-600">(Verification required)</span>
                        )}
                      </label>
                      <div className="relative">
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="Email"
                          className="w-full px-4 py-3 pr-10 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                        {form.email !== originalEmail && (
                          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-600" />
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Current Password
                        <span className="text-xs text-slate-500 ml-2">(Leave empty to keep unchanged)</span>
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={form.currentPassword}
                          onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                          placeholder="Enter current password"
                          className="w-full px-4 py-3 pr-12 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    {form.currentPassword && (
                      <>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">New Password</label>
                          <div className="relative">
                            <input
                              type={showNewPassword ? 'text' : 'password'}
                              value={form.newPassword}
                              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                              placeholder="Enter new password"
                              className="w-full px-4 py-3 pr-12 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPassword(!showNewPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                            >
                              {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Confirm New Password</label>
                          <input
                            type="password"
                            value={form.confirmPassword}
                            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                            placeholder="Confirm new password"
                            className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                          />
                          {form.newPassword && form.confirmPassword && form.newPassword !== form.confirmPassword && (
                            <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column - Profile Preview */}
              <div className="col-span-4 space-y-6">
                {/* Profile Preview */}
                <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-xl">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <UserCircle className="w-5 h-5" />
                    Profile Preview
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm opacity-75 mb-1">Name</p>
                      <p className="font-semibold">{form.firstName && form.lastName ? `${form.firstName} ${form.lastName}` : 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm opacity-75 mb-1">Email</p>
                      <p className="font-semibold text-sm break-all">{form.email || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm opacity-75 mb-1">Contact</p>
                      <p className="font-semibold">{form.contactNo || 'Not set'}</p>
                    </div>
                    <div>
                      <p className="text-sm opacity-75 mb-1">Gender</p>
                      <p className="font-semibold capitalize">{form.gender}</p>
                    </div>
                  </div>
                </div>

                {/* Help Card */}
                <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-amber-900 mb-2">💡 Tips</h3>
                  <ul className="text-sm text-amber-800 space-y-2">
                    <li>• Use a strong password</li>
                    <li>• Keep contact info updated</li>
                    <li>• Verify email changes</li>
                    <li>• Review settings regularly</li>
                  </ul>
                </div>
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
