// HealthMind AI — Redesigned Medication List Screen
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp, FadeInRight, SlideInRight, Layout } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useMedications } from '../../contexts/MedicationContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius, Shadows } from '../../theme/spacing';
import { Colors } from '../../theme/colors';
import { FREQUENCY_LABELS } from '../../types/medication';

export default function MedicationScreen() {
  const { colors, bigTextMode, mode } = useTheme();
  const { medications, todayLogs, logMedication, getTodayStats, deleteMedication } = useMedications();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'today'>('today');

  const stats = getTodayStats();
  const progressPct = stats.total > 0 ? (stats.taken / stats.total) * 100 : 0;

  // Group today's logs by time
  const sortedLogs = [...todayLogs].sort(
    (a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime()
  );

  const handleTakeMed = (logId: string) => {
    logMedication(logId, 'taken');
  };

  const handleSkipMed = (logId: string) => {
    logMedication(logId, 'skipped');
  };

  const handleDeleteMed = (id: string, name: string) => {
    Alert.alert('Delete Medicine', `Remove ${name} from your list?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteMedication(id) },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.md }]}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.springify()} style={styles.header}>
          <View>
            <Text style={[Typography.h2(bigTextMode), { color: colors.text }]}>💊 Medicines</Text>
            <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary, marginTop: 2 }]}>
              Manage your medicine schedule
            </Text>
          </View>
          <Pressable
            style={[styles.addBtn, { backgroundColor: Colors.primary }]}
            onPress={() => router.push('/add-medicine')}
          >
            <Ionicons name="add" size={24} color="#FFF" />
          </Pressable>
        </Animated.View>

        {/* Progress Card */}
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <LinearGradient
            colors={mode === 'dark' ? ['#1E2340', '#242942'] : ['#6C63FF', '#4A42D4']}
            style={styles.progressCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.progressTop}>
              <View>
                <Text style={[Typography.h3(bigTextMode), { color: '#FFF' }]}>
                  Today's Progress
                </Text>
                <Text style={[Typography.body(bigTextMode), { color: 'rgba(255,255,255,0.7)', marginTop: 2 }]}>
                  {stats.taken} of {stats.total} medicines taken
                </Text>
              </View>
              <View style={styles.progressCircle}>
                <Text style={[Typography.h3(bigTextMode), { color: '#FFF' }]}>
                  {Math.round(progressPct)}%
                </Text>
              </View>
            </View>
            {/* Progress bar */}
            <View style={styles.progressBarBg}>
              <Animated.View
                entering={FadeInRight.delay(400)}
                style={[styles.progressBarFill, { width: `${progressPct}%` }]}
              />
            </View>
            {/* Next med */}
            {stats.upcoming && (
              <View style={styles.nextMedRow}>
                <Ionicons name="time-outline" size={16} color="rgba(255,255,255,0.7)" />
                <Text style={[Typography.bodySmall(bigTextMode), { color: 'rgba(255,255,255,0.7)', marginLeft: 6 }]}>
                  Next: {stats.upcoming.name} {stats.upcoming.dosage}{stats.upcoming.unit} at {stats.upcomingTime}
                </Text>
              </View>
            )}
          </LinearGradient>
        </Animated.View>

        {/* Filter Tabs */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.filterRow}>
          <Pressable
            style={[styles.filterTab, filter === 'today' && { backgroundColor: Colors.primary + '15', borderColor: Colors.primary }]}
            onPress={() => setFilter('today')}
          >
            <Text style={[Typography.bodySmall(bigTextMode), {
              color: filter === 'today' ? Colors.primary : colors.textSecondary,
              fontWeight: filter === 'today' ? '700' : '400',
            }]}>Today's Schedule</Text>
          </Pressable>
          <Pressable
            style={[styles.filterTab, filter === 'all' && { backgroundColor: Colors.primary + '15', borderColor: Colors.primary }]}
            onPress={() => setFilter('all')}
          >
            <Text style={[Typography.bodySmall(bigTextMode), {
              color: filter === 'all' ? Colors.primary : colors.textSecondary,
              fontWeight: filter === 'all' ? '700' : '400',
            }]}>All Medicines</Text>
          </Pressable>
        </Animated.View>

        {/* Today's Schedule */}
        {filter === 'today' && sortedLogs.map((log, index) => {
          const med = medications.find(m => m.id === log.medicationId);
          if (!med) return null;
          const time = new Date(log.scheduledTime);
          const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          return (
            <Animated.View
              key={log.id}
              entering={FadeInDown.delay(300 + index * 80).springify()}
              layout={Layout.springify()}
            >
              <View style={[styles.logCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                <View style={[styles.colorStrip, { backgroundColor: med.color }]} />
                <View style={styles.logContent}>
                  <View style={styles.logTop}>
                    <View style={styles.logInfo}>
                      <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '600' }]}>
                        {med.name}
                      </Text>
                      <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>
                        {med.dosage} {med.unit} • {med.beforeMeal ? 'Before meal' : 'After meal'}
                      </Text>
                    </View>
                    <View style={styles.timeBox}>
                      <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                      <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary, marginLeft: 4 }]}>
                        {timeStr}
                      </Text>
                    </View>
                  </View>

                  {/* Action buttons based on status */}
                  {log.status === 'upcoming' && (
                    <View style={styles.actionRow}>
                      <Pressable
                        style={[styles.takeBtn, { backgroundColor: Colors.healthGreen }]}
                        onPress={() => handleTakeMed(log.id)}
                      >
                        <Ionicons name="checkmark" size={18} color="#FFF" />
                        <Text style={styles.takeBtnText}>Take Now</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.skipBtn, { backgroundColor: colors.divider }]}
                        onPress={() => handleSkipMed(log.id)}
                      >
                        <Text style={[styles.skipBtnText, { color: colors.textSecondary }]}>Skip</Text>
                      </Pressable>
                      <Pressable
                        style={[styles.skipBtn, { backgroundColor: Colors.moodHappy + '15' }]}
                        onPress={() => router.push({ pathname: '/reminder-alert', params: { logId: log.id, medName: med.name, dosage: `${med.dosage} ${med.unit}` } })}
                      >
                        <Ionicons name="alarm" size={16} color={Colors.moodHappy} />
                      </Pressable>
                    </View>
                  )}
                  {log.status === 'taken' && (
                    <View style={[styles.statusBadge, { backgroundColor: Colors.healthGreen + '12' }]}>
                      <Ionicons name="checkmark-circle" size={16} color={Colors.healthGreen} />
                      <Text style={[Typography.caption(bigTextMode), { color: Colors.healthGreen, fontWeight: '600', marginLeft: 4 }]}>
                        Taken {log.takenTime ? `at ${new Date(log.takenTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                      </Text>
                    </View>
                  )}
                  {log.status === 'missed' && (
                    <View style={[styles.statusBadge, { backgroundColor: Colors.healthRed + '12' }]}>
                      <Ionicons name="close-circle" size={16} color={Colors.healthRed} />
                      <Text style={[Typography.caption(bigTextMode), { color: Colors.healthRed, fontWeight: '600', marginLeft: 4 }]}>
                        Missed
                      </Text>
                      <Pressable
                        style={[styles.lateBtn]}
                        onPress={() => handleTakeMed(log.id)}
                      >
                        <Text style={[Typography.caption(bigTextMode), { color: Colors.primary, fontWeight: '600' }]}>Take Late</Text>
                      </Pressable>
                    </View>
                  )}
                  {log.status === 'skipped' && (
                    <View style={[styles.statusBadge, { backgroundColor: colors.divider }]}>
                      <Ionicons name="remove-circle" size={16} color={colors.textMuted} />
                      <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted, fontWeight: '600', marginLeft: 4 }]}>
                        Skipped
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </Animated.View>
          );
        })}

        {/* All Medicines List */}
        {filter === 'all' && medications.map((med, index) => (
          <Animated.View
            key={med.id}
            entering={FadeInDown.delay(300 + index * 80).springify()}
          >
            <Pressable
              style={[styles.medCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              onPress={() => router.push({ pathname: '/medicine-detail', params: { id: med.id } })}
            >
              <View style={[styles.medIconCircle, { backgroundColor: med.color + '18' }]}>
                <Ionicons name="medical" size={22} color={med.color} />
              </View>
              <View style={styles.medInfo}>
                <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '600' }]}>
                  {med.name}
                </Text>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>
                  {med.dosage} {med.unit} • {FREQUENCY_LABELS[med.frequency]}
                </Text>
                <View style={styles.medTimes}>
                  {med.times.map((t, i) => (
                    <View key={i} style={[styles.timePill, { backgroundColor: med.color + '12' }]}>
                      <Text style={{ color: med.color, fontSize: 10, fontWeight: '600' }}>
                        {String(t.hour).padStart(2, '0')}:{String(t.minute).padStart(2, '0')}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
              <View style={styles.medActions}>
                <Pressable onPress={() => router.push({ pathname: '/add-medicine', params: { editId: med.id } })}>
                  <Ionicons name="create-outline" size={20} color={colors.textSecondary} />
                </Pressable>
                <Pressable onPress={() => handleDeleteMed(med.id, med.name)} style={{ marginTop: 12 }}>
                  <Ionicons name="trash-outline" size={20} color={Colors.healthRed} />
                </Pressable>
              </View>
            </Pressable>
          </Animated.View>
        ))}

        {/* Add button (bottom) */}
        <Animated.View entering={FadeInUp.delay(600).springify()} style={{ marginTop: Spacing.lg }}>
          <Pressable
            style={[styles.addMedBtn]}
            onPress={() => router.push('/add-medicine')}
          >
            <LinearGradient
              colors={[Colors.primary, Colors.primaryDark]}
              style={styles.addMedGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="add-circle" size={22} color="#FFF" />
              <Text style={[Typography.body(bigTextMode), { color: '#FFF', fontWeight: '600', marginLeft: 8 }]}>
                Add New Medicine
              </Text>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  addBtn: { width: 48, height: 48, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center' },
  progressCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg, marginBottom: Spacing.lg },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressCircle: { width: 56, height: 56, borderRadius: 28, borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  progressBarBg: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.15)', marginTop: Spacing.md, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4, backgroundColor: '#00E676' },
  nextMedRow: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md },
  filterRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg },
  filterTab: { paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: 'transparent' },
  logCard: { flexDirection: 'row', borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.md, overflow: 'hidden' },
  colorStrip: { width: 4 },
  logContent: { flex: 1, padding: Spacing.base },
  logTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  logInfo: { flex: 1 },
  timeBox: { flexDirection: 'row', alignItems: 'center' },
  actionRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  takeBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.base, paddingVertical: Spacing.sm, borderRadius: BorderRadius.sm },
  takeBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13, marginLeft: 4 },
  skipBtn: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.sm, alignItems: 'center', justifyContent: 'center' },
  skipBtnText: { fontWeight: '600', fontSize: 13 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.sm, paddingVertical: 4, paddingHorizontal: 8, borderRadius: BorderRadius.sm, alignSelf: 'flex-start' },
  lateBtn: { marginLeft: 'auto', paddingHorizontal: 8 },
  medCard: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base, borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.md },
  medIconCircle: { width: 48, height: 48, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md },
  medInfo: { flex: 1 },
  medTimes: { flexDirection: 'row', gap: 4, marginTop: 4 },
  timePill: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  medActions: { alignItems: 'center', paddingLeft: Spacing.sm },
  addMedBtn: { borderRadius: BorderRadius.lg, overflow: 'hidden' },
  addMedGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.base },
});
