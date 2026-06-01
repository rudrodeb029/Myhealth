// HealthMind AI — Medication Data Store (Context + AsyncStorage)
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Medication, MedicationLog, MedTime, SideEffect, MED_COLORS,
} from '../types/medication';

const STORAGE_KEY_MEDS = '@healthmind_medications';
const STORAGE_KEY_LOGS = '@healthmind_med_logs';

// Generate unique IDs
const genId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// Demo data for initial experience
const DEMO_MEDS: Medication[] = [
  {
    id: 'demo1',
    name: 'Metformin',
    dosage: '500',
    unit: 'mg',
    frequency: 'twice_daily',
    times: [
      { hour: 8, minute: 0, label: 'Morning' },
      { hour: 20, minute: 0, label: 'Evening' },
    ],
    beforeMeal: true,
    startDate: new Date(Date.now() - 30 * 86400000).toISOString(),
    notes: 'Take with food',
    color: '#6C63FF',
    isActive: true,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 'demo2',
    name: 'Vitamin D3',
    dosage: '2000',
    unit: 'mg',
    frequency: 'daily',
    times: [{ hour: 12, minute: 0, label: 'Afternoon' }],
    beforeMeal: false,
    startDate: new Date(Date.now() - 60 * 86400000).toISOString(),
    notes: '',
    color: '#FFD93D',
    isActive: true,
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
  },
  {
    id: 'demo3',
    name: 'Omeprazole',
    dosage: '20',
    unit: 'mg',
    frequency: 'daily',
    times: [{ hour: 20, minute: 0, label: 'Evening' }],
    beforeMeal: true,
    startDate: new Date(Date.now() - 14 * 86400000).toISOString(),
    notes: 'Take 30 min before dinner',
    color: '#00D4AA',
    isActive: true,
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
  },
];

function generateTodayLogs(meds: Medication[]): MedicationLog[] {
  const today = new Date();
  const logs: MedicationLog[] = [];
  const currentHour = today.getHours();

  meds.forEach(med => {
    if (!med.isActive) return;
    med.times.forEach((t, i) => {
      const scheduled = new Date(today);
      scheduled.setHours(t.hour, t.minute, 0, 0);
      const isPast = currentHour > t.hour || (currentHour === t.hour && today.getMinutes() >= t.minute);
      logs.push({
        id: `${med.id}_${today.toISOString().slice(0, 10)}_${i}`,
        medicationId: med.id,
        scheduledTime: scheduled.toISOString(),
        takenTime: isPast && Math.random() > 0.2 ? scheduled.toISOString() : undefined,
        status: isPast ? (Math.random() > 0.2 ? 'taken' : 'missed') : 'upcoming',
        sideEffects: [],
        bodyReaction: '',
        effectivenessRating: 0,
        notes: '',
        createdAt: scheduled.toISOString(),
      });
    });
  });

  return logs;
}

interface MedContextType {
  medications: Medication[];
  todayLogs: MedicationLog[];
  addMedication: (med: Omit<Medication, 'id' | 'createdAt'>) => Promise<void>;
  updateMedication: (id: string, updates: Partial<Medication>) => Promise<void>;
  deleteMedication: (id: string) => Promise<void>;
  logMedication: (logId: string, status: MedicationLog['status'], extras?: Partial<MedicationLog>) => void;
  getTodayStats: () => { taken: number; total: number; upcoming: Medication | null; upcomingTime: string };
  getMedById: (id: string) => Medication | undefined;
  getLogsForMed: (medId: string) => MedicationLog[];
}

const MedContext = createContext<MedContextType>({} as MedContextType);

export function MedicationProvider({ children }: { children: React.ReactNode }) {
  const [medications, setMedications] = useState<Medication[]>(DEMO_MEDS);
  const [todayLogs, setTodayLogs] = useState<MedicationLog[]>(() => generateTodayLogs(DEMO_MEDS));

  // Load from storage on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY_MEDS);
        if (stored) {
          const parsed = JSON.parse(stored) as Medication[];
          setMedications(parsed);
          setTodayLogs(generateTodayLogs(parsed));
        }
      } catch {}
    })();
  }, []);

  // Persist on change
  const persist = useCallback(async (meds: Medication[]) => {
    try { await AsyncStorage.setItem(STORAGE_KEY_MEDS, JSON.stringify(meds)); } catch {}
  }, []);

  const addMedication = useCallback(async (med: Omit<Medication, 'id' | 'createdAt'>) => {
    const newMed: Medication = { ...med, id: genId(), createdAt: new Date().toISOString() };
    const updated = [...medications, newMed];
    setMedications(updated);
    setTodayLogs(generateTodayLogs(updated));
    await persist(updated);
  }, [medications, persist]);

  const updateMedication = useCallback(async (id: string, updates: Partial<Medication>) => {
    const updated = medications.map(m => m.id === id ? { ...m, ...updates } : m);
    setMedications(updated);
    setTodayLogs(generateTodayLogs(updated));
    await persist(updated);
  }, [medications, persist]);

  const deleteMedication = useCallback(async (id: string) => {
    const updated = medications.filter(m => m.id !== id);
    setMedications(updated);
    setTodayLogs(generateTodayLogs(updated));
    await persist(updated);
  }, [medications, persist]);

  const logMedication = useCallback((logId: string, status: MedicationLog['status'], extras?: Partial<MedicationLog>) => {
    setTodayLogs(prev => prev.map(l =>
      l.id === logId
        ? { ...l, status, takenTime: status === 'taken' ? new Date().toISOString() : l.takenTime, ...extras }
        : l
    ));
  }, []);

  const getTodayStats = useCallback(() => {
    const total = todayLogs.length;
    const taken = todayLogs.filter(l => l.status === 'taken').length;
    const upcomingLog = todayLogs
      .filter(l => l.status === 'upcoming')
      .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())[0];

    const upcomingMed = upcomingLog ? medications.find(m => m.id === upcomingLog.medicationId) : null;
    const upcomingTime = upcomingLog
      ? new Date(upcomingLog.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '';

    return { taken, total, upcoming: upcomingMed ?? null, upcomingTime };
  }, [todayLogs, medications]);

  const getMedById = useCallback((id: string) => medications.find(m => m.id === id), [medications]);
  const getLogsForMed = useCallback((medId: string) => todayLogs.filter(l => l.medicationId === medId), [todayLogs]);

  const value = useMemo(() => ({
    medications, todayLogs, addMedication, updateMedication,
    deleteMedication, logMedication, getTodayStats, getMedById, getLogsForMed,
  }), [medications, todayLogs, addMedication, updateMedication, deleteMedication, logMedication, getTodayStats, getMedById, getLogsForMed]);

  return <MedContext.Provider value={value}>{children}</MedContext.Provider>;
}

export const useMedications = () => useContext(MedContext);
export const useMedication = useMedications; // alias
