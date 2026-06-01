// HealthMind AI — Root Layout
import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import 'react-native-reanimated';
import { ThemeProvider } from '../src/contexts/ThemeContext';
import { HealthDataProvider } from '../src/contexts/HealthDataContext';
import { MedicationProvider } from '../src/contexts/MedicationContext';
import { MoodProvider } from '../src/contexts/MoodContext';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { FamilyProvider } from '../src/contexts/FamilyContext';
import { NotificationProvider } from '../src/contexts/NotificationContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const pathname = usePathname();
  const router = useRouter();
  
  useEffect(() => {
    // Handle foreground notifications
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification Received in Foreground:', notification);
    });

    // Handle notification clicks
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      if (data.logId) {
        router.push({
          pathname: '/reminder-alert',
          params: { 
            logId: data.logId, 
            medName: data.medName, 
            dosage: data.dosage,
            reminderTone: data.reminderTone
          }
        });
      }
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments.includes('(auth)') || pathname.includes('onboarding');
    console.log('Navigation Sync:', { 
      email: user?.email, 
      inAuthGroup, 
      pathname,
      segments
    });

    if (!user && !inAuthGroup) {
      console.log('Unauthenticated -> Forcing Onboarding');
      router.replace('/(auth)/onboarding');
    } else if (user && inAuthGroup) {
      console.log('Authenticated in Auth Screen -> Moving to App');
      router.replace('/(tabs)/');
    }
  }, [user, loading, segments, pathname]);

  return (
    <Stack screenOptions={{ 
      headerShown: false,
      animation: 'slide_from_right',
      animationDuration: 400
    }}>
      <Stack.Screen name="(auth)/onboarding" options={{ animation: 'fade' }} />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="add-medicine" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="medicine-detail" />
      <Stack.Screen name="doctor-detail" />
      <Stack.Screen name="confirm-booking" />
      <Stack.Screen name="booking-success" options={{ animation: 'fade' }} />
      <Stack.Screen name="booking-history" />
      <Stack.Screen name="reminder-alert" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HealthDataProvider>
          <MedicationProvider>
            <FamilyProvider>
              <NotificationProvider>
                <MoodProvider>
                  <RootLayoutNav />
                  <StatusBar style="light" />
                </MoodProvider>
              </NotificationProvider>
            </FamilyProvider>
          </MedicationProvider>
        </HealthDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

