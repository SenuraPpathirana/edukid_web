import { api } from '@/lib/api';

export interface Subscription {
  subscription_id: string;
  kid_id: string;
  total_amount: number;
  billing_period: 'Monthly' | 'Yearly' | 'Weekly' | 'Daily';
  subscribed_date: string;
  renewal_date?: string;
  payment_status: 'Paid' | 'Failed' | 'Pending';
}

export interface CreateSubscriptionRequest {
  billing_period: 'Monthly' | 'Yearly' | 'Weekly' | 'Daily';
  total_amount: number;
  kid_id?: string;
  kid_ids?: string[];
}

export interface ProcessPaymentRequest {
  subscription_id: string;
  payment_method: string;
  transaction_amount: number;
  payment_details?: any;
}

export interface SubscriptionStats {
  total: number;
  active: number;
  pending: number;
  failed: number;
  monthly: number;
  yearly: number;
  total_revenue: number;
}

export const subscriptionsService = {
  // Get all subscriptions for user
  getUserSubscriptions: async () => {
    return api.get<{ subscriptions: Subscription[] }>('/subscriptions');
  },

  // Cancel subscription with reason and kid_ids
  cancelSubscription: async (subscriptionId: string, body: { reason?: string; kid_ids?: string[] }) => {
    return api.post<{ message: string }>(`/subscriptions/${subscriptionId}/cancel`, body);
  },

  // Get active subscription
  getActiveSubscription: async () => {
    return api.get<{ 
      subscription: Subscription | null; 
      subscriptions: (Subscription & { kids: any[] })[]; 
      kids: any[] 
    }>('/subscriptions/active');
  },

  // Get specific subscription
  getSubscriptionById: async (subscriptionId: string) => {
    return api.get<Subscription>(`/subscriptions/${subscriptionId}`);
  },

  // Create new subscription
  createSubscription: async (request: CreateSubscriptionRequest) => {
    return api.post<{ message: string; subscription: Subscription }>(
      '/subscriptions',
      request
    );
  },

  // Process payment
  processPayment: async (request: ProcessPaymentRequest) => {
    return api.post<{
      message: string;
      subscription: Subscription;
      transaction: any;
    }>('/subscriptions/payment', request);
  },

  // Update subscription
  updateSubscription: async (
    subscriptionId: string,
    updates: { payment_status?: string; renewal_date?: string }
  ) => {
    return api.patch<{ message: string; subscription: Subscription }>(
      `/subscriptions/${subscriptionId}`,
      updates
    );
  },

  // Get subscription statistics (admin only)
  getSubscriptionStats: async () => {
    return api.get<{ stats: SubscriptionStats }>('/subscriptions/stats');
  },

  // Initiate PayHere payment — returns order params + hash for JS SDK
  initiatePayHere: async (params: {
    billing_period: string;
    total_amount: number;
    kid_id?: string;
    kid_ids?: string[];
    first_name?: string;
    last_name?: string;
    email?: string;
    phone?: string;
  }) => {
    return api.post<{
      subscription_id: string;
      payhere: {
        sandbox: boolean;
        merchant_id: string;
        order_id: string;
        amount: string;
        currency: string;
        hash: string;
        items: string;
        first_name: string;
        last_name: string;
        email: string;
        phone: string;
        notify_url: string;
        return_url: string;
        cancel_url: string;
      };
    }>('/subscriptions/payhere/initiate', params);
  },

  // Confirm payment via bypass (test mode — marks subscription + kids as Paid)
  confirmBypassPayment: (subscription_id: string, kid_ids?: string[]) => {
    return api.post<{ message: string; subscription: object }>(
      '/subscriptions/bypass-payment',
      { subscription_id, kid_ids }
    );
  },

  // Get kids linked to a subscription
  getSubscriptionKids: async (subscriptionId: string) => {
    return api.get<{ kids: any[] }>(`/subscriptions/${subscriptionId}/kids`);
  },

  // Update kids linked to a subscription (1-5 kids)
  updateSubscriptionKids: async (subscriptionId: string, kid_ids: string[]) => {
    return api.put<{ message: string; linked_kids: string[] }>(
      `/subscriptions/${subscriptionId}/kids`,
      { kid_ids }
    );
  },
};
