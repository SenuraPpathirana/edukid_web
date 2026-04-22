import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface Game {
  game_id: string;
  title: string;
  description: string;
  subject: string;
  grade: string;
  file_url: string;
  access_type: string;
  max_score: number;
  uploaded_date: string;
}

const GameViewer: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const game = location.state?.game as Game | undefined;
  const kidId =
    (location.state?.kid_id as string | undefined) ||
    sessionStorage.getItem('activeKidId') ||
    undefined;

  if (!game) {
    return (
      <div className="w-full h-[100dvh] flex flex-col items-center justify-center gap-4 p-4 text-center">
        <p className="text-muted-foreground">Game not found.</p>
        <button
          onClick={() => navigate('/games')}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
        >
          Back to Games
        </button>
      </div>
    );
  }

  const fileUrl = game.file_url;
  const extension = fileUrl.split('.').pop()?.toLowerCase() || '';
  const isEmbeddableGame = ['html', 'htm'].includes(extension);
  const [inlineHtml, setInlineHtml] = useState<string>('');
  const [isLoadingHtml, setIsLoadingHtml] = useState(false);
  const hasSubmittedResultRef = useRef(false);
  const hasStartedSessionRef = useRef(false);

  const submitGameResult = useCallback(async (score: number, attempts: number) => {
    if (!kidId || hasSubmittedResultRef.current) return;

    try {
      await api.post(`/games/${game.game_id}/play`, {
        kid_id: kidId,
        score: Number(score) || 0,
        attempts: Number(attempts) > 0 ? Number(attempts) : 1,
      });
      hasSubmittedResultRef.current = true;
    } catch (error) {
      console.error('Failed to submit game result:', error);
    }
  }, [game.game_id, kidId]);

  const submitGameResultKeepalive = useCallback((score: number, attempts: number) => {
    if (!kidId || hasSubmittedResultRef.current) return;

    const token = localStorage.getItem('accessToken');
    fetch(`${API_URL}/games/${game.game_id}/play`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        kid_id: kidId,
        score: Number(score) || 0,
        attempts: Number(attempts) > 0 ? Number(attempts) : 1,
      }),
    }).catch((error) => {
      console.error('Failed to submit keepalive game result:', error);
    });
  }, [game.game_id, kidId]);

  useEffect(() => {
    const startSession = async () => {
      if (!kidId) return;

      try {
        await api.post(`/games/${game.game_id}/start`, { kid_id: kidId });
        hasStartedSessionRef.current = true;
      } catch (error) {
        console.error('Failed to start game session:', error);
      }
    };

    startSession();
  }, [game.game_id, kidId]);

  useEffect(() => {
    let isMounted = true;
    const bridgeScript = `<script>(function(){
      try {
        var existing = window.ReactNativeWebView || {};
        var originalPostMessage = typeof existing.postMessage === 'function' ? existing.postMessage.bind(existing) : null;
        window.ReactNativeWebView = {
          postMessage: function(message){
            try { window.parent && window.parent.postMessage(message, '*'); } catch (e) {}
            if (originalPostMessage) {
              try { originalPostMessage(message); } catch (e) {}
            }
          }
        };
      } catch (e) {}
    })();</script>`;

    const loadHtml = async () => {
      if (!isEmbeddableGame) return;
      setIsLoadingHtml(true);
      try {
        const response = await fetch(fileUrl);
        const htmlText = await response.text();
        const htmlWithBridge = htmlText.includes('</body>')
          ? htmlText.replace('</body>', `${bridgeScript}</body>`)
          : `${htmlText}${bridgeScript}`;
        if (isMounted) {
          setInlineHtml(htmlWithBridge || '');
        }
      } catch {
        if (isMounted) {
          setInlineHtml('');
        }
      } finally {
        if (isMounted) {
          setIsLoadingHtml(false);
        }
      }
    };

    loadHtml();
    return () => {
      isMounted = false;
    };
  }, [fileUrl, isEmbeddableGame]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!event.data) return;

      try {
        const payload = typeof event.data === 'string'
          ? JSON.parse(event.data)
          : event.data;

        if (payload?.type === 'game_result') {
          submitGameResult(payload.score || 0, payload.attempts || 1);
        }
      } catch {
        return;
      }
    };

    window.addEventListener('message', onMessage);

    const onPageHide = () => {
      if (!hasSubmittedResultRef.current && hasStartedSessionRef.current && kidId) {
        submitGameResultKeepalive(0, 1);
      }
    };

    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('beforeunload', onPageHide);

    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('beforeunload', onPageHide);
      if (!hasSubmittedResultRef.current && hasStartedSessionRef.current && kidId) {
        submitGameResult(0, 1);
      }
    };
  }, [kidId, submitGameResult, submitGameResultKeepalive]);

  return (
    <div className="app-container h-[100dvh] overflow-hidden flex flex-col">
      {isEmbeddableGame ? (
        isLoadingHtml ? (
          <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
            Loading game...
          </div>
        ) : inlineHtml ? (
          <iframe
            srcDoc={inlineHtml}
            title={game.title}
            className="w-full flex-1 block border-0"
            allow="fullscreen"
          />
        ) : (
          <iframe
            src={fileUrl}
            title={game.title}
            className="w-full flex-1 block border-0"
            allow="fullscreen"
          />
        )
      ) : (
        <div className="h-full flex flex-col items-center justify-center gap-4 p-4 text-center">
          <p className="text-sm text-muted-foreground">
            In-app preview is supported for HTML game files only.
          </p>
        </div>
      )}
    </div>
  );
};

export default GameViewer;
