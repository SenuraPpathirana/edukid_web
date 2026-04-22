import { api } from '@/lib/api';

export interface Progress {
  progress_id: string;
  kid_id: string;
  total_quizzes: number;
  total_games: number;
  score: number;
  total_time?: string | null;
  last_updated: string;
  report_id?: string;
  kid_profile?: {
    kid_id: string;
    fname: string;
    lname: string;
    age: number;
    grade: string;
  };
}

export interface LeaderboardEntry extends Progress {
  kid_profile: {
    kid_id: string;
    fname: string;
    lname: string;
    age: number;
    grade: string;
  };
}

export interface ProgressStatsUpdate {
  increment_quizzes?: number;
  increment_games?: number;
  add_score?: number;
}

export interface QuizSession {
  kid_id: string;
  quiz_id: string;
  start_time: string;
  end_time: string;
  completion_status?: string;
}

export const progressService = {
  // Get progress for all kids of logged-in user
  getUserKidsProgress: async () => {
    return api.get<{ progress: Progress[]; quiz_sessions?: QuizSession[] }>('/progress');
  },

  // Get progress for specific kid
  getKidProgress: async (kidId: string) => {
    return api.get<Progress>(`/progress/${kidId}`);
  },

  // Create or update progress
  upsertProgress: async (progressData: Partial<Progress>) => {
    return api.post<{ message: string; progress: Progress }>('/progress', progressData);
  },

  // Update progress stats (increment)
  updateProgressStats: async (kidId: string, updates: ProgressStatsUpdate) => {
    return api.patch<{ message: string; progress: Progress }>(
      `/progress/${kidId}/stats`,
      updates
    );
  },

  // Get leaderboard
  getLeaderboard: async (limit: number = 10) => {
    return api.get<{ leaderboard: LeaderboardEntry[] }>(
      `/progress/leaderboard?limit=${limit}`
    );
  },
};
