import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Colors } from '../../theme/colors';
import { UPCOMING } from '../../types/mood';

const { width } = Dimensions.get('window');

const PAST_APPOINTMENTS = [
  { id: '101', doctor: 'Dr. Sarah Ahmed', spec: 'Cardiology', date: 'May 10, 2026', time: '10:30 AM', type: 'Video Call', status: 'completed' },
  { id: '102', doctor: 'Dr. Raj Patel', spec: 'General', date: 'May 05, 2026', time: '03:00 PM', type: 'Chat', status: 'completed' },
  { id: '103', doctor: 'Dr. Emily Chen', spec: 'Psychiatry', date: 'May 01, 2026', time: '11:00 AM', type: 'Video Call', status: 'completed' },
];

export default function BookingHistoryScreen() {
  const router = useRouter();
  const { colors, bigTextMode } = useTheme();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const appointments = activeTab === 'upcoming' ? UPCOMING : PAST_APPOINTMENTS;

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>My Appointments</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity 
          onPress={() => setActiveTab('upcoming')}
          style={[styles.tab, activeTab === 'upcoming' && { borderBottomColor: Colors.primary }]}
        >
          <Text style={[styles.tabText, { color: activeTab === 'upcoming' ? Colors.primary : colors.textMuted }]}>Upcoming</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setActiveTab('past')}
          style={[styles.tab, activeTab === 'past' && { borderBottomColor: Colors.primary }]}
        >
          <Text style={[styles.tabText, { color: activeTab === 'past' ? Colors.primary : colors.textMuted }]}>Past</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {appointments.map((apt, i) => (
          <Animated.View key={apt.id || i} entering={FadeInDown.delay(150 + i * 100).springify()}>
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={styles.cardTop}>
                <View style={[styles.avatarBox, { backgroundColor: Colors.primary + '15' }]}>
                  <Text style={{ fontSize: 24 }}>{apt.doctor.includes('Sarah') ? '👩‍⚕️' : '👨‍⚕️'}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700' }]}>{apt.doctor}</Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>{apt.spec} Specialist</Text>
                </View>
                <View style={[styles.statusBadge, { 
                  backgroundColor: apt.status === 'completed' ? Colors.healthGreen + '15' : 
                                   apt.status === 'confirmed' ? Colors.primary + '15' : Colors.healthOrange + '15' 
                }]}>
                  <Text style={{ 
                    color: apt.status === 'completed' ? Colors.healthGreen : 
                           apt.status === 'confirmed' ? Colors.primary : Colors.healthOrange,
                    fontSize: 10, fontWeight: '700', textTransform: 'uppercase'
                  }}>
                    {apt.status}
                  </Text>
                </View>
              </View>

              <View style={[styles.divider, { backgroundColor: colors.divider }]} />

              <View style={styles.cardDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted, marginLeft: 6 }]}>{apt.date}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={16} color={colors.textMuted} />
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted, marginLeft: 6 }]}>{apt.time}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name={apt.type === 'Video Call' ? 'videocam-outline' : 'chatbubble-outline'} size={16} color={Colors.primary} />
                  <Text style={[Typography.caption(bigTextMode), { color: Colors.primary, marginLeft: 6, fontWeight: '600' }]}>{apt.type}</Text>
                </View>
              </View>

              {activeTab === 'upcoming' && (
                <View style={styles.cardActions}>
                  <TouchableOpacity style={[styles.actionBtn, { borderColor: colors.cardBorder }]}>
                    <Text style={[styles.actionText, { color: colors.textSecondary }]}>Reschedule</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.actionBtn, { backgroundColor: Colors.primary, borderColor: Colors.primary }]}
                    onPress={() => router.push(apt.type === 'Video Call' ? '/video-consult' : '/live-chat')}
                  >
                    <Text style={[styles.actionText, { color: '#FFF' }]}>
                      {apt.type === 'Video Call' ? 'Join Call' : 'Chat Now'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </Animated.View>
        ))}

        {appointments.length === 0 && (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 }}>
            <Ionicons name="calendar-outline" size={80} color={colors.divider} />
            <Text style={[Typography.body(bigTextMode), { color: colors.textMuted, marginTop: 20 }]}>No appointments found</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15 },
  backBtn: { marginRight: 15 },
  tabBar: { flexDirection: 'row', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(0,0,0,0.05)' },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 15, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 15, fontWeight: '700' },
  scrollContent: { padding: 20, paddingBottom: 50 },
  card: { borderRadius: 24, borderWidth: 1, padding: 20, marginBottom: 15 },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  avatarBox: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  divider: { height: 1, marginVertical: 15 },
  cardDetails: { flexDirection: 'row', justifyContent: 'space-between' },
  detailItem: { flexDirection: 'row', alignItems: 'center' },
  cardActions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  actionBtn: { flex: 1, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  actionText: { fontSize: 14, fontWeight: '700' },
});
