import React from 'react';
import { ChevronRight, BookOpen, Gamepad2, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { KidProfile } from '@/data/mockData';

interface KidProfileCardProps {
  kid: KidProfile;
  onView?: () => void;
  onEdit?: () => void;
  onStartLearning?: () => void;
  onPlayGames?: () => void;
  onQuizTime?: () => void;
}

const KidProfileCard: React.FC<KidProfileCardProps> = ({
  kid,
  onView,
  onEdit,
  onStartLearning,
  onPlayGames,
  onQuizTime,
}) => {
  return (
    <div className="card-elevated p-4 animate-fade-in">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-xl font-semibold text-primary">
          {kid.avatar}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground">{kid.name}</h3>
            {kid.isPremium ? (
              <span className="premium-badge">Premium</span>
            ) : (
              <span className="free-badge">Free</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">Age {kid.age}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onEdit}
            className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            Edit
          </button>
          <button
            onClick={onView}
            className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
          >
            View
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="flex gap-2">
        <button
          onClick={onStartLearning}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary text-sm font-medium transition-colors"
        >
          <BookOpen className="w-4 h-4" />
          Learn
        </button>
        <button
          onClick={onPlayGames}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary text-sm font-medium transition-colors"
        >
          <Gamepad2 className="w-4 h-4" />
          Play
        </button>
        <button
          onClick={onQuizTime}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary text-sm font-medium transition-colors"
        >
          <Brain className="w-4 h-4" />
          Quiz
        </button>
      </div>
    </div>
  );
};

export default KidProfileCard;

