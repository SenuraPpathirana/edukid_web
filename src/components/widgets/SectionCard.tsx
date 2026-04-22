import React from 'react';
import { cn } from '@/lib/utils';

interface SectionCardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
  action?: React.ReactNode;
  onClick?: () => void;
}

const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  children,
  className,
  elevated = false,
  action,
  onClick,
}) => {
  const Component = onClick ? 'button' : 'div';
  
  return (
    <Component
      onClick={onClick}
      className={cn(
        elevated ? 'card-elevated-lg' : 'card-elevated',
        'p-4',
        onClick && 'cursor-pointer hover:shadow-lg transition-all w-full text-left',
        className
      )}
    >
      {(title || action) && (
        <div className="flex items-center justify-between mb-3">
          <div>
            {title && (
              <h3 className="text-base font-semibold text-foreground">{title}</h3>
            )}
            {subtitle && (
              <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </Component>
  );
};

export default SectionCard;

