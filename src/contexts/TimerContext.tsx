import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { timersService, type Timer } from '@/services/timers.service';
import { useToast } from '@/hooks/use-toast';

interface TimerContextType {
  activeTimers: Timer[];
  refreshTimers: () => Promise<void>;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export const useTimerContext = () => {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error('useTimerContext must be used within TimerProvider');
  }
  return context;
};

const parseTimerStartTimeMs = (startTime: string): number => {
  if (!startTime) return NaN;
  const hasTimezone = /Z$|[+-]\d{2}:\d{2}$/.test(startTime);
  const normalized = hasTimezone ? startTime : `${startTime}Z`;
  return new Date(normalized).getTime();
};

const playBeepSound = () => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    
    // Play 3 beeps
    const beepTimes = [0, 0.3, 0.6];
    
    beepTimes.forEach((time) => {
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime + time);
      gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + time + 0.01);
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + time + 0.15);
      
      oscillator.start(audioContext.currentTime + time);
      oscillator.stop(audioContext.currentTime + time + 0.15);
    });
    
    console.log('🔊 Beep sound played!');
  } catch (error) {
    console.error('Failed to play beep sound:', error);
  }
};

export const TimerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTimers, setActiveTimers] = useState<Timer[]>([]);
  const { toast } = useToast();
  const completedTimersRef = useRef<Set<string>>(new Set());

  const refreshTimers = useCallback(async () => {
    try {
      const response = await timersService.getActiveTimers();
      setActiveTimers(response.timers || []);
    } catch (error) {
      console.error('Failed to refresh timers:', error);
    }
  }, []);

  // Initial load
  useEffect(() => {
    refreshTimers();
  }, [refreshTimers]);

  // Background timer check - runs every second
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTimers(prevTimers => {
        const now = Date.now();
        const updatedTimers: Timer[] = [];
        
        prevTimers.forEach(timer => {
          if (!timer.end_time) {
            const startTime = parseTimerStartTimeMs(timer.start_time);
            if (!Number.isFinite(startTime)) {
              return;
            }
            
            const elapsed = Math.floor((now - startTime) / 1000);
            const totalSeconds = timer.duration * 60;
            const remaining = Math.max(0, totalSeconds - elapsed);
            
            // Check if timer just completed
            if (remaining === 0 && !completedTimersRef.current.has(timer.timer_id)) {
              console.log('⏰ Timer completed for:', timer.kid_profile?.fname || 'Unknown');
              
              // Mark as completed to prevent multiple beeps
              completedTimersRef.current.add(timer.timer_id);
              
              // Play beep sound
              playBeepSound();
              
              // Show toast notification
              toast({
                title: 'Screen Time Over!',
                description: `${timer.kid_profile?.fname || 'Kid'}'s screen time has ended.`,
                duration: 5000,
              });
              
              // Auto-stop timer
              timersService.stopTimer(timer.timer_id).catch(err => {
                console.error('Failed to auto-stop timer:', err);
              });
              
              // Don't include in updated timers (it's completed)
              return;
            }
            
            // Timer still active
            updatedTimers.push(timer);
          }
        });
        
        return updatedTimers;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [toast]);

  // Cleanup completed timers set periodically
  useEffect(() => {
    const cleanup = setInterval(() => {
      completedTimersRef.current.clear();
    }, 60000); // Clear every minute

    return () => clearInterval(cleanup);
  }, []);

  return (
    <TimerContext.Provider value={{ activeTimers, refreshTimers }}>
      {children}
    </TimerContext.Provider>
  );
};
