import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { authService } from '@/services/auth.service';
import { useToast } from '@/hooks/use-toast';

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    contactNo: '',
    email: '',
    password: '',
    confirmPassword: '',
    address: '',
    gender: 'male',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await authService.register({
        fname: form.firstName,
        lname: form.lastName,
        email: form.email,
        password: form.password,
        contact_number: form.contactNo,
        address: form.address,
        gender: form.gender,
      });

      toast({
        title: 'Success!',
        description: response.message,
      });

      // Show OTP if in development mode (email not configured)
      if (response.otp_debug) {
        toast({
          title: 'Development Mode OTP',
          description: `Your verification code is: ${response.otp_debug}`,
          duration: 10000,
        });
      }

      // Navigate to email verification with the email
      navigate('/verify-email', { state: { email: form.email } });
    } catch (error: any) {
      toast({
        title: 'Registration Failed',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isValid = form.firstName && form.lastName && form.contactNo && form.email && form.password && form.password === form.confirmPassword && form.address;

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
              <h1 className="text-2xl font-bold text-slate-800">{t('auth.signUp')}</h1>
              <p className="text-sm text-slate-500">Create your parent account</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-8 py-8">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100">
          <form onSubmit={handleSubmit}>
            <p className="text-slate-600 mb-6">
              {t('auth.createParentAccount')}
            </p>

            <div className="space-y-4 mb-8">
              {/* First Name & Last Name */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    placeholder={t('auth.firstName')}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    placeholder={t('auth.lastName')}
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* Contact No */}
              <div>
                <input
                  type="tel"
                  value={form.contactNo}
                  onChange={(e) => setForm({ ...form, contactNo: e.target.value })}
                  placeholder={t('auth.contactNumber')}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Email */}
              <div>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={t('auth.email')}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>

              {/* New Password & Confirm Password */}
              <div className="grid grid-cols-2 gap-4">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={t('auth.password')}
                    className="w-full px-4 py-3 pr-12 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder={t('auth.confirmPassword')}
                    className="w-full px-4 py-3 pr-12 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Address */}
              <div>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder={t('auth.address')}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Gender */}
              <div className="flex items-center gap-8">
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className="relative">
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={form.gender === 'male'}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="peer sr-only"
                    />
                    <div className="w-6 h-6 rounded-full border-2 border-indigo-600 peer-checked:border-indigo-600 flex items-center justify-center">
                      <div className={cn(
                        "w-3 h-3 rounded-full bg-indigo-600 transition-opacity",
                        form.gender === 'male' ? 'opacity-100' : 'opacity-0'
                      )} />
                    </div>
                  </div>
                  <span className="text-slate-800 font-medium">{t('auth.male')}</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <div className="relative">
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={form.gender === 'female'}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="peer sr-only"
                    />
                    <div className="w-6 h-6 rounded-full border-2 border-indigo-600 peer-checked:border-indigo-600 flex items-center justify-center">
                      <div className={cn(
                        "w-3 h-3 rounded-full bg-indigo-600 transition-opacity",
                        form.gender === 'female' ? 'opacity-100' : 'opacity-0'
                      )} />
                    </div>
                  </div>
                  <span className="text-slate-800 font-medium">{t('auth.female')}</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={!isValid || isLoading}
              className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {t('auth.signingUp')}
                </>
              ) : (
                t('auth.signUp')
              )}
            </button>

            <p className="text-center text-sm text-slate-600 mt-6">
              {t('auth.alreadyHaveAccount')}{' '}
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-indigo-600 font-medium hover:underline"
              >
                {t('auth.login')}
              </button>
            </p>

            <div className="mt-4 pt-4 border-t border-slate-200">
              <p className="text-center text-sm text-slate-600">
                {t('admin.areYouAdmin')}{' '}
                <button
                  type="button"
                  onClick={() => navigate('/admin-token')}
                  className="text-green-600 font-medium hover:underline"
                >
                  {t('admin.signUpAsAdmin') || 'Sign up as an Admin'}
                </button>
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default SignUp;
