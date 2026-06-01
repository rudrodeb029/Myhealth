// HealthMind AI — Mood Data Store (Context + AsyncStorage)
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MoodEntry, MoodLevel, MOOD_CONFIG } from '../types/mood';
import { useNotifications } from './NotificationContext';

const STORAGE_KEY = '@healthmind_mood_entries';
const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// Generate demo entries for the past 7 days
function generateDemoEntries(): MoodEntry[] {
  const moods: MoodLevel[] = ['happy', 'good', 'neutral', 'good', 'amazing', 'sad', 'happy'];
  const journals = [
    'Had a great morning walk. Feeling energized!',
    'Work was productive today. Managed to finish the project.',
    'Nothing special today. Just a normal day.',
    'Met up with friends for coffee. Good conversations.',
    'Got promoted at work! Best day ever!',
    'Missing family. Feeling a bit down today.',
    'Beautiful weather. Went to the park with friends.',
  ];
  const entries: MoodEntry[] = [];
  const now = Date.now();

  moods.forEach((mood, i) => {
    const date = new Date(now - (6 - i) * 86400000);
    entries.push({
      id: genId() + i,
      date: date.toISOString().slice(0, 10),
      mood,
      intensity: MOOD_CONFIG[mood].score,
      emotions: [
        { name: 'Grateful', emoji: '🙏' },
        ...(mood === 'sad' ? [{ name: 'Lonely', emoji: '🥺' }] : []),
        ...(mood === 'amazing' ? [{ name: 'Excited', emoji: '🎉' }, { name: 'Proud', emoji: '💪' }] : []),
      ],
      journal: journals[i],
      activities: [
        { name: 'Exercise', icon: 'fitness', count: Math.floor(Math.random() * 2) + 1 },
        ...(i % 2 === 0 ? [{ name: 'Reading', icon: 'book', count: 1 }] : [{ name: 'Work', icon: 'briefcase', count: 1 }]),
        { name: 'Hydration', icon: 'water', count: Math.floor(Math.random() * 4) + 4 },
      ],
      sleepQuality: Math.max(1, Math.min(5, Math.round(3 + (Math.random() - 0.5) * 3))),
      energyLevel: Math.max(1, Math.min(5, Math.round(3 + (Math.random() - 0.5) * 3))),
      hydration: Math.floor(Math.random() * 6) + 4,
      productivity: Math.floor(Math.random() * 3) + 2,
      steps: Math.floor(Math.random() * 8000) + 2000,
      heartRate: Math.floor(Math.random() * 40) + 60,
      caffeine: Math.floor(Math.random() * 4),
      nutrition: i % 2 === 0 ? 'healthy' : 'balanced',
      socialInteraction: i % 3 === 0 ? 'very_social' : 'moderate',
      sunlight: Math.floor(Math.random() * 60) + 10,
      screenTime: Math.floor(Math.random() * 5) + 2,
      mindfulness: i % 2 === 0 ? 15 : 0,
      createdAt: date.toISOString(),
    });
  });

  return entries;
}

interface MoodContextType {
  entries: MoodEntry[];
  todayEntry: MoodEntry | null;
  addEntry: (entry: Omit<MoodEntry, 'id' | 'createdAt'>) => Promise<void>;
  updateEntry: (id: string, updates: Partial<MoodEntry>) => Promise<void>;
  getWeeklyData: () => { day: string; score: number; mood: MoodLevel | null; color: string }[];
  getAverageScore: () => number;
  getMoodStreak: () => number;
  getTopEmotions: () => { name: string; emoji: string; count: number }[];
  getMoodInsights: () => MoodInsight[];
}

export interface MoodInsight {
  type: 'positive' | 'warning' | 'suggestion';
  title: string;
  message: string;
  icon: string;
}

const MoodContext = createContext<MoodContextType>({} as MoodContextType);

