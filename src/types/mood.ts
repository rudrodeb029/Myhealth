// HealthMind AI — Mood & Wellness Types
export interface MoodEntry {
  id: string;
  date: string; // ISO date
  mood: MoodLevel;
  intensity: number; // 1-10
  emotions: EmotionTag[];
  journal: string;
  activities: ActivityTag[];
  sleepQuality: number; // 1-5
  energyLevel: number; // 1-5
  hydration?: number; // glasses (0-12)
  productivity?: number; // 1-5
  physicalSymptoms?: string[];
  weather?: string;
  steps?: number;
  heartRate?: number;
  caffeine?: number; // cups
  alcohol?: boolean;
  nutrition?: 'healthy' | 'balanced' | 'junk';
  socialInteraction?: 'isolated' | 'moderate' | 'very_social';
  sunlight?: number; // minutes
  screenTime?: number; // hours
  mindfulness?: number; // minutes
  createdAt: string;
}

export type MoodLevel = 'amazing' | 'happy' | 'good' | 'neutral' | 'sad' | 'anxious' | 'angry' | 'terrible';

export interface EmotionTag {
  name: string;
  emoji: string;
  note?: string;
}

export interface ActivityTag {
  name: string;
  icon: string; // Ionicons name
  count?: number;
  duration?: number; // in minutes
  note?: string;
}

export const MOOD_CONFIG: Record<MoodLevel, { emoji: string; label: string; color: string; score: number }> = {
  amazing:  { emoji: '🤩', label: 'Amazing',  color: '#00E676', score: 10 },
  happy:    { emoji: '😊', label: 'Happy',    color: '#69F0AE', score: 8 },
  good:     { emoji: '🙂', label: 'Good',     color: '#B2FF59', score: 7 },
  neutral:  { emoji: '😐', label: 'Neutral',  color: '#FFD740', score: 5 },
  sad:      { emoji: '😢', label: 'Sad',      color: '#FF9100', score: 3 },
  anxious:  { emoji: '😰', label: 'Anxious',  color: '#FF6E40', score: 3 },
  angry:    { emoji: '😤', label: 'Angry',    color: '#FF5252', score: 2 },
  terrible: { emoji: '😫', label: 'Terrible', color: '#D50000', score: 1 },
};

export const EMOTION_TAGS: EmotionTag[] = [
  { name: 'Grateful', emoji: '🙏' },
  { name: 'Calm', emoji: '😌' },
  { name: 'Excited', emoji: '🎉' },
  { name: 'Loved', emoji: '❤️' },
  { name: 'Hopeful', emoji: '🌟' },
  { name: 'Proud', emoji: '💪' },
  { name: 'Lonely', emoji: '🥺' },
  { name: 'Stressed', emoji: '😓' },
  { name: 'Tired', emoji: '😴' },
  { name: 'Confused', emoji: '😵' },
  { name: 'Frustrated', emoji: '😤' },
  { name: 'Worried', emoji: '😟' },
  { name: 'Overwhelmed', emoji: '🤯' },
  { name: 'Motivated', emoji: '🔥' },
  { name: 'Peaceful', emoji: '☮️' },
  { name: 'Inspired', emoji: '💡' },
  { name: 'Burned Out', emoji: '😫' },
  { name: 'Optimistic', emoji: '🌈' },
  { name: 'Irritable', emoji: '💢' },
];

export const ACTIVITY_TAGS: ActivityTag[] = [
  { name: 'Exercise', icon: 'fitness' },
  { name: 'Meditation', icon: 'leaf' },
  { name: 'Reading', icon: 'book' },
  { name: 'Work', icon: 'briefcase' },
  { name: 'Socializing', icon: 'people' },
  { name: 'Nature', icon: 'flower' },
  { name: 'Music', icon: 'musical-notes' },
  { name: 'Cooking', icon: 'restaurant' },
  { name: 'Gaming', icon: 'game-controller' },
  { name: 'Walking', icon: 'walk' },
  { name: 'Sleep', icon: 'moon' },
  { name: 'Prayer', icon: 'heart' },
  { name: 'Hydration', icon: 'water' },
  { name: 'Deep Work', icon: 'flash' },
  { name: 'Social Media', icon: 'logo-instagram' },
  { name: 'Junk Food', icon: 'pizza' },
  { name: 'Healthy Meal', icon: 'leaf' },
];

