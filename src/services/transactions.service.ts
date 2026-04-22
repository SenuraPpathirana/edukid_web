import { api } from '@/lib/api';

export interface Transaction {
  transaction_id: string;
  subscription_id: string;
  amount: number;
  method?: string;
  transaction_date: string;
  status: 'Success' | 'Pending' | 'Failed';
  report_id?: string;
  subscription?: {
    user_id: string;
    subscription_id: string;
    billing_period: string;
    total_amount: number;
  };
}

export interface CreateTransactionRequest {
  subscription_id: string;
  amount: number;
  method?: string;
  status?: 'Success' | 'Pending' | 'Failed';
}

export interface TransactionStats {
  total: number;
  successful: number;
  pending: number;
  failed: number;
  total_revenue: number;
  by_method: Record<string, number>;
}

export const transactionsService = {
  // Get all transactions for user
  getUserTransactions: async () => {
    return api.get<{ transactions: Transaction[] }>('/transactions');
  },

  // Get recent transactions
  getRecentTransactions: async (limit: number = 5) => {
    return api.get<{ transactions: Transaction[] }>(
      `/transactions/recent?limit=${limit}`
    );
  },

  // Get specific transaction
  getTransactionById: async (transactionId: string) => {
    return api.get<Transaction>(`/transactions/${transactionId}`);
  },

  // Get transactions for a subscription
  getSubscriptionTransactions: async (subscriptionId: string) => {
    return api.get<{ transactions: Transaction[] }>(
      `/transactions/subscription/${subscriptionId}`
    );
  },

  // Create new transaction
  createTransaction: async (request: CreateTransactionRequest) => {
    return api.post<{ message: string; transaction: Transaction }>(
      '/transactions',
      request
    );
  },

  // Update transaction status
  updateTransactionStatus: async (
    transactionId: string,
    status: 'Success' | 'Pending' | 'Failed'
  ) => {
    return api.patch<{ message: string; transaction: Transaction }>(
      `/transactions/${transactionId}/status`,
      { status }
    );
  },

  // Get transaction statistics (admin only)
  getTransactionStats: async () => {
    return api.get<{ stats: TransactionStats }>('/transactions/stats');
  },
};
