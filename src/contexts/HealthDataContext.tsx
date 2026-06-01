// HealthMind AI — Mock Data Store (will be replaced with Supabase)
import React, { createContext, useContext, useState, useMemo } from 'react';

export interface HealthData {
  healthScore: number;
  mood: 'happy' | 'neutral' | 'sad' | 'angry' | 'anxious' | 'tired';
  moodScore: number;
  stressLevel: number;
  sleepHours: number;
  sleepQuality: number;
  heartRate: number;
  stepsToday: number;
  medicationsTaken: number;
  medicationsTotal: number;
  waterGlasses: number;
  caloriesBurned: number;
  nextMedication: string;
  nextMedicationTime: string;
  aiInsight: string;
  aiInsightDetail: string;
  streak: number;
  weeklyMoods: number[];
  weeklySleep: number[];
  weeklyStress: number[];
}

const defaultData: HealthData = {
  healthScore: 78,
  mood: 'neutral',
  moodScore: 7,
  stressLevel: 4,
  sleepHours: 6.5,
  sleepQuality: 3,
  heartRate: 72,
  stepsToday: 4280,
  medicationsTaken: 2,
  medicationsTotal: 3,
  waterGlasses: 5,
  caloriesBurned: 320,
  nextMedication: 'Metformin 500mg',
  nextMedicationTime: '8:00 PM',
  aiInsight: 'Sleep quality declining',
  aiInsightDetail: 'Your sleep duration has decreased by 30% over the last 5 days. Consider reducing screen time before bed.',
  streak: 12,
  weeklyMoods: [8, 7, 6, 5, 7, 8, 7],
  weeklySleep: [7, 6.5, 6, 5.5, 6, 6.5, 6.5],
  weeklyStress: [3, 4, 5, 6, 5, 4, 4],
};

const HealthContext = createContext<{
  data: HealthData;
  updateData: (partial: Partial<HealthData>) => void;
}>({
  data: defaultData,
  updateData: () => {},
});

export function HealthDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<HealthData>(defaultData);

  const updateData = (partial: Partial<HealthData>) => {
    setData(prev => ({ ...prev, ...partial }));
  };

  const value = useMemo(() => ({ data, updateData }), [data]);

  return (
    <HealthContext.Provider value={value}>
      {children}
    </HealthContext.Provider>
  );
}

export function useHealthData() {
  return useContext(HealthContext);
}
