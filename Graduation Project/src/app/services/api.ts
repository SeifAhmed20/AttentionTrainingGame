const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getToken = (): string | null => localStorage.getItem('atg_token');
export const setToken = (token: string) => localStorage.setItem('atg_token', token);
export const removeToken = () => localStorage.removeItem('atg_token');

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };
  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong.');
  return data as T;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: { id: number; username: string; email: string };
}

export interface FocusData {
  focusScore: number;
  level: string;
  levelEmoji: string;
  color: string;
  feedback: string;
  metrics: {
    accuracyRate: number;
    speedScore: number;
    improvementScore: number;
  };
}

export interface GameStat {
  game_id: number;
  game: string;
  engine: 'react' | 'phaser';
  total_score: number;
  best_score: number;
  sessions: number;
}

export interface RecentSession {
  id: number;
  game: string;
  engine: 'react' | 'phaser';
  score: number;
  duration_seconds: number | null;
  date: string;
  played_at: string;
}

export interface DashboardData {
  gameStats: GameStat[];
  recentSessions: RecentSession[];
  overall: {
    total_sessions: number;
    grand_total_score: number;
    best_single_score: number;
    overallFocusScore: number | null;
  };
}

export const authAPI = {
  register: (username: string, email: string, password: string) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: () => request<{ user: AuthResponse['user'] }>('/auth/me'),
};

export const scoresAPI = {
  save: (game: string, score: number, duration_seconds?: number) =>
    request<{ message: string; focusData: FocusData }>('/scores/save', {
      method: 'POST',
      body: JSON.stringify({ game, score, duration_seconds }),
    }),

  getDashboard: () => request<DashboardData>('/scores/dashboard'),

  getGameHistory: (gameId: number | string) =>
    request<{ sessions: RecentSession[] }>(`/scores/history/${gameId}`),
};
