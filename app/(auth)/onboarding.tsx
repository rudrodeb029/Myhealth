import React from 'react';
import OnboardingScreen from '../../src/screens/auth/OnboardingScreen';
import { useGoogleAuth } from '../../src/services/authService';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '../../src/theme';
import { useAuth } from '../../src/contexts/AuthContext';

export default function OnboardingRoute() {
  const { promptAsync, loading: authLoading } = useGoogleAuth();
  const { user, loading: initialLoading } = useAuth();
  const router = useRouter();

  // Root layout handles global redirection

  if (authLoading || initialLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return <OnboardingScreen onGoogleLogin={() => promptAsync()} />;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0A0E21',
    justifyContent: 'center',
    alignItems: 'center',
  }
});
