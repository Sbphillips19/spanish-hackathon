'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface ScreenTimeSession {
  startTime: Date;
  endTime: Date;
  durationSeconds: number;
  articleId?: string;
  category?: string;
  activity: 'reading' | 'listening' | 'browsing' | 'vocabulary' | 'other';
}

export interface ScreenTimeStats {
  todaySeconds: number;
  weekSeconds: number;
  monthSeconds: number;
  averageSessionSeconds: number;
  totalSessions: number;
  longestSessionSeconds: number;
  streakDays: number;
  lastActiveDate: Date | null;
}

const STORAGE_KEY = 'screen_time_sessions';
const INACTIVITY_THRESHOLD = 60000; // 1 minute of inactivity ends session
const HEARTBEAT_INTERVAL = 5000; // Update every 5 seconds

/**
 * Hook to track screen time and user engagement
 */
export function useScreenTimeTracker(
  articleId?: string,
  category?: string,
  activity: ScreenTimeSession['activity'] = 'reading'
) {
  const [currentSessionSeconds, setCurrentSessionSeconds] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [stats, setStats] = useState<ScreenTimeStats | null>(null);

  const sessionStartRef = useRef<Date>(new Date());
  const lastActivityRef = useRef<Date>(new Date());
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const inactivityCheckRef = useRef<NodeJS.Timeout | null>(null);

  // Load sessions from storage
  const loadSessions = useCallback((): ScreenTimeSession[] => {
    if (typeof window === 'undefined') return [];

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const sessions = JSON.parse(stored);
        return sessions.map((s: any) => ({
          ...s,
          startTime: new Date(s.startTime),
          endTime: new Date(s.endTime),
        }));
      }
    } catch (error) {
      console.error('Error loading screen time sessions:', error);
    }

    return [];
  }, []);

  // Save sessions to storage
  const saveSessions = useCallback((sessions: ScreenTimeSession[]) => {
    if (typeof window === 'undefined') return;

    try {
      // Keep last 1000 sessions
      const toSave = sessions.slice(-1000);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (error) {
      console.error('Error saving screen time sessions:', error);
    }
  }, []);

  // Calculate statistics
  const calculateStats = useCallback((): ScreenTimeStats => {
    const sessions = loadSessions();
    const now = Date.now();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;

    const todaySessions = sessions.filter(s => s.endTime >= today);
    const weekSessions = sessions.filter(s => s.endTime.getTime() > weekAgo);
    const monthSessions = sessions.filter(s => s.endTime.getTime() > monthAgo);

    const todaySeconds = todaySessions.reduce((sum, s) => sum + s.durationSeconds, 0);
    const weekSeconds = weekSessions.reduce((sum, s) => sum + s.durationSeconds, 0);
    const monthSeconds = monthSessions.reduce((sum, s) => sum + s.durationSeconds, 0);

    const avgSession =
      sessions.length > 0
        ? sessions.reduce((sum, s) => sum + s.durationSeconds, 0) / sessions.length
        : 0;

    const longestSession = sessions.reduce(
      (max, s) => Math.max(max, s.durationSeconds),
      0
    );

    // Calculate streak
    const streak = calculateStreak(sessions);

    const lastSession = sessions.length > 0 ? sessions[sessions.length - 1].endTime : null;

    return {
      todaySeconds,
      weekSeconds,
      monthSeconds,
      averageSessionSeconds: Math.round(avgSession),
      totalSessions: sessions.length,
      longestSessionSeconds: longestSession,
      streakDays: streak,
      lastActiveDate: lastSession,
    };
  }, [loadSessions]);

  // Calculate learning streak
  const calculateStreak = (sessions: ScreenTimeSession[]): number => {
    if (sessions.length === 0) return 0;

    const uniqueDays = new Set<string>();
    sessions.forEach(session => {
      const dateStr = session.endTime.toISOString().split('T')[0];
      uniqueDays.add(dateStr);
    });

    const sortedDays = Array.from(uniqueDays).sort().reverse();

    let streak = 0;
    const today = new Date().toISOString().split('T')[0];

    for (let i = 0; i < sortedDays.length; i++) {
      const expectedDate = new Date();
      expectedDate.setDate(expectedDate.getDate() - i);
      const expectedDateStr = expectedDate.toISOString().split('T')[0];

      if (sortedDays[i] === expectedDateStr) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  // End current session
  const endSession = useCallback(() => {
    const now = new Date();
    const durationSeconds = Math.floor(
      (now.getTime() - sessionStartRef.current.getTime()) / 1000
    );

    if (durationSeconds > 0) {
      const session: ScreenTimeSession = {
        startTime: sessionStartRef.current,
        endTime: now,
        durationSeconds,
        articleId,
        category,
        activity,
      };

      const sessions = loadSessions();
      sessions.push(session);
      saveSessions(sessions);

      setStats(calculateStats());
    }
  }, [articleId, category, activity, loadSessions, saveSessions, calculateStats]);

  // Track user activity
  const trackActivity = useCallback(() => {
    lastActivityRef.current = new Date();
    if (!isActive) {
      // User became active again - start new session
      sessionStartRef.current = new Date();
      setIsActive(true);
      setCurrentSessionSeconds(0);
    }
  }, [isActive]);

  // Check for inactivity
  const checkInactivity = useCallback(() => {
    const timeSinceActivity = Date.now() - lastActivityRef.current.getTime();

    if (timeSinceActivity > INACTIVITY_THRESHOLD && isActive) {
      // User is inactive - end session
      endSession();
      setIsActive(false);
    }
  }, [isActive, endSession]);

  // Update current session time
  const updateSessionTime = useCallback(() => {
    if (isActive) {
      const elapsed = Math.floor((Date.now() - sessionStartRef.current.getTime()) / 1000);
      setCurrentSessionSeconds(elapsed);
    }
  }, [isActive]);

  // Initialize
  useEffect(() => {
    setStats(calculateStats());
  }, [calculateStats]);

  // Setup event listeners for activity tracking
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      window.addEventListener(event, trackActivity);
    });

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, trackActivity);
      });
    };
  }, [trackActivity]);

  // Setup heartbeat to update session time
  useEffect(() => {
    heartbeatIntervalRef.current = setInterval(updateSessionTime, HEARTBEAT_INTERVAL);

    return () => {
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current);
      }
    };
  }, [updateSessionTime]);

  // Setup inactivity checker
  useEffect(() => {
    inactivityCheckRef.current = setInterval(checkInactivity, 10000); // Check every 10s

    return () => {
      if (inactivityCheckRef.current) {
        clearInterval(inactivityCheckRef.current);
      }
    };
  }, [checkInactivity]);

  // End session on unmount or when articleId changes
  useEffect(() => {
    return () => {
      endSession();
    };
  }, [endSession, articleId]);

  // Handle page visibility changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Page hidden - end session
        endSession();
        setIsActive(false);
      } else {
        // Page visible - start new session
        sessionStartRef.current = new Date();
        lastActivityRef.current = new Date();
        setIsActive(true);
        setCurrentSessionSeconds(0);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [endSession]);

  return {
    currentSessionSeconds,
    isActive,
    stats,
    endSession,
    calculateStats,
  };
}

/**
 * Format seconds to human readable time
 */
export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
}

/**
 * Get sessions for a specific date range
 */
export function getSessionsInRange(startDate: Date, endDate: Date): ScreenTimeSession[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const sessions = JSON.parse(stored).map((s: any) => ({
        ...s,
        startTime: new Date(s.startTime),
        endTime: new Date(s.endTime),
      }));

      return sessions.filter(
        (s: ScreenTimeSession) => s.endTime >= startDate && s.endTime <= endDate
      );
    }
  } catch (error) {
    console.error('Error loading sessions:', error);
  }

  return [];
}

/**
 * Clear all screen time data
 */
export function clearScreenTimeData(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORAGE_KEY);
  }
}
