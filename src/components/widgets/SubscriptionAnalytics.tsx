import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Users, Calendar, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface SubscriptionStats {
  total: number;
  active: number;
  pending: number;
  failed: number;
  cancelled: number;
  refunded: number;
  monthly: number;
  yearly: number;
  total_revenue: number;
  total_income: number;
  total_refunded: number;
  cancelled_value: number;
  active_subscriptions: Subscription[];
  cancelled_subscriptions: Subscription[];
  refunded_subscriptions: Subscription[];
}

interface Subscription {
  subscription_id: string;
  user_id: string;
  total_amount: number;
  billing_period: string;
  subscribed_date: string;
  renewal_date: string;
  payment_status: string;
  is_active: boolean;
  refunded?: boolean;
  Unsubscribe_reasons?: string;
}

const SubscriptionAnalytics: React.FC = () => {
  const [stats, setStats] = useState<SubscriptionStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showCancelledDialog, setShowCancelledDialog] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSubscriptionStats();
  }, []);

  const fetchSubscriptionStats = async () => {
    setIsLoading(true);
    try {
      const response = await api.get<{ stats: SubscriptionStats }>('/subscriptions/stats');
      setStats(response.stats);
    } catch (error: any) {
      toast({
        title: 'Failed to Load Stats',
        description: error.message || 'Could not fetch subscription statistics',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getDaysUntilRenewal = (renewalDate: string) => {
    const now = new Date();
    const renewal = new Date(renewalDate);
    const diffTime = renewal.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-5 shadow-lg border border-indigo-100/50">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 rounded w-1/3"></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="h-24 bg-slate-200 rounded-xl"></div>
            <div className="h-24 bg-slate-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <>
      <div className="bg-white rounded-2xl p-5 shadow-lg border border-indigo-100/50">
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-800">Subscription Analytics</h2>
        </div>

        {/* Revenue Cards */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Total Income */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border-2 border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-green-500 shadow-md">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-semibold text-green-700">Total Income</span>
            </div>
            <p className="text-2xl font-bold text-green-800">{formatCurrency(stats.total_income)}</p>
            <p className="text-xs text-green-600 mt-1">{stats.active} active subscriptions</p>
            {stats.total_refunded > 0 && (
              <p className="text-xs text-orange-600 mt-1">
                -{formatCurrency(stats.total_refunded)} refunded
              </p>
            )}
          </div>

          {/* Cancelled Value */}
          <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-xl p-4 border-2 border-red-200">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 rounded-lg bg-red-500 shadow-md">
                <TrendingDown className="w-4 h-4 text-white" />
              </div>
              <span className="text-xs font-semibold text-red-700">Cancelled Value</span>
            </div>
            <p className="text-2xl font-bold text-red-800">{formatCurrency(stats.cancelled_value)}</p>
            <button
              onClick={() => setShowCancelledDialog(true)}
              className="text-xs text-red-600 mt-1 hover:underline"
            >
              {stats.cancelled} cancelled subscriptions →
            </button>
            {stats.refunded > 0 && (
              <p className="text-xs text-orange-600 mt-1">
                {stats.refunded} refunded
              </p>
            )}
          </div>
        </div>

        {/* Subscription Breakdown */}
        <div className="bg-slate-50 rounded-xl p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-700 mb-2">Subscription Breakdown</h3>
          
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center justify-between p-2 bg-white rounded-lg">
              <span className="text-xs text-slate-600">Monthly</span>
              <span className="text-sm font-bold text-indigo-600">{stats.monthly}</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-white rounded-lg">
              <span className="text-xs text-slate-600">Yearly</span>
              <span className="text-sm font-bold text-indigo-600">{stats.yearly}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cancelled Subscriptions Dialog */}
      <Dialog open={showCancelledDialog} onOpenChange={setShowCancelledDialog}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-red-600" />
              Cancelled Subscriptions
            </DialogTitle>
            <DialogDescription>
              Subscriptions that have been cancelled or expired
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            {stats.cancelled_subscriptions.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                No cancelled subscriptions
              </div>
            ) : (
              stats.cancelled_subscriptions.map((sub) => {
                const daysUntilRenewal = getDaysUntilRenewal(sub.renewal_date);
                const isExpired = daysUntilRenewal < 0;

                return (
                  <div
                    key={sub.subscription_id}
                    className="bg-slate-50 rounded-xl p-4 border border-slate-200"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          {formatCurrency(sub.total_amount)} / {sub.billing_period}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          ID: {sub.subscription_id}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          Cancelled
                        </span>
                        {sub.refunded && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                            Refunded
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-500">Subscribed:</span>
                        <p className="font-medium text-slate-700">{formatDate(sub.subscribed_date)}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Renewal Date:</span>
                        <p className="font-medium text-slate-700">{formatDate(sub.renewal_date)}</p>
                      </div>
                    </div>

                    {isExpired ? (
                      <div className="mt-2 flex items-center gap-1 text-xs text-red-600">
                        <Calendar className="w-3 h-3" />
                        <span>Expired {Math.abs(daysUntilRenewal)} days ago</span>
                      </div>
                    ) : (
                      <div className="mt-2 flex items-center gap-1 text-xs text-orange-600">
                        <Calendar className="w-3 h-3" />
                        <span>{daysUntilRenewal} days until expiration</span>
                      </div>
                    )}

                    {sub.Unsubscribe_reasons && (
                      <div className="mt-3 pt-3 border-t border-slate-200">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Reason:</span>
                        <p className="text-xs text-slate-700 mt-1">{sub.Unsubscribe_reasons}</p>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SubscriptionAnalytics;
