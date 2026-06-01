import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  avatar: string;
  age: number;
  isPrimary?: boolean;
  healthStats?: {
    score: number;
    mood: string;
    moodIcon: string;
    sleep: string;
    stress: number;
    steps: number;
    water: number;
    heartRate: number;
    calories: number;
    medicines: {
      taken: number;
      total: number;
      missing: { name: string; time: string; icon: string }[];
      completed: { name: string; time: string; icon: string }[];
    };
  };
}

export interface FamilyRequest {
  id: string;
  fromUid: string;
  fromName: string;
  toEmail: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: number;
}

interface FamilyContextType {
  profiles: FamilyMember[];
  activeProfile: FamilyMember;
  pendingRequests: FamilyRequest[];
  switchProfile: (id: string) => void;
  sendInvite: (email: string) => Promise<void>;
  acceptRequest: (requestId: string) => Promise<void>;
  declineRequest: (requestId: string) => Promise<void>;
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  removeFamilyMember: (id: string) => void;
}

const FamilyContext = createContext<FamilyContextType | undefined>(undefined);

export const FamilyProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  
  const [profiles, setProfiles] = useState<FamilyMember[]>([
    {
      id: 'primary',
      name: 'SuVro',
      relation: 'Self',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
      age: 32,
      isPrimary: true,
      healthStats: {
        score: 78,
        mood: 'happy',
        moodIcon: '😊',
        sleep: '6.5h',
        stress: 4,
        steps: 4280,
        water: 5,
        heartRate: 72,
        calories: 320,
        medicines: {
          taken: 0,
          total: 4,
          missing: [
            { name: 'Metformin', time: '08:00 AM', icon: 'medical' },
            { name: 'Vitamin D', time: '10:00 AM', icon: 'sunny' },
            { name: 'Lisinopril', time: '02:00 PM', icon: 'heart' },
            { name: 'Aspirin', time: '09:00 PM', icon: 'pulse' }
          ],
          completed: []
        }
      }
    },
    {
      id: 'member1',
      name: 'Meena',
      relation: 'Mother',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
      age: 58,
      healthStats: {
        score: 85,
        mood: 'happy',
        moodIcon: '🤩',
        sleep: '7.2h',
        stress: 2,
        steps: 3100,
        water: 6,
        heartRate: 68,
        calories: 210,
        medicines: {
          taken: 3,
          total: 3,
          missing: [],
          completed: [
            { name: 'Calcium', time: '09:00 AM', icon: 'shield' },
            { name: 'Iron', time: '01:00 PM', icon: 'fitness' },
            { name: 'Multivitamin', time: '07:00 PM', icon: 'leaf' }
          ]
        }
      }
    },
    {
      id: 'member2',
      name: 'Rajesh',
      relation: 'Father',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
      age: 62,
      healthStats: {
        score: 62,
        mood: 'tired',
        moodIcon: '😴',
        sleep: '5.5h',
        stress: 7,
        steps: 1200,
        water: 4,
        heartRate: 84,
        calories: 150,
        medicines: {
          taken: 1,
          total: 5,
          missing: [
            { name: 'Blood Pressure', time: '08:00 AM', icon: 'pulse' },
            { name: 'Diabetes', time: '12:00 PM', icon: 'water' },
            { name: 'Cholesterol', time: '08:00 PM', icon: 'heart' },
            { name: 'Vitamin B12', time: '09:00 PM', icon: 'flash' }
          ],
          completed: [
            { name: 'Morning Pill', time: '07:00 AM', icon: 'sunny' }
          ]
        }
      }
    },
    {
      id: 'member3',
      name: 'Anita',
      relation: 'Sister',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
      age: 24,
      healthStats: {
        score: 92,
        mood: 'happy',
        moodIcon: '😇',
        sleep: '8h',
        stress: 1,
        steps: 8500,
        water: 8,
        heartRate: 65,
        calories: 450,
        medicines: {
          taken: 2,
          total: 2,
          missing: [],
          completed: [
            { name: 'Omega-3', time: '08:00 AM', icon: 'water' },
            { name: 'Probiotic', time: '10:00 AM', icon: 'leaf' }
          ]
        }
      }
    },
    {
      id: 'member4',
      name: 'Rohan',
      relation: 'Brother',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&h=200&fit=crop',
      age: 18,
      healthStats: {
        score: 88,
        mood: 'energetic',
        moodIcon: '💪',
        sleep: '7h',
        stress: 3,
        steps: 10200,
        water: 7,
        heartRate: 70,
        calories: 550,
        medicines: {
          taken: 1,
          total: 1,
          missing: [],
          completed: [
            { name: 'Protein Supplement', time: '07:30 AM', icon: 'fitness' }
          ]
        }
      }
    }
  ]);

  const [activeProfileId, setActiveProfileId] = useState<string>('primary');
  const [pendingRequests, setPendingRequests] = useState<FamilyRequest[]>([]);

  const sendInvite = async (email: string) => {
    // In a real app, this would write to Firestore 'familyRequests' collection
    console.log(`Sending invite to ${email}...`);
    const newRequest: FamilyRequest = {
      id: Math.random().toString(36).substr(2, 9),
      fromUid: user?.uid || 'primary',
      fromName: user?.displayName || 'SuVro',
      toEmail: email,
      status: 'pending',
      createdAt: Date.now(),
    };
    
    // For demo purposes, we'll simulate a received request after a few seconds
    setTimeout(() => {
      setPendingRequests(prev => [...prev, {
        ...newRequest,
        id: 'incoming_' + newRequest.id,
        fromName: 'Meena (External)',
        toEmail: user?.email || 'suvro@healthmind.ai',
      }]);
    }, 2000);
  };

  const acceptRequest = async (requestId: string) => {
    const request = pendingRequests.find(r => r.id === requestId);
    if (!request) return;

    // Simulate adding the user as a "Connected" family member
    const newMember: FamilyMember = {
      id: 'connected_' + request.id,
      name: request.fromName,
      relation: 'Family',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
      age: 28,
    };

    setProfiles(prev => [...prev, newMember]);
    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
  };

  const declineRequest = async (requestId: string) => {
    setPendingRequests(prev => prev.filter(r => r.id !== requestId));
  };

  // Update primary profile when auth user changes
  useEffect(() => {
    if (user) {
      setProfiles(prev => prev.map(p => 
        p.isPrimary ? { 
          ...p, 
          name: user.displayName || 'SuVro', 
          avatar: user.photoURL || p.avatar 
        } : p
      ));
    }
  }, [user]);

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0];

  const switchProfile = (id: string) => {
    setActiveProfileId(id);
  };

  const addFamilyMember = (member: Omit<FamilyMember, 'id'>) => {
    const newMember = {
      ...member,
      id: Math.random().toString(36).substr(2, 9),
    };
    setProfiles(prev => [...prev, newMember]);
  };

  const removeFamilyMember = (id: string) => {
    if (id === 'primary') return;
    setProfiles(prev => prev.filter(p => p.id !== id));
    if (activeProfileId === id) {
      setActiveProfileId('primary');
    }
  };

  return (
    <FamilyContext.Provider value={{ 
      profiles, 
      activeProfile, 
      pendingRequests,
      switchProfile, 
      sendInvite,
      acceptRequest,
      declineRequest,
      addFamilyMember, 
      removeFamilyMember 
    }}>
      {children}
    </FamilyContext.Provider>
  );
};

export const useFamily = () => {
  const context = useContext(FamilyContext);
  if (context === undefined) {
    throw new Error('useFamily must be used within a FamilyProvider');
  }
  return context;
};
