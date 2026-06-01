// HealthMind AI — Full-Screen Reminder Alert with Snooze
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions, Vibration } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming,
  withSequence, FadeIn, FadeInUp, withSpring, Easing
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import { useMedications } from '../../contexts/MedicationContext';
import { Medication, MedTime, REMINDER_TONES } from '../../types/medication';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';

const { width, height } = Dimensions.get('window');

export default function ReminderAlertScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ logId?: string; medName?: string; dosage?: string; reminderTone?: string }>();
  const { logMedication, medications } = useMedications();
  const [sound, setSound] = React.useState<Audio.Sound | null>(null);
  const [isMuted, setIsMuted] = React.useState(false);

  // Find the medication to get its selected tone
  const medication = medications.find(m => m.id === params.logId?.split('_')[0]);
  const selectedToneId = params.reminderTone || medication?.reminderTone || REMINDER_TONES[0].id;
  const toneUrl = REMINDER_TONES.find(t => t.id === selectedToneId)?.url || REMINDER_TONES[0].url;

  // Pulse animation values
  const pulseScale = useSharedValue(1);
  const ringOpacity = useSharedValue(0.5);
  const bellRotate = useSharedValue(0);

  async function playSound() {
    if (!toneUrl || isMuted) return;
    try {
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: toneUrl },
        { shouldPlay: true, isLooping: true, volume: 1.0 }
      );
      setSound(newSound);
    } catch (error) {
      console.log('Error playing sound:', error);
    }
  }

  const toggleMute = async () => {
    if (isMuted) {
      setIsMuted(false);
      playSound();
    } else {
      setIsMuted(true);
      if (sound) {
        await sound.stopAsync();
        await sound.unloadAsync();
        setSound(null);
      }
    }
  };

  useEffect(() => {
    playSound();
    pulseScale.value = withRepeat(withTiming(1.15, { duration: 1000, easing: Easing.inOut(Easing.ease) }), -1, true);
    ringOpacity.value = withRepeat(withTiming(0, { duration: 1500 }), -1, true);
    bellRotate.value = withRepeat(
      withSequence(
        withTiming(15, { duration: 100 }),
        withTiming(-15, { duration: 100 }),
        withTiming(10, { duration: 100 }),
        withTiming(-10, { duration: 100 }),
        withTiming(0, { duration: 100 }),
        withTiming(0, { duration: 600 }),
      ),
      -1
    );
    Vibration.vibrate([0, 500, 200, 500], true);
    return () => {
      Vibration.cancel();
      if (sound) {
        sound.stopAsync();
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulseScale.value }] }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: ringOpacity.value, transform: [{ scale: pulseScale.value * 1.4 }] }));
  const bellStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${bellRotate.value}deg` }] }));

  const handleTake = () => {
    if (params.logId) logMedication(params.logId, 'taken');
    Vibration.cancel();
    router.back();
  };

  const handleSnooze = async (minutes: number) => {
    if (params.logId) logMedication(params.logId, 'snoozed');
    
    // Stop sound and vibration
    Vibration.cancel();
    if (sound) await sound.stopAsync();

    // Schedule new notification
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Medication Reminder (Snoozed)",
        body: `Time to take ${params.medName || 'your medicine'}`,
        data: { 
          logId: params.logId, 
          medName: params.medName, 
          dosage: params.dosage,
          reminderTone: selectedToneId 
        },
        sound: true,
        priority: Notifications.AndroidNotificationPriority.MAX,
      },
      trigger: { seconds: minutes * 60 },
    });

    router.replace('/(tabs)/medication');
  };

  const handleSkip = () => {
    if (params.logId) logMedication(params.logId, 'skipped');
    Vibration.cancel();
    router.back();
  };

  return (
    <LinearGradient colors={['#0A0E21', '#1A1F38']} style={styles.container}>
      {/* Mute Button */}
      <Pressable 
        style={[styles.muteFloatingBtn, { backgroundColor: isMuted ? Colors.accent : 'rgba(255,255,255,0.1)' }]} 
        onPress={toggleMute}
      >
        <Ionicons name={isMuted ? "volume-mute" : "volume-high"} size={24} color="#FFF" />
      </Pressable>

      {/* Pulsing rings */}
      <Animated.View style={[styles.outerRing, ringStyle]} />
      <Animated.View style={[styles.middleRing, ringStyle, { transform: [{ scale: 1.2 }] }]} />

      {/* Bell icon */}
      <Animated.View entering={FadeIn.delay(200)} style={[styles.bellCircle, pulseStyle]}>
        <Animated.View style={bellStyle}>
          <Ionicons name="notifications" size={48} color="#FFF" />
        </Animated.View>
      </Animated.View>

      {/* Medicine Info */}
      <Animated.View entering={FadeInUp.delay(300).springify()} style={styles.infoSection}>
        <Text style={styles.timeText}>
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
        <Text style={styles.reminderLabel}>Time to take your medicine</Text>
        <View style={styles.medNameBox}>
          <Text style={styles.medName}>{params.medName || 'Medicine'}</Text>
          <Text style={styles.medDosage}>{params.dosage || ''}</Text>
        </View>
      </Animated.View>

      {/* Action Buttons */}
      <Animated.View entering={FadeInUp.delay(500).springify()} style={styles.actions}>
        {/* Take Button */}
        <Pressable style={styles.takeBtn} onPress={handleTake}>
          <LinearGradient colors={[Colors.healthGreen, '#00B864']} style={styles.takeBtnInner}>
            <Ionicons name="checkmark-circle" size={28} color="#FFF" />
            <Text style={styles.takeBtnText}>Take Now</Text>
          </LinearGradient>
        </Pressable>

        {/* Snooze Buttons */}
        <Text style={styles.snoozeLabel}>Snooze for</Text>
        <View style={styles.snoozeRow}>
          {[5, 10, 15].map(min => (
            <Pressable key={min} style={styles.snoozeBtn} onPress={() => handleSnooze(min)}>
              <Ionicons name="alarm" size={18} color={Colors.moodHappy} />
              <Text style={styles.snoozeBtnText}>{min} min</Text>
            </Pressable>
          ))}
        </View>

        {/* Skip */}
        <Pressable style={styles.skipBtn} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip this dose</Text>
        </Pressable>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  outerRing: { position: 'absolute', width: 200, height: 200, borderRadius: 100, borderWidth: 2, borderColor: Colors.primary + '30' },
  middleRing: { position: 'absolute', width: 260, height: 260, borderRadius: 130, borderWidth: 1, borderColor: Colors.primary + '15' },
  bellCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  infoSection: { alignItems: 'center', marginBottom: 40 },
  timeText: { fontSize: 48, fontWeight: '800', color: '#FFF', letterSpacing: -1 },
  reminderLabel: { fontSize: 16, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
  medNameBox: { alignItems: 'center', marginTop: 20, backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16 },
  medName: { fontSize: 22, fontWeight: '700', color: '#FFF' },
  medDosage: { fontSize: 15, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  actions: { width: width * 0.85, alignItems: 'center' },
  takeBtn: { width: '100%', borderRadius: 16, overflow: 'hidden', marginBottom: 24 },
  takeBtnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 18 },
  takeBtnText: { color: '#FFF', fontSize: 18, fontWeight: '800', marginLeft: 10 },
  snoozeLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 13, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 },
  snoozeRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  snoozeBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, gap: 6 },
  snoozeBtnText: { color: '#FFF', fontWeight: '600', fontSize: 14 },
  skipBtn: { paddingVertical: 12 },
  skipText: { color: 'rgba(255,255,255,0.4)', fontSize: 14, textDecorationLine: 'underline' },
  muteFloatingBtn: { 
    position: 'absolute', 
    top: 50, 
    right: 20, 
    width: 48, 
    height: 48, 
    borderRadius: 24, 
    alignItems: 'center', 
    justifyContent: 'center', 
    zIndex: 10 
  },
});
