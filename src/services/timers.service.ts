import { api } from '@/lib/api';

export interface Timer {
  timer_id: string;
  kid_id: string;
  user_id: string;
  duration: number;
  start_time: string;
  total_time: number | null;
  end_time?: string | null;
  kid_profile?: {
    kid_id: string;
    fname: string;
    lname: string;
  };
}

export interface TimersResponse {
  timers: Timer[];
}

export interface TimerResponse {
  message: string;
  timer: Timer;
}

export interface StartTimerData {
  kid_id: string;
  duration: number;
}

export const timersService = {
  // Get all timers for the authenticated user
  getTimers: () =>
    api.get<TimersResponse>('/timers'),

  // Get active timers
  getActiveTimers: () =>
    api.get<TimersResponse>('/timers/active'),

  // Start a new timer
  startTimer: (data: StartTimerData) =>
    api.post<TimerResponse>('/timers', data),

  // Stop a timer
  stopTimer: (timer_id: string) =>
    api.put<TimerResponse>(`/timers/${timer_id}/stop`, {}),

  // Delete a timer
  deleteTimer: (timer_id: string) =>
    api.delete<{ message: string }>(`/timers/${timer_id}`),
};
