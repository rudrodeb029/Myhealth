import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useMedications } from './MedicationContext';
import { useFamily } from './FamilyContext';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

const NOTIFICATION_SOUND = 'https://cdn.pixabay.com/audio/2022/03/15/audio_783932462c.mp3'; // Professional medical alert chime

export type NotificationType = 'family_request' | 'medication_reminder' | 'medication_missed' | 'ai_insight' | 'system';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  data?: any; // Additional data like familyMemberId or medicationId
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { user } = useAuth();
  const { medications, getTodayStats } = useMedications();
  const { pendingRequests } = useFamily();

  // Load initial notifications / Sync with background
  useEffect(() => {
    // In a real app, fetch from Firestore
    // For now, let's generate some demo notifications based on state
    
    const demoNotifs: Notification[] = [];

    // 1. Family Requests
    pendingRequests.forEach(req => {
      demoNotifs.push({
        id: `family-${req.id}`,
        type: 'family_request',
        title: 'New Family Request',
        message: `${req.name} wants to connect with you.`,
        timestamp: new Date(),
        read: false,
        data: { familyMemberId: req.id }
      });
    });

    // 2. Missed Medication Check
    const stats = getTodayStats();
    if (stats.missed > 0) {
      demoNotifs.push({
        id: 'med-missed-today',
        type: 'medication_missed',
        title: 'Medication Missed',
        message: `You missed ${stats.missed} dose${stats.missed > 1 ? 's' : ''} today. Please check your schedule.`,
        timestamp: new Date(),
        read: false
      });
    }

    // 3. AI Insights (Mock)
    demoNotifs.push({
      id: 'ai-insight-1',
      type: 'ai_insight',
      title: 'Health Insight',
      message: 'Based on your mood patterns, your stress levels decrease after evening walks. Try a 10min walk today?',
      timestamp: new Date(Date.now() - 3600000),
      read: false
    });

    setNotifications(demoNotifs);
  }, [pendingRequests.length, medications.length]);

  const playNotificationSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: NOTIFICATION_SOUND },
        { shouldPlay: true, volume: 1.0 }
      );
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      // Cleanup sound object after play
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.log('Error playing notification sound:', error);
    }
  };

  const addNotification = (notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotif: Notification = {
      ...notif,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev]);
    playNotificationSound();
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      removeNotification,
      clearAll
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
  return context;
};
