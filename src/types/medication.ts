// HealthMind AI — Medication Types
export interface Medication {
  id: string;
  name: string;
  dosage: string;
  unit: 'mg' | 'ml' | 'tablet' | 'capsule' | 'drops';
  frequency: 'daily' | 'twice_daily' | 'three_times' | 'weekly' | 'as_needed';
  times: MedTime[];
  beforeMeal: boolean;
  startDate: string; // ISO date
  endDate?: string;
  notes: string;
  color: string; // for UI display
  isActive: boolean;
  reminderTone?: string; // ID of the tone
  createdAt: string;
}

export interface ReminderTone {
  id: string;
  name: string;
  url: string;
}

export const REMINDER_TONES: ReminderTone[] = [
  { id: 'silent', name: 'Silent / None', url: '' },
  { id: 'zen', name: 'Zen Chime', url: 'https://assets.mixkit.co/active_storage/sfx/2861/2861-preview.mp3' },
  { id: 'digital', name: 'Digital Soft', url: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3' },
  { id: 'pulse', name: 'Modern Pulse', url: 'https://assets.mixkit.co/active_storage/sfx/950/950-preview.mp3' },
  { id: 'minimal', name: 'Minimal Bell', url: 'https://assets.mixkit.co/active_storage/sfx/1113/1113-preview.mp3' },
  { id: 'crystal', name: 'Crystal Alert', url: 'https://assets.mixkit.co/active_storage/sfx/2324/2324-preview.mp3' },
];

export interface MedTime {
  hour: number;
  minute: number;
  label: string; // "Morning", "Afternoon", "Evening", "Night"
}

export interface MedicationLog {
  id: string;
  medicationId: string;
  scheduledTime: string; // ISO datetime
  takenTime?: string;
  status: 'taken' | 'missed' | 'snoozed' | 'skipped' | 'upcoming';
  sideEffects: SideEffect[];
  bodyReaction: string;
  effectivenessRating: number; // 1-5
  notes: string;
  createdAt: string;
}

export interface SideEffect {
  type: string;
  severity: number; // 1-5
}

export const SIDE_EFFECT_TYPES = [
  'Headache', 'Dizziness', 'Nausea', 'Fatigue', 'Drowsiness',
  'Stomach Pain', 'Insomnia', 'Dry Mouth', 'Rash', 'Appetite Change',
  'Muscle Pain', 'Anxiety', 'Other'
] as const;

export const MED_COLORS = [
  '#6C63FF', '#00D4AA', '#FF6B6B', '#4D96FF', '#FFD93D',
  '#C583FF', '#FF9100', '#00E676', '#748DA6', '#FF5252'
];

export const FREQUENCY_LABELS: Record<Medication['frequency'], string> = {
  daily: 'Once daily',
  twice_daily: 'Twice daily',
  three_times: '3 times daily',
  weekly: 'Weekly',
  as_needed: 'As needed',
};

export const UNIT_LABELS: Record<Medication['unit'], string> = {
  mg: 'mg',
  ml: 'ml',
  tablet: 'tablet(s)',
  capsule: 'capsule(s)',
  drops: 'drop(s)',
};
