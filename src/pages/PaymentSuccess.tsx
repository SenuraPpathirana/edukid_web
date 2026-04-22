import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import PrimaryButton from '@/components/widgets/PrimaryButton';

interface PaymentData {
  selectedKids: string[];
  packageId: number;
  packageName: string;
  billing: 'monthly' | 'yearly';
  amount: string;
}

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const paymentData: PaymentData | null = location.state?.paymentData || null;

  return (
    <div className="app-container min-h-screen safe-area-bottom flex flex-col items-center justify-center px-6">
      <div className="text-center animate-scale-in">
        <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-success" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">
          Payment Successful!
        </h1>
        <p className="text-muted-foreground mb-8">
          Welcome to EduKid Premium. Your kids now have access to all premium content.
        </p>
        {paymentData && (
          <p className="text-sm text-muted-foreground mb-8">
            {paymentData.selectedKids.length} profile(s) activated · {paymentData.packageName} · {paymentData.amount}
          </p>
        )}
        <PrimaryButton onClick={() => navigate('/kids')}>
          Done
        </PrimaryButton>
      </div>
    </div>
  );
};

export default PaymentSuccess;

