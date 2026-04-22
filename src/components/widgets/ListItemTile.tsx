import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ListItemTileProps {
  icon?: React.ReactNode;
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  showChevron?: boolean;
  onClick?: () => void;
  destructive?: boolean;
  className?: string;
}

const ListItemTile: React.FC<ListItemTileProps> = ({
  icon,
  title,
  subtitle,
  trailing,
  showChevron = true,
  onClick,
  destructive = false,
  className,
}) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 p-4 rounded-xl transition-colors text-left',
        'hover:bg-accent',
        destructive && 'text-destructive hover:bg-destructive/5',
        className
      )}
    >
      {icon && (
        <div className={cn(
          'w-10 h-10 rounded-xl flex items-center justify-center',
          destructive ? 'bg-destructive/10' : 'bg-primary/10'
        )}>
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className={cn(
          'font-medium truncate',
          destructive ? 'text-destructive' : 'text-foreground'
        )}>
          {title}
        </p>
        {subtitle && (
          <p className="text-sm text-muted-foreground truncate">{subtitle}</p>
        )}
      </div>
      {trailing && <div className="flex-shrink-0">{trailing}</div>}
      {showChevron && !trailing && (
        <ChevronRight className={cn(
          'w-5 h-5 flex-shrink-0',
          destructive ? 'text-destructive/50' : 'text-muted-foreground'
        )} />
      )}
    </button>
  );
};

export default ListItemTile;

