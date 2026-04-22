import React from 'react';
import { Sparkles, Lock } from 'lucide-react';
import PrimaryButton from './PrimaryButton';

interface PremiumBannerProps {
  title?: string;
  description?: string;
  buttonText?: string;
  onUpgrade?: () => void;
}

const PremiumBanner: React.FC<PremiumBannerProps> = ({
  title = 'Unlock All Content',
  description = 'Get access to all learning materials, games, and certificates.',
  buttonText = 'Upgrade to Premium',
  onUpgrade,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/10">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-1/2 -translate-x-1/2" />
      
      <div className="relative">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-primary" />
          </div>
          <h3 className="font-semibold text-foreground">{title}</h3>
        </div>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        <PrimaryButton size="sm" onClick={onUpgrade}>
          {buttonText}
        </PrimaryButton>
      </div>
    </div>
  );
};

export default PremiumBanner;

