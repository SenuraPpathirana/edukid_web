import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, Play, Pause, Edit2, Loader2, ArrowLeft, Timer, UserPlus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { kidsService, type KidProfile } from '@/services/kids.service';
import { timersService, type Timer } from '@/services/timers.service';
import { useToast } from '@/hooks/use-toast';
import { useTimerContext } from '@/contexts/TimerContext';

interface KidTimerState {
  kid: KidProfile;
  activeTimer: Timer | null;
  dailyLimit: number;
  remainingTime: number;
}

const parseTimerStartTimeMs = (startTime: string): number => {
  if (!startTime) return NaN;

  const hasTimezone = /Z$|[+-]\d{2}:\d{2}$/.test(startTime);
  const normalized = hasTimezone ? startTime : `${startTime}Z`;
  return new Date(normalized).getTime();
};

const ScreenTime: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { toast } = useToast();
  const { activeTimers, refreshTimers } = useTimerContext();
  const [kids, setKids] = useState<KidProfile[]>([]);
  const [kidTimers, setKidTimers] = useState<Map<string, KidTimerState>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [editingKid, setEditingKid] = useState<string | null>(null);
  const [editingLimit, setEditingLimit] = useState<string>('');

  useEffect(() => {
    fetchData();
  }, []);

  // Update local state when global timers change
  useEffect(() => {
    setKidTimers(prevTimers => {
      const newTimers = new Map(prevTimers);
      
      // Update active timers from global context
      newTimers.forEach((state, kidId) => {
        const globalTimer = activeTimers.find(t => t.kid_id === kidId);
        if (globalTimer) {
          state.activeTimer = globalTimer;
          
          // Calculate remaining time
          const now = Date.now();
          const startTime = parseTimerStartTimeMs(globalTimer.start_time);
          if (Number.isFinite(startTime)) {
            const elapsed = Math.floor((now - startTime) / 1000);
            const totalSeconds = globalTimer.duration * 60;
            state.remainingTime = Math.max(0, totalSeconds - elapsed);
          }
        } else if (state.activeTimer) {
          // Timer was stopped
          state.activeTimer = null;
          state.remainingTime = 0;
        }
      });
      
      return new Map(newTimers);
    });
  }, [activeTimers]);

  const handleStopTimer = useCallback(async (timerId: string, kidId: string) => {
    // Prevent stopping if timer_id is pending (optimistic)
    if (timerId === 'pending') {
      console.log('⚠️ Cannot stop timer - still creating on server');
      return;
    }

    try {
      console.log('🛑 Stopping timer:', timerId);
      
      await timersService.stopTimer(timerId);

      toast({
        title: 'Timer Stopped',
        description: 'Timer stopped successfully',
      });

      // Refresh global timers
      await refreshTimers();
    } catch (error: any) {
      toast({
        title: 'Failed to Stop Timer',
        description: error.message,
        variant: 'destructive',
      });
    }
  }, [toast, refreshTimers]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const kidsResponse = await kidsService.getKids();

      const kidsData = kidsResponse.kids || [];
      setKids(kidsData);

      // Create timer state for each kid
      const timersMap = new Map<string, KidTimerState>();
      kidsData.forEach(kid => {
        const activeTimer = activeTimers.find(t => t.kid_id === kid.kid_id) || null;
        
        let remainingTime = 0;
        if (activeTimer && !activeTimer.end_time) {
          const now = Date.now();
          const startTime = parseTimerStartTimeMs(activeTimer.start_time);
          if (Number.isFinite(startTime)) {
            const elapsedSeconds = Math.floor((now - startTime) / 1000);
            const totalSeconds = activeTimer.duration * 60;
            remainingTime = Math.max(0, totalSeconds - elapsedSeconds);
          }
        }

        timersMap.set(kid.kid_id, {
          kid,
          activeTimer,
          dailyLimit: activeTimer?.duration || 60,
          remainingTime,
        });
      });

      setKidTimers(timersMap);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartTimer = async (kidId: string) => {
    const state = kidTimers.get(kidId);
    if (!state) return;

    // Immediately update UI with optimistic timer
    const newTimers = new Map(kidTimers);
    const timerState = newTimers.get(kidId)!;
    const optimisticTimer: Timer = {
      timer_id: 'pending',
      kid_id: kidId,
      user_id: '',
      duration: state.dailyLimit,
      start_time: new Date().toISOString(),
      total_time: null,
      end_time: null,
      kid_profile: {
        kid_id: kidId,
        fname: state.kid.fname,
        lname: state.kid.lname,
      },
    };
    timerState.activeTimer = optimisticTimer;
    timerState.remainingTime = state.dailyLimit * 60;
    setKidTimers(newTimers);

    try {
      const response = await timersService.startTimer({
        kid_id: kidId,
        duration: state.dailyLimit,
      });

      console.log('✅ Timer started successfully:', response.timer);

      toast({
        title: 'Timer Started',
        description: `Timer started for ${state.kid.fname}`,
      });

      // Refresh global timers
      await refreshTimers();
    } catch (error: any) {
      // Rollback on error
      setKidTimers(prevTimers => {
        const rollbackTimers = new Map(prevTimers);
        const rollbackState = rollbackTimers.get(kidId);
        if (rollbackState) {
          rollbackState.activeTimer = null;
          rollbackState.remainingTime = 0;
        }
        return rollbackTimers;
      });

      toast({
        title: 'Failed to Start Timer',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleEditLimit = (kidId: string) => {
    const state = kidTimers.get(kidId);
    if (state) {
      setEditingKid(kidId);
      setEditingLimit(state.dailyLimit.toString());
    }
  };

  const handleSaveLimit = (kidId: string) => {
    const limit = parseInt(editingLimit);
    if (isNaN(limit) || limit <= 0) {
      toast({
        title: 'Invalid Limit',
        description: 'Please enter a valid number of minutes',
        variant: 'destructive',
      });
      return;
    }

    const newTimers = new Map(kidTimers);
    const state = newTimers.get(kidId);
    if (state) {
      state.dailyLimit = limit;
      setKidTimers(newTimers);
      toast({
        title: 'Limit Updated',
        description: `Daily limit set to ${limit} minutes`,
      });
    }

    setEditingKid(null);
    setEditingLimit('');
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Check if any timer is active
  const hasActiveTimer = Array.from(kidTimers.values()).some(
    state => state.activeTimer && !state.activeTimer.end_time
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{t('screenTime.screenTime')}</h1>
              <p className="text-sm text-slate-500">Manage daily screen time limits</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-8 py-8">
        {/* Info Card */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white mb-8 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
              <Clock className="w-7 h-7 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold mb-2">
                {t('screenTime.manageScreenTime')}
              </h3>
              <p className="text-sm opacity-90">
                {t('screenTime.setLimitsDesc')}
              </p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
          </div>
        )}

        {/* Empty State */}
        {!isLoading && kids.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-6">
              <Timer className="w-12 h-12 text-indigo-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-3">No Kid Profiles Yet</h3>
            <p className="text-slate-600 mb-8 max-w-md mx-auto">Add kid profiles to start managing their screen time</p>
            <button
              onClick={() => navigate('/add-kid')}
              className="px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 mx-auto"
            >
              <UserPlus className="w-6 h-6" />
              Add Kid Profile
            </button>
          </div>
        )}

        {/* Kid Timer Cards */}
        {!isLoading && kids.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from(kidTimers.values()).map((state) => {
              const isThisTimerActive = state.activeTimer && !state.activeTimer.end_time;
              const isOtherTimerActive = hasActiveTimer && !isThisTimerActive;
              const isDisabled = isOtherTimerActive;

              return (
                <div
                  key={state.kid.kid_id}
                  className={`bg-white rounded-2xl p-6 shadow-lg border border-slate-100 transition-all ${
                    isDisabled ? 'opacity-50' : 'hover:shadow-xl'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl font-bold shadow-md">
                      {state.kid.fname.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-slate-800 text-lg">
                        {state.kid.fname} {state.kid.lname}
                      </p>
                      {editingKid === state.kid.kid_id ? (
                        <div className="flex items-center gap-2 mt-2">
                          <Input
                            type="number"
                            value={editingLimit}
                            onChange={(e) => setEditingLimit(e.target.value)}
                            className="h-9 w-20 rounded-lg"
                            min="1"
                          />
                          <span className="text-sm text-slate-600">minutes</span>
                          <button
                            onClick={() => handleSaveLimit(state.kid.kid_id)}
                            className="text-xs text-indigo-600 font-semibold hover:text-indigo-700"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingKid(null)}
                            className="text-xs text-slate-500 hover:text-slate-700"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500 mt-1">
                          {t('screenTime.dailyLimit')}: {state.dailyLimit} {t('screenTime.minutes')}
                        </p>
                      )}
                    </div>
                    {!state.activeTimer && !isDisabled && (
                      <button
                        onClick={() => handleEditLimit(state.kid.kid_id)}
                        className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        <Edit2 className="w-5 h-5 text-slate-600" />
                      </button>
                    )}
                  </div>
                  
                  {/* Timer Display */}
                  {state.activeTimer && (
                    <div className="mb-6 p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200">
                      <div className="text-center">
                        <div className="text-4xl font-bold text-indigo-600 mb-2">
                          {formatTime(state.remainingTime)}
                        </div>
                        <p className="text-sm text-slate-600 font-medium">
                          {t('screenTime.remaining') || 'Remaining'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Control Button */}
                  <div className="pt-4 border-t border-slate-100">
                    {isDisabled && (
                      <p className="text-xs text-center text-slate-500 mb-3">
                        Another timer is active. Stop it first to start this one.
                      </p>
                    )}
                    <button
                      onClick={() =>
                        state.activeTimer
                          ? handleStopTimer(state.activeTimer.timer_id, state.kid.kid_id)
                          : handleStartTimer(state.kid.kid_id)
                      }
                      disabled={isDisabled}
                      className={`w-full px-6 py-3 rounded-xl font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${
                        state.activeTimer
                          ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700'
                      }`}
                    >
                      {state.activeTimer ? (
                        <>
                          <Pause className="w-5 h-5" />
                          {t('screenTime.stopTimer') || 'Stop Timer'}
                        </>
                      ) : (
                        <>
                          <Play className="w-5 h-5" />
                          {t('screenTime.startTimer')}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default ScreenTime;

