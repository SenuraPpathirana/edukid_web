import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader2, Mail, ArrowLeft } from 'lucide-react';
import { authService, tokenService } from '@/services/auth.service';
import { useToast } from '@/hooks/use-toast';

const EmailVerification: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const email = location.state?.email || '';
  const isAdmin = location.state?.isAdmin || false;
  
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!email) {
      toast({
        title: 'Error',
        description: 'Email not found. Please sign up again.',
        variant: 'destructive',
      });
      navigate('/signup');
    } else {
      inputRefs.current[0]?.focus();
    }
  }, [email, navigate, toast]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    setIsLoading(true);
    const otpCode = otp.join('');

    try {
      const response = await authService.verifyOtp(email, otpCode);

      if (response.accessToken) {
        tokenService.setToken(response.accessToken);
        tokenService.setUser(response.user);
      }
      
      toast({
        title: 'Email Verified!',
        description: response.message,
      });

      // If this is admin signup, create admin request with the token
      if (isAdmin) {
        try {
          // Get the stored token
          const adminToken = sessionStorage.getItem('adminToken');
          
          if (adminToken) {
            // Login first to get auth token
            // Note: User needs to set password during signup, we don't have it here
            // So we'll create the request after first login
            
            toast({
              title: 'Admin Account Created',
              description: 'Please login to complete your admin request',
            });
            
            // Clear the token from session
            sessionStorage.removeItem('adminToken');
            
            navigate('/login');
            return;
          }
        } catch (error) {
          console.error('Error creating admin request:', error);
        }
      }

      if (response.accessToken) {
        navigate('/kids');
      } else {
        navigate('/login');
      }
    } catch (error: any) {
      toast({
        title: 'Verification Failed',
        description: error.message || 'Invalid or expired code. Please try again.',
        variant: 'destructive',
      });
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setIsResending(true);

    try {
      const response = await authService.resendOtp(email);
      
      toast({
        title: 'Code Resent',
        description: response.message,
      });

      // Show OTP if in development mode
      if (response.otp_debug) {
        toast({
          title: 'Development Mode OTP',
          description: `Your verification code is: ${response.otp_debug}`,
          duration: 10000,
        });
      }

      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (error: any) {
      toast({
        title: 'Failed to Resend',
        description: error.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsResending(false);
    }
  };

  const isComplete = otp.every((digit) => digit !== '');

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
              <h1 className="text-2xl font-bold text-slate-800">Verify Email</h1>
              <p className="text-sm text-slate-500">Enter the verification code</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-8 py-8">
        <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-indigo-600" />
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">
              Check your email
            </h2>
            <p className="text-slate-600">
              We've sent a 6-digit code to your email address. Enter it below to verify.
            </p>
          </div>

          {/* OTP Inputs */}
          <div className="flex justify-center gap-3 mb-8">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className="w-12 h-14 text-center text-xl font-semibold rounded-xl border-2 border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
            ))}
          </div>

          <button
            onClick={handleVerify}
            disabled={!isComplete || isLoading}
            className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Verifying...
              </>
            ) : (
              'Verify'
            )}
          </button>

          <div className="text-center mt-6">
            <p className="text-sm text-slate-600">
              Didn't receive the code?{' '}
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="text-indigo-600 font-medium hover:underline disabled:opacity-50"
              >
                {isResending ? 'Resending...' : 'Resend code'}
              </button>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default EmailVerification;