export const DOCTORS = [
  { 
    id: '1', name: 'Dr. Sarah Ahmed', spec: 'Cardiologist', rating: 4.9, reviews: 342, exp: '12 yrs', online: true, fee: '$25', avatar: '👩‍⚕️', nextSlot: '10:30 AM',
    bio: 'Specialist in cardiovascular diseases with over 12 years of experience. Graduated from Stanford Medical School. Dedicated to providing the best heart care with advanced technology and compassionate treatment.',
    skills: ['Cardiology', 'Internal Medicine', 'Surgery', 'Critical Care'],
    education: [{ degree: 'MD - Cardiology', school: 'Stanford Medical School', year: '2014' }],
    experience: [{ role: 'Chief Cardiologist', hospital: 'City Heart Clinic', period: '2015-Present' }]
  },
  { 
    id: '2', name: 'Dr. Raj Patel', spec: 'General Physician', rating: 4.8, reviews: 521, exp: '8 yrs', online: true, fee: '$15', avatar: '👨‍⚕️', nextSlot: '11:00 AM',
    bio: 'Experienced general physician with a focus on holistic family care. Expert in diagnosing a wide range of common health issues and preventive medicine.',
    skills: ['Family Medicine', 'Diagnosis', 'Vaccination', 'Health Checkups'],
    education: [{ degree: 'MBBS', school: 'Delhi University', year: '2016' }],
    experience: [{ role: 'General Physician', hospital: 'Global Health Center', period: '2017-Present' }]
  },
  { 
    id: '3', name: 'Dr. Emily Chen', spec: 'Psychiatrist', rating: 4.9, reviews: 289, exp: '15 yrs', online: true, fee: '$35', avatar: '👩‍⚕️', nextSlot: '2:00 PM',
    bio: 'Renowned psychiatrist specializing in mental wellness, anxiety, and stress management. Over 15 years of helping patients regain their mental peace.',
    skills: ['Psychiatry', 'Counseling', 'Cognitive Behavioral Therapy', 'Meditation'],
    education: [{ degree: 'MD - Psychiatry', school: 'Columbia University', year: '2011' }],
    experience: [{ role: 'Senior Psychiatrist', hospital: 'Mind Wellness Clinic', period: '2012-Present' }]
  },
  { 
    id: '4', name: 'Dr. James Wilson', spec: 'Nutritionist', rating: 4.7, reviews: 198, exp: '6 yrs', online: false, fee: '$20', avatar: '👨‍⚕️', nextSlot: 'Tomorrow',
    bio: 'Certified nutritionist and dietitian. Passionate about helping people achieve their health goals through personalized diet plans and lifestyle changes.',
    skills: ['Clinical Nutrition', 'Diet Planning', 'Weight Management', 'Diabetes Diet'],
    education: [{ degree: 'MSc - Nutrition', school: 'Oxford University', year: '2018' }],
    experience: [{ role: 'Head Nutritionist', hospital: 'BodyBalance Clinic', period: '2019-Present' }]
  },
  { 
    id: '5', name: 'Dr. Maria Santos', spec: 'Dermatologist', rating: 4.8, reviews: 412, exp: '10 yrs', online: false, fee: '$30', avatar: '👩‍⚕️', nextSlot: 'Tomorrow',
    bio: 'Skilled dermatologist with expertise in skin conditions, acne treatment, and anti-aging therapies. committed to achieving healthy, glowing skin for all patients.',
    skills: ['Dermatology', 'Cosmetology', 'Laser Therapy', 'Skincare'],
    education: [{ degree: 'MD - Dermatology', school: 'University of Barcelona', year: '2014' }],
    experience: [{ role: 'Chief Dermatologist', hospital: 'SkinGlow Hospital', period: '2015-Present' }]
  },
];

export const UPCOMING = [
  { doctor: 'Dr. Sarah Ahmed', spec: 'Cardiology', date: 'Today', time: '10:30 AM', type: 'Video Call', status: 'confirmed' },
  { doctor: 'Dr. Raj Patel', spec: 'General', date: 'Tomorrow', time: '3:00 PM', type: 'Chat', status: 'pending' },
];
