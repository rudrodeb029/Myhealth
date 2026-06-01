import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp, ScaleInCenter, useAnimatedStyle, useSharedValue, withSpring, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

export default function BookingSuccessScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors, bigTextMode } = useTheme();
  const insets = useSafeAreaInsets();

  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1.1, { duration: 1500 }), -1, true);
  }, []);

  const animatedPulse = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: withTiming(pulse.value === 1.1 ? 0.4 : 0.8)
  }));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30 }}>
        
        {/* Success Animation Area */}
        <View style={styles.animationContainer}>
          <Animated.View style={[styles.pulseCircle, animatedPulse, { backgroundColor: Colors.healthGreen + '20' }]} />
          <Animated.View entering={ScaleInCenter.springify()} style={[styles.successCircle, { backgroundColor: Colors.healthGreen }]}>
            <Ionicons name="checkmark" size={60} color="#FFF" />
          </Animated.View>
        </View>

        <Animated.View entering={FadeInDown.delay(300).springify()} style={{ alignItems: 'center' }}>
          <Text style={[Typography.h1(bigTextMode), { color: colors.text, marginTop: 40 }]}>Payment Success!</Text>
          <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary, textAlign: 'center', marginTop: 10 }]}>
            Your appointment with {params.doctorName} has been successfully booked.
          </Text>
        </Animated.View>

        {/* Booking Card */}
        <Animated.View entering={FadeInUp.delay(500).springify()} style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.summaryRow}>
            <View style={[styles.avatarBox, { backgroundColor: Colors.primary + '10' }]}>
              <Text style={{ fontSize: 24 }}>{params.doctorAvatar}</Text>
            </View>
            <View style={{ marginLeft: 15, flex: 1 }}>
              <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700' }]}>{params.doctorName}</Text>
              <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>Specialist</Text>
            </View>
          </View>
          
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          
          <View style={styles.detailGrid}>
            <View style={styles.detailItem}>
              <Ionicons name="calendar" size={18} color={Colors.primary} />
              <View style={{ marginLeft: 10 }}>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Date</Text>
                <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '600' }]}>{params.date}</Text>
              </View>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="time" size={18} color={Colors.primary} />
              <View style={{ marginLeft: 10 }}>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Time</Text>
                <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '600' }]}>{params.time}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.feeRow, { backgroundColor: colors.background }]}>
            <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Amount Paid</Text>
            <Text style={[Typography.body(bigTextMode), { color: Colors.healthGreen, fontWeight: '800' }]}>{params.fee}</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(700).springify()} style={{ width: '100%', marginTop: 40, gap: 15 }}>
          <TouchableOpacity activeOpacity={0.8} style={styles.primaryBtn} onPress={() => router.replace('/(tabs)/doctor')}>
            <LinearGradient colors={[Colors.primary, '#6C63FF']} style={styles.gradientBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <Text style={styles.btnText}>View Appointments</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            activeOpacity={0.8} 
            style={[styles.secondaryBtn, { borderColor: colors.cardBorder, backgroundColor: colors.surface }]}
            onPress={() => router.replace('/live-chat')}
          >
            <Text style={[styles.btnText, { color: colors.text }]}>Send Message</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  animationContainer: { alignItems: 'center', justifyContent: 'center', height: 150, width: 150 },
  pulseCircle: { position: 'absolute', width: 120, height: 120, borderRadius: 60 },
  successCircle: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', elevation: 10, shadowColor: Colors.healthGreen, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 15 },
  summaryCard: { width: '100%', borderRadius: 24, borderWidth: 1, padding: 20, marginTop: 40 },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  avatarBox: { width: 50, height: 50, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, marginVertical: 20 },
  detailGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  detailItem: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, padding: 15, borderRadius: 12 },
  primaryBtn: { width: '100%', height: 56, borderRadius: 18, overflow: 'hidden' },
  gradientBtn: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  secondaryBtn: { width: '100%', height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  btnText: { fontSize: 16, fontWeight: '700', color: '#FFF' },
});
