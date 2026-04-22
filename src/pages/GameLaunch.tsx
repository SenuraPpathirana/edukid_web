import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppHeader from '@/components/widgets/AppHeader';
import PrimaryButton from '@/components/widgets/PrimaryButton';
import { games } from '@/data/mockData';

const GameLaunch: React.FC = () => {
  const navigate = useNavigate();
  const { gameId } = useParams();
  
  const game = games.find((g) => g.id === gameId) || games[0];

  return (
    <div className="app-container min-h-screen safe-area-bottom">
      <AppHeader title={game.title} showBack />
      
      <div className="px-4 py-6 flex flex-col items-center justify-center min-h-[calc(100vh-120px)]">
        <div className="text-center">
          {/* Game Icon */}
          <div className="w-24 h-24 rounded-3xl bg-primary/10 flex items-center justify-center text-5xl mx-auto mb-6 animate-scale-in">
            {game.thumbnail}
          </div>
          
          <h2 className="text-2xl font-bold text-foreground mb-2">{game.title}</h2>
          <p className="text-muted-foreground mb-8">
            Tap the button to play the game!
          </p>

          <div className="space-y-3 w-full max-w-xs mx-auto">
            <PrimaryButton fullWidth>
              Play Game
            </PrimaryButton>
            <PrimaryButton variant="outline" fullWidth onClick={() => navigate('/games')}>
              Back to Games
            </PrimaryButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameLaunch;

