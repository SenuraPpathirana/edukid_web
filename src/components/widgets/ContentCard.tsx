import React from 'react';
import { Lock, Download, Check, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ContentCardProps {
  title: string;
  thumbnail: string;
  isPremium?: boolean;
  isLocked?: boolean;
  isDownloaded?: boolean;
  onClick?: () => void;
}

const ContentCard: React.FC<ContentCardProps> = ({
  title,
  thumbnail,
  isPremium = false,
  isLocked = false,
  isDownloaded = false,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      className="relative flex flex-col items-center p-4 rounded-2xl bg-card border border-border hover:shadow-elevated transition-all text-center group"
    >
      <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-2xl mb-3 group-hover:scale-105 transition-transform">
        {thumbnail}
      </div>
      <p className="text-sm font-medium text-foreground line-clamp-2">{title}</p>
      
      {/* Top-right badge */}
      <div className="absolute top-2 right-2">
        {isLocked ? (
          /* Free user + premium content — show lock */
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-muted text-muted-foreground">
            <Lock className="w-3 h-3" />
            <span className="text-xs">Premium</span>
          </div>
        ) : isPremium ? (
          /* Premium user + premium content — show star label */
          <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-amber-100 text-amber-600">
            <Star className="w-3 h-3 fill-amber-500 stroke-amber-500" />
            <span className="text-xs font-semibold">Premium</span>
          </div>
        ) : isDownloaded ? (
          <div className="w-6 h-6 rounded-full bg-success/10 flex items-center justify-center">
            <Check className="w-3.5 h-3.5 text-success" />
          </div>
        ) : (
          <button className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors">
            <Download className="w-3.5 h-3.5 text-primary" />
          </button>
        )}
      </div>

      {/* Lock overlay — only for locked (free) users */}
      {isLocked && (
        <div className="absolute inset-0 bg-background/40 backdrop-blur-[1px] rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-foreground/90 text-background text-xs font-medium">
            <Lock className="w-3 h-3" />
            Unlock
          </div>
        </div>
      )}
    </button>
  );
};

export default ContentCard;

