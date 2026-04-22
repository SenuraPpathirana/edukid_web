import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, Loader2, Mail, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/lib/api';

const AdminTokenVerification: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [token, setToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const mode = location.state?.mode || 'signup'; // 'signup' or 'login'

  const handleVerifyToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Call backend API to verify token
      const response = await api.post<{ message: string; valid: boolean }>(
        '/admin/verify-token',
        { token }
      );

      if (response.valid) {
        // Store token for use
        sessionStorage.setItem('adminToken', token);
        console.log('✅ Token verified and stored in sessionStorage:', token.substring(0, 8) + '...');
        
        if (mode === 'login') {
          // Existing user wants to become admin
          toast({
            title: 'Token Verified!',
            description: 'Login with your existing account to request admin access',
          });
          navigate('/login', { state: { isAdminLogin: true } });
        } else {
          // New admin signup
          toast({
            title: 'Token Verified!',
            description: 'You can now proceed to admin registration',
          });
          navigate('/admin-signup', { state: { token } });
        }
      } else {
        toast({
          title: 'Invalid Token',
          description: 'Please check your admin token or contact administration',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Verification Failed',
        description: error.message || 'Invalid or expired token',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestToken = () => {
    // Open email app to contact admin
    window.location.href = 'mailto:admin@edukid.com?subject=Admin%20Token%20Request&body=Hello%2C%0A%0AI%20would%20like%20to%20request%20an%20admin%20token%20to%20register%20as%20an%20administrator.%0A%0AThank%20you.';
    
    toast({
      title: 'Email App Opened',
      description: 'Please send your token request to the administrator',
    });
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
              <h1 className="text-2xl font-bold text-slate-800">Admin Verification</h1>
              <p className="text-sm text-slate-500">Verify your admin token</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-8 py-12">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-4 shadow-lg">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              {mode === 'login' ? 'Admin Promotion' : 'Admin Registration'}
            </h2>
            <p className="text-slate-600 text-center">
              {mode === 'login' 
                ? 'Enter your admin token to promote an existing account to admin' 
                : 'Enter your admin token to proceed with registration'
              }
            </p>
          </div>

          <form onSubmit={handleVerifyToken} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-2">
                Admin Token <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter admin token"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={!token || isLoading}
              className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify Token'
              )}
            </button>

            <button
              type="button"
              onClick={handleRequestToken}
              className="w-full px-6 py-3 rounded-xl border-2 border-slate-200 bg-white text-slate-700 font-semibold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
            >
              <Mail className="w-5 h-5" />
              Request Token via Email
            </button>

            <p className="text-center text-sm text-slate-600 mt-6">
              Not an admin?{' '}
              <button
                type="button"
                onClick={() => navigate('/signup')}
                className="text-indigo-600 font-medium hover:underline"
              >
                Sign up as Parent
              </button>
            </p>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AdminTokenVerification;


