import React from 'react';
import { Lock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Game } from '@/data/mockData';

interface GameCardProps {
  game: Game;
  isLocked?: boolean;
  onClick?: () => void;
}

const difficultyColors = {
  easy: 'bg-success/10 text-success',
  medium: 'bg-premium/10 text-amber-700',
  hard: 'bg-destructive/10 text-destructive',
};

const GameCard: React.FC<GameCardProps> = ({
  game,
  isLocked = false,
  onClick,
}) => {
  return (
    <button
      onClick={onClick}
      className="relative flex flex-col items-center p-4 rounded-2xl bg-card border border-border hover:shadow-elevated transition-all text-center group"
    >
      <div className="w-14 h-14 rounded-xl bg-primary/5 flex items-center justify-center text-3xl mb-3 group-hover:scale-105 transition-transform">
        {game.thumbnail}
      </div>
      <p className="text-sm font-medium text-foreground mb-2">{game.title}</p>
      <span className={cn(
        'text-xs font-medium px-2 py-0.5 rounded-full capitalize',
        difficultyColors[game.difficulty]
      )}>
        {game.difficulty}
      </span>

      {/* Premium indicator */}
      {isLocked && (
        <>
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full bg-muted text-muted-foreground">
            <Lock className="w-3 h-3" />
            <span className="text-xs">Premium</span>
          </div>
          <div className="absolute inset-0 bg-background/40 backdrop-blur-[1px] rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-foreground/90 text-background text-xs font-medium">
              <Lock className="w-3 h-3" />
              Unlock
            </div>
          </div>
        </>
      )}
    </button>
  );
};

export default GameCard;