export function MoodProvider({ children }: { children: React.ReactNode }) {
  const [entries, setEntries] = useState<MoodEntry[]>(() => generateDemoEntries());
  const { addNotification } = useNotifications();

  // AI Logic: Detect Trends & Notify
  const runAIAnalysis = useCallback((currentEntries: MoodEntry[]) => {
    if (currentEntries.length < 2) return;
    
    const last = currentEntries[currentEntries.length - 1];
    const prev = currentEntries[currentEntries.length - 2];
    
    // 1. Mood Drop Detection
    if (last.intensity < prev.intensity - 2) {
      addNotification({
        type: 'ai_insight',
        title: 'Mood Trend Alert',
        message: 'I noticed a slight drop in your mood. Taking 5 minutes to meditate or walk might help reset.',
      });
    }

    // 2. High Stress / Burnout Detection
    if (last.emotions.some(e => e.name === 'Burned Out' || e.name === 'Overwhelmed')) {
      addNotification({
        type: 'ai_insight',
        title: 'Wellness Check',
        message: 'You seem overwhelmed today. Consider reducing your "Deep Work" and prioritizing rest.',
      });
    }

    // 3. Hydration Check
    if (last.hydration !== undefined && last.hydration < 4) {
      addNotification({
        type: 'ai_insight',
        title: 'Hydration Goal',
        message: 'Your water intake is lower than usual. A glass of water now could improve your focus!',
      });
    }

    // 4. Positive Reinforcement
    if (last.intensity >= 8 && prev.intensity < 8) {
      addNotification({
        type: 'ai_insight',
        title: 'Great Progress!',
        message: 'Your energy levels are peaking! Keep up the great habits you established today.',
      });
    }

    // 5. Vital Signals Check
    if (last.heartRate && last.heartRate > 100 && (last.mood === 'anxious' || last.mood === 'terrible')) {
      addNotification({
        type: 'ai_insight',
        title: 'Cardiac Stress Warning',
        message: 'High heart rate detected alongside anxiety. Consider a guided meditation or checking with a doctor.',
      });
    }

    if (last.steps && last.steps < 1000) {
      addNotification({
        type: 'ai_insight',
        title: 'Sedentary Alert',
        message: 'Very low activity today. Even a 2-minute walk can significantly improve your mood scores.',
      });
    }

    // 6. Lifestyle Correlations
    if ((last.caffeine || 0) > 3 && (last.mood === 'anxious' || last.mood === 'irritable')) {
      addNotification({
        type: 'ai_insight',
        title: 'Caffeine Sensitivity',
        message: 'High caffeine intake today correlates with your anxiety. Try switching to herbal tea tomorrow.',
      });
    }

    if ((last.sunlight || 0) < 15 && last.energyLevel < 3) {
      addNotification({
        type: 'ai_insight',
        title: 'Sunlight Deficiency',
        message: 'Low sunlight exposure might be impacting your energy. Try to get 15 mins of morning light.',
      });
    }

    if (last.socialInteraction === 'isolated' && (last.mood === 'sad' || last.mood === 'lonely')) {
      addNotification({
        type: 'ai_insight',
        title: 'Social Battery Low',
        message: 'Isolation is impacting your mood. A quick 5-minute call with a friend could help!',
      });
    }

    if ((last.screenTime || 0) > 6) {
      addNotification({
        type: 'ai_insight',
        title: 'Digital Fatigue',
        message: 'High screen time detected. Consider a "Digital Detox" hour before bed for better sleep.',
      });
    }

    // 7. Medication Correlation
    const missedMeds = todayLogs.filter(l => l.status === 'missed');
    if (missedMeds.length > 0 && last.intensity <= 4) {
      addNotification({
        type: 'ai_insight',
        title: 'Medication Correlation',
        message: `Your mood dip might be related to ${missedMeds.length} missed medication dose(s) today. Staying consistent is key!`,
      });
    }

    // 8. Mindfulness Reward
    if ((last.mindfulness || 0) >= 10 && last.intensity >= 7) {
      addNotification({
        type: 'ai_insight',
        title: 'Mindfulness Works!',
        message: 'Your high mood score today correlates with your meditation practice. Great job staying centered!',
      });
    }
  }, [addNotification, todayLogs]);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setEntries(JSON.parse(stored));
      } catch {}
    })();
  }, []);

  // Smart Check-in Reminders
  useEffect(() => {
    const checkToday = () => {
      const today = new Date().toISOString().slice(0, 10);
      const hasToday = entries.some(e => e.date === today);
      
      if (!hasToday && entries.length > 0) {
        addNotification({
          type: 'ai_insight',
          title: 'Evening Check-in',
          message: "You haven't logged your wellness today. Take a moment to reflect on your day!",
        });
      }
    };

    const timer = setTimeout(checkToday, 5000);
    return () => clearTimeout(timer);
  }, [entries, addNotification]);

  const persist = useCallback(async (data: MoodEntry[]) => {
    try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
  }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayEntry = useMemo(() => entries.find(e => e.date === todayStr) ?? null, [entries, todayStr]);

  const addEntry = useCallback(async (entry: Omit<MoodEntry, 'id' | 'createdAt'>) => {
    const newEntry: MoodEntry = { ...entry, id: genId(), createdAt: new Date().toISOString() };
    // Replace existing entry for the same day
    const updated = [...entries.filter(e => e.date !== entry.date), newEntry]
      .sort((a, b) => a.date.localeCompare(b.date));
    setEntries(updated);
    await persist(updated);
    runAIAnalysis(updated);
  }, [entries, persist, runAIAnalysis]);

  const updateEntry = useCallback(async (id: string, updates: Partial<MoodEntry>) => {
    const updated = entries.map(e => e.id === id ? { ...e, ...updates } : e);
    setEntries(updated);
    await persist(updated);
  }, [entries, persist]);

  const getWeeklyData = useCallback(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const result = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const dateStr = d.toISOString().slice(0, 10);
      const entry = entries.find(e => e.date === dateStr);
      result.push({
        day: days[d.getDay()],
        score: entry ? entry.intensity : 0,
        mood: entry?.mood ?? null,
        color: entry ? MOOD_CONFIG[entry.mood].color : '#3A3F5C',
      });
    }
    return result;
  }, [entries]);

  const getAverageScore = useCallback(() => {
    const last7 = entries.slice(-7);
    if (last7.length === 0) return 0;
    return Math.round(last7.reduce((sum, e) => sum + e.intensity, 0) / last7.length * 10) / 10;
  }, [entries]);

  const getMoodStreak = useCallback(() => {
    let streak = 0;
    const now = new Date();
    for (let i = 0; i < 30; i++) {
      const d = new Date(now.getTime() - i * 86400000).toISOString().slice(0, 10);
      if (entries.some(e => e.date === d)) streak++;
      else break;
    }
    return streak;
  }, [entries]);

  const getTopEmotions = useCallback(() => {
    const last7 = entries.slice(-7);
    const counts: Record<string, { emoji: string; count: number }> = {};
    last7.forEach(e => e.emotions.forEach(em => {
      if (!counts[em.name]) counts[em.name] = { emoji: em.emoji, count: 0 };
      counts[em.name].count++;
    }));
    return Object.entries(counts)
      .map(([name, { emoji, count }]) => ({ name, emoji, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [entries]);

  const getMoodInsights = useCallback((): MoodInsight[] => {
    const insights: MoodInsight[] = [];
    const last7 = entries.slice(-7);
    const avg = getAverageScore();
    const streak = getMoodStreak();

    if (avg >= 7) {
      insights.push({
        type: 'positive', title: 'Great week!',
        message: `Your average mood score is ${avg}/10. Keep up the positive habits!`,
        icon: 'sunny',
      });
    } else if (avg < 4 && last7.length >= 3) {
      insights.push({
        type: 'warning', title: 'Low mood detected',
        message: 'Your mood has been consistently low. Consider talking to someone or trying relaxation exercises.',
        icon: 'alert-circle',
      });
    }

    if (streak >= 7) {
      insights.push({
        type: 'positive', title: `${streak}-day tracking streak!`,
        message: 'Consistent tracking helps identify patterns. Great job staying committed!',
        icon: 'flame',
      });
    }

    const sadCount = last7.filter(e => e.mood === 'sad' || e.mood === 'terrible').length;
    if (sadCount >= 3) {
      insights.push({
        type: 'warning', title: 'Recurring sadness',
        message: `You've felt sad ${sadCount} times this week. Physical activity and social connection can help.`,
        icon: 'heart',
      });
    }

    const topEmotions = getTopEmotions();
    const stressedEmotion = topEmotions.find(e => e.name === 'Stressed' || e.name === 'Overwhelmed');
    if (stressedEmotion && stressedEmotion.count >= 3) {
      insights.push({
        type: 'suggestion', title: 'Stress management',
        message: 'Try deep breathing exercises or a 10-minute meditation session. Regular breaks help.',
        icon: 'leaf',
      });
    }

    // Deep Activity Analysis
    const activityStats: Record<string, { totalCount: number; highMoodDays: number }> = {};
    last7.forEach(e => {
      e.activities.forEach(a => {
        if (!a || !a.name) return;
        if (!activityStats[a.name]) activityStats[a.name] = { totalCount: 0, totalDuration: 0, highMoodDays: 0 };
        activityStats[a.name].totalCount += (a.count || 1);
        activityStats[a.name].totalDuration += (a.duration || 0);
        if (e.intensity >= 7) activityStats[a.name].highMoodDays++;
      });
    });

    const exerciseStat = activityStats['Exercise'];
    if (exerciseStat && exerciseStat.totalCount >= 3) {
      insights.push({
        type: 'positive',
        title: 'Exercise Correlation',
        message: `You've logged ${exerciseStat.totalCount} exercise sessions. Days with exercise show a strong positive trend!`,
        icon: 'fitness',
      });
    }

    const socializingStat = activityStats['Socializing'];
    if (socializingStat && socializingStat.totalCount >= 2) {
      insights.push({
        type: 'positive',
        title: 'Social Battery',
        message: 'Socializing seems to positively impact your energy levels. Consider scheduling more meetups!',
        icon: 'people',
      });
    }

    const sleepStat = activityStats['Sleep'];
    if (sleepStat && sleepStat.totalCount >= 5) {
      insights.push({
        type: 'suggestion',
        title: 'Rest Pattern',
        message: 'You are consistently tracking sleep. Correlation shows quality rest leads to better morning scores.',
        icon: 'moon',
      });
    }

    const reflectionCount = last7.reduce((acc, e) => acc + e.emotions.filter(emo => emo.note && emo.note.length > 5).length, 0);
    if (reflectionCount >= 3) {
      insights.push({
        type: 'positive',
        title: 'Deep Reflection',
        message: 'You are providing detailed analysis of your emotions. This self-awareness is key to wellness!',
        icon: 'journal',
      });
    }

    if (insights.length === 0) {
      insights.push({
        type: 'suggestion', title: 'Keep tracking',
        message: 'Log your mood daily for personalized insights and pattern detection.',
        icon: 'analytics',
      });
    }

    return insights;
  }, [entries, getAverageScore, getMoodStreak, getTopEmotions]);

  const value = useMemo(() => ({
    entries, todayEntry, addEntry, updateEntry,
    getWeeklyData, getAverageScore, getMoodStreak, getTopEmotions, getMoodInsights,
  }), [entries, todayEntry, addEntry, updateEntry, getWeeklyData, getAverageScore, getMoodStreak, getTopEmotions, getMoodInsights]);

  return <MoodContext.Provider value={value}>{children}</MoodContext.Provider>;
}

export const useMood = () => useContext(MoodContext);
