import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2, ShieldCheck, ArrowLeft, CreditCard, Users, Calendar } from 'lucide-react';
import { subscriptionsService } from '@/services/subscriptions.service';
import { useToast } from '@/hooks/use-toast';

// Augment window type for PayHere JS SDK
declare global {
  interface Window {
    payhere: {
      onCompleted: (orderId: string) => void;
      onDismissed: () => void;
      onError: (error: string) => void;
      startPayment: (payment: Record<string, unknown>) => void;
    };
  }
}

interface PaymentData {
  selectedKids: string[];
  packageId: number;
  packageName: string;
  billing: 'monthly' | 'yearly';
  amount: string;
}

const Payment: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const stateData = location.state?.packageDetails;
    const storedData = localStorage.getItem('pendingPremiumUpgrade');
    if (stateData) {
      setPaymentData(stateData);
    } else if (storedData) {
      setPaymentData(JSON.parse(storedData));
    } else {
      navigate('/premium');
    }
  }, [location, navigate]);

  const handlePayHere = async () => {
    if (!paymentData) return;
    setIsProcessing(true);

    try {
      const rawAmount = parseFloat(paymentData.amount.replace(/[^0-9.]/g, ''));
      const billingPeriod = paymentData.billing === 'yearly' ? 'Yearly' : 'Monthly';

      // Get stored user profile for name/email prefill
      const profileRaw = localStorage.getItem('userProfile');
      const profile = profileRaw ? JSON.parse(profileRaw) : {};
      const nameParts = (profile.name || '').split(' ');

      const response = await subscriptionsService.initiatePayHere({
        billing_period: billingPeriod,
        total_amount: rawAmount,
        kid_ids: paymentData.selectedKids,
        first_name: nameParts[0] || '',
        last_name: nameParts.slice(1).join(' ') || '',
        email: profile.email || '',
        phone: profile.phone || '',
      });

      const { payhere } = response;

      // Wire up PayHere SDK callbacks
      window.payhere.onCompleted = (orderId: string) => {
        console.log('PayHere payment completed:', orderId);
        localStorage.removeItem('pendingPremiumUpgrade');
        navigate('/payment-success', { state: { paymentData } });
      };

      window.payhere.onDismissed = () => {
        toast({
          title: 'Payment Cancelled',
          description: 'You dismissed the payment window. Please try again.',
          variant: 'destructive',
        });
        setIsProcessing(false);
      };

      window.payhere.onError = (error: string) => {
        toast({
          title: 'Payment Error',
          description: error || 'An error occurred during payment.',
          variant: 'destructive',
        });
        setIsProcessing(false);
      };

      // Launch PayHere popup
      window.payhere.startPayment({
        sandbox: payhere.sandbox,
        merchant_id: payhere.merchant_id,
        return_url: payhere.return_url,
        cancel_url: payhere.cancel_url,
        notify_url: payhere.notify_url,
        order_id: payhere.order_id,
        items: payhere.items,
        amount: payhere.amount,
        currency: payhere.currency,
        hash: payhere.hash,
        first_name: payhere.first_name,
        last_name: payhere.last_name,
        email: payhere.email,
        phone: payhere.phone,
        address: '',
        city: '',
        country: 'Sri Lanka',
      });
    } catch (error: any) {
      toast({
        title: 'Could Not Start Payment',
        description: error.message || 'Failed to initiate payment. Please try again.',
        variant: 'destructive',
      });
      setIsProcessing(false);
    }
  };

  const handleBypassSuccess = async () => {
    if (!paymentData) return;
    setIsProcessing(true);

    try {
      const rawAmount = parseFloat(paymentData.amount.replace(/[^0-9.]/g, ''));
      const billingPeriod = paymentData.billing === 'yearly' ? 'Yearly' : 'Monthly';

      const profileRaw = localStorage.getItem('userProfile');
      const profile = profileRaw ? JSON.parse(profileRaw) : {};
      const nameParts = (profile.name || '').split(' ');

      // Step 1: Create the pending subscription (stores kid_ids in backend)
      const initResponse = await subscriptionsService.initiatePayHere({
        billing_period: billingPeriod,
        total_amount: rawAmount,
        kid_ids: paymentData.selectedKids,
        first_name: nameParts[0] || '',
        last_name: nameParts.slice(1).join(' ') || '',
        email: profile.email || '',
        phone: profile.phone || '',
      });

      const subscription_id = initResponse.subscription_id;

      // Step 2: Confirm all tables (subscription, transaction, user, kid_profile)
      await subscriptionsService.confirmBypassPayment(subscription_id, paymentData.selectedKids);

      localStorage.removeItem('pendingPremiumUpgrade');
      toast({
        title: 'Payment Successful',
        description: 'Your subscription is now active and kid profiles upgraded to Premium.',
      });
      navigate('/payment-success', { state: { paymentData } });
    } catch (error: any) {
      toast({
        title: 'Bypass Payment Failed',
        description: error.message || 'Failed to process payment. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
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
              <h1 className="text-2xl font-bold text-slate-800">{t('payment.payment')}</h1>
              <p className="text-sm text-slate-500">Complete your premium subscription</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column - Order Summary */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-100 sticky top-24">
              <h3 className="font-semibold text-slate-800 text-lg mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-600" />
                {t('payment.orderSummary')}
              </h3>
              <div className="space-y-4">
                {paymentData && (
                  <>
                    {/* Package Details */}
                    <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-200">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium text-slate-800">{paymentData.packageName}</span>
                        <span className="text-xl font-bold text-indigo-600">{paymentData.amount}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span className="capitalize">{paymentData.billing}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>{paymentData.selectedKids.length} Profile{paymentData.selectedKids.length !== 1 ? 's' : ''}</span>
                        </div>
                      </div>
                    </div>

                    {/* Price Breakdown */}
                    <div className="space-y-2 text-sm pt-2">
                      <div className="flex justify-between text-slate-600">
                        <span>Subtotal</span>
                        <span>{paymentData.amount}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span>Tax</span>
                        <span>LKR 0</span>
                      </div>
                      <div className="flex justify-between pt-3 border-t-2 border-slate-200 font-bold text-lg">
                        <span className="text-slate-800">{t('payment.total')}</span>
                        <span className="text-indigo-600">{paymentData.amount}</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Payment Method */}
          <div className="lg:col-span-3 space-y-6">
            {/* Payment Method Card */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100">
              <h3 className="font-semibold text-slate-800 text-xl mb-6">Payment Method</h3>

              {/* PayHere Info */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200 mb-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-slate-800 mb-2">Secure Payment via PayHere</p>
                    <p className="text-sm text-slate-600">
                      You will be redirected to the PayHere secure payment window to complete your purchase. We accept Visa, Mastercard, and other local payment options.
                    </p>
                  </div>
                </div>
              </div>

              {/* Payment Logos */}
              <div className="flex items-center justify-center gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
                <div className="text-xs text-slate-500 font-medium">Accepted Payment Methods:</div>
                <div className="flex gap-3">
                  <div className="px-3 py-1.5 bg-white rounded border border-slate-200 text-xs font-semibold text-slate-700">VISA</div>
                  <div className="px-3 py-1.5 bg-white rounded border border-slate-200 text-xs font-semibold text-slate-700">Mastercard</div>
                  <div className="px-3 py-1.5 bg-white rounded border border-slate-200 text-xs font-semibold text-slate-700">AMEX</div>
                </div>
              </div>

              {/* Pay Button */}
              <button
                onClick={handlePayHere}
                disabled={isProcessing || !paymentData}
                className="w-full px-6 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Opening Payment...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    Pay {paymentData?.amount ?? ''}
                  </>
                )}
              </button>

              {/* Test Mode Button */}
              <button
                type="button"
                onClick={handleBypassSuccess}
                disabled={isProcessing || !paymentData}
                className="w-full mt-4 text-sm text-slate-500 hover:text-slate-700 underline underline-offset-2 disabled:opacity-50 transition-colors"
              >
                Test mode: Mark payment as successful
              </button>
            </div>

            {/* Security Notice */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
              <p className="text-sm text-blue-900">
                <span className="font-semibold">🔒 Secure Checkout:</span> Your payment information is encrypted and secure. We never store your credit card details.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Payment;
