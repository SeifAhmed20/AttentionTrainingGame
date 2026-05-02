import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authAPI,
  scoresAPI,
  getToken,
  setToken,
  removeToken,
  type FocusData,
  type DashboardData,
  type RecentSession,
} from '../services/api';

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface GameSession {
  id: string;
  game: string;
  score: number;
  date: string;
}

interface AuthContextType {
  user: User | null;
  sessions: GameSession[];
  dashboard: DashboardData | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  addSession: (session: Omit<GameSession, 'id'>) => Promise<{ focusData?: FocusData } | void>;
  refreshDashboard: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const restoreSession = async () => {
      const token = getToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { user: me } = await authAPI.getMe();
        setUser(me);
        await loadDashboard();
      } catch {
        removeToken();
      } finally {
        setLoading(false);
      }
    };
    restoreSession();
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await scoresAPI.getDashboard();
      setDashboard(data);
      const mapped: GameSession[] = data.recentSessions.map((s: RecentSession) => ({
        id: String(s.id),
        game: s.game,
        score: s.score,
        date: s.date,
      }));
      setSessions(mapped);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    }
  }, []);

  const refreshDashboard = useCallback(() => loadDashboard(), [loadDashboard]);

  const login = async (email: string, password: string) => {
    try {
      const res = await authAPI.login(email, password);
      setToken(res.token);
      setUser(res.user);
      await loadDashboard();
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed.' };
    }
  };

  const register = async (username: string, email: string, password: string) => {
    try {
      const res = await authAPI.register(username, email, password);
      setToken(res.token);
      setUser(res.user);
      setDashboard(null);
      setSessions([]);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed.' };
    }
  };

  const logout = () => {
    removeToken();
    setUser(null);
    setSessions([]);
    setDashboard(null);
  };

  const addSession = async (session: Omit<GameSession, 'id'>) => {
    const optimistic: GameSession = { ...session, id: `local_${Date.now()}` };
    setSessions((prev) => [optimistic, ...prev]);
    try {
      const result = await scoresAPI.save(session.game, session.score);
      await loadDashboard();
      return { focusData: result.focusData };
    } catch (err) {
      console.error('Failed to save session:', err);
      return {};
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, sessions, dashboard, loading, login, register, logout, addSession, refreshDashboard }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
