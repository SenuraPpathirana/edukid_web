import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface AppHeaderProps {
  title: string;
  showBack?: boolean;
  action?: React.ReactNode;
  transparent?: boolean;
}

const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  showBack = false,
  action,
  transparent = false,
}) => {
  const navigate = useNavigate();

  return (
    <header className={cn(
      'sticky top-0 z-50 safe-area-top',
      transparent ? 'bg-transparent' : 'bg-background/95 backdrop-blur-sm border-b border-border'
    )}>
      <div className="flex items-center justify-between h-14 px-4">
        <div className="flex items-center gap-3">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 -ml-2 flex items-center justify-center rounded-xl hover:bg-accent transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-foreground" />
            </button>
          )}
          <h1 className="text-lg font-semibold text-foreground">{title}</h1>
        </div>
        {action && <div>{action}</div>}
      </div>
    </header>
  );
};

export default AppHeader;

