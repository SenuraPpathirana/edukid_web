import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Loader2, Mail, ArrowLeft } from 'lucide-react';
import { authService, tokenService } from '@/services/auth.service';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/lib/api';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPendingDialog, setShowPendingDialog] = useState(false);
  const isAdminLogin = location.state?.isAdminLogin || false;
  const [form, setForm] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await authService.login({
        email: form.email,
        password: form.password,
      });

      // Store token and user info
      tokenService.setToken(response.accessToken);
      tokenService.setUser(response.user);

      // Check user role
      const role = response.user.role || 'user';
      console.log('👤 User logged in with role:', role);

      // If logging in as admin with token, create admin request
      if (isAdminLogin) {
        if (role === 'admin') {
          // User is already an admin
          sessionStorage.removeItem('adminToken');
          toast({
            title: t('admin.alreadyAdmin') || 'Already an Admin!',
            description: t('admin.alreadyAdminDesc') || 'You are already an administrator.',
          });
          navigate('/admin/dashboard');
          return;
        } else if (role === 'pending') {
          // User already has a pending request
          sessionStorage.removeItem('adminToken');
          setShowPendingDialog(true);
          return;
        }
        
        // Regular user trying to become admin
        const adminToken = sessionStorage.getItem('adminToken');
        if (adminToken) {
          try {
            console.log('🔐 Creating admin request for existing user...');
            await api.post('/admin/create-request', { token: adminToken });
            
            // Clear the token
            sessionStorage.removeItem('adminToken');
            
            toast({
              title: 'Admin Request Submitted!',
              description: 'Your account has been set to pending. You will be notified once approved.',
            });
            
            // Update local user role to pending
            const updatedUser = { ...response.user, role: 'pending' };
            tokenService.setUser(updatedUser);
            
            // Show pending dialog
            setShowPendingDialog(true);
            return;
          } catch (adminError: any) {
            console.error('❌ Failed to create admin request:', adminError);
            toast({
              title: 'Admin Request Failed',
              description: adminError.message || 'Failed to submit admin request.',
              variant: 'destructive',
            });
            // Continue with normal login flow
          }
        }
      }

      // Navigate based on role
      if (role === 'admin') {
        toast({
          title: 'Welcome back, Admin!',
          description: response.message,
        });
        navigate('/admin/dashboard');
      } else if (role === 'pending') {
        // Show pending approval dialog
        setShowPendingDialog(true);
      } else {
        // Default user role
        toast({
          title: 'Welcome back!',
          description: response.message,
        });
        navigate('/kids');
      }
    } catch (error: any) {
      if (error.status === 403) {
        toast({
          title: 'Email Not Verified',
          description: 'Please verify your email first.',
          variant: 'destructive',
        });
        navigate('/verify-email', { state: { email: form.email } });
      } else {
        toast({
          title: 'Login Failed',
          description: error.message || 'Invalid email or password.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const isValid = form.email && form.password;

  const handleContactAdmin = () => {
    window.location.href = 'mailto:admin@edukid.com?subject=Admin%20Approval%20Request&body=Hello%2C%0A%0AI%20am%20waiting%20for%20my%20admin%20account%20approval.%20Please%20review%20my%20request.%0A%0AThank%20you.';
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
              <h1 className="text-2xl font-bold text-slate-800">
                {isAdminLogin ? t('admin.adminLogin') : t('auth.login')}
              </h1>
              <p className="text-sm text-slate-500">
                {isAdminLogin ? 'Admin access login' : 'Sign in to your account'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-8 py-8">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100">
          <form onSubmit={handleSubmit}>
            {isAdminLogin ? (
              <div className="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-200">
                <p className="text-sm text-indigo-700 font-medium mb-1">
                  ⚡ {t('admin.promotionMode') || 'Admin Promotion Mode'}
                </p>
                <p className="text-xs text-slate-600">
                  {t('admin.promotionModeDesc') || 'Login with your existing account to request admin access. Your account will be set to pending status for approval.'}
                </p>
              </div>
            ) : (
              <p className="text-slate-600 mb-6">
                {t('auth.welcomeBack') || 'Welcome back! Sign in to continue.'}
              </p>
            )}

            <div className="space-y-4 mb-8">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-800 mb-2">
                  {t('auth.email')}
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={t('auth.enterEmail') || 'Enter your email'}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-800 mb-2">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={t('auth.enterPassword') || 'Enter your password'}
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
                  {t('auth.loggingIn') || 'Logging in...'}
                </>
              ) : (
                t('auth.login')
              )}
            </button>

            <div className="text-center mt-6 space-y-4">
              <button
                type="button"
                onClick={() => navigate('/account-recovery')}
                className="text-sm text-indigo-600 font-medium hover:underline"
              >
                {t('auth.forgotPassword')}
              </button>
              <p className="text-sm text-slate-600">
                {t('auth.dontHaveAccount')}{' '}
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="text-indigo-600 font-medium hover:underline"
                >
                  {t('auth.signUp')}
                </button>
              </p>

              <p className="text-sm text-slate-600">
                {t('admin.areYouAdmin') || 'Are you an administrator?'}{' '}
                <button
                  type="button"
                  onClick={() => navigate('/admin-token', { state: { mode: 'login' } })}
                  className="text-green-600 font-medium hover:underline"
                >
                  {t('admin.loginAsAdmin') || 'Login as an Admin'}
                </button>
              </p>
            </div>
          </form>
        </div>
      </main>


      {/* Pending Approval Dialog */}
      <AlertDialog open={showPendingDialog} onOpenChange={setShowPendingDialog}>
        <AlertDialogContent className="w-[calc(100%-2rem)] max-w-[320px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-orange-600">
              <Loader2 className="w-5 h-5 animate-spin" />
              Admin Approval Processing
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base pt-2">
              Your admin account request is currently being reviewed by our administration team.
              You will be redirected to admin page once your account has been approved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-3 sm:flex-col">
            <AlertDialogAction
              onClick={() => {
                setShowPendingDialog(false);
                navigate('/kids');
              }}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-base py-3"
            >
              Continue to User Dashboard
            </AlertDialogAction>
            <p className="text-center text-sm text-slate-600">
              Need assistance?{' '}
              <button
                type="button"
                onClick={handleContactAdmin}
                className="text-indigo-600 font-medium hover:underline"
              >
                Contact Administration
              </button>
            </p>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Login;

