// HealthMind AI — Medicine Detail Screen
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useMedications } from '../../contexts/MedicationContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';
import { FREQUENCY_LABELS } from '../../types/medication';

export default function MedicineDetailScreen() {
  const { colors, bigTextMode } = useTheme();
  const { getMedById, getLogsForMed } = useMedications();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const med = getMedById(params.id ?? '');
  const logs = getLogsForMed(params.id ?? '');

  if (!med) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={[Typography.body(bigTextMode), { color: colors.textMuted }]}>Medicine not found</Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
          <Text style={{ color: Colors.primary, fontWeight: '600' }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const taken = logs.filter(l => l.status === 'taken').length;
  const total = logs.length;
  const adherence = total > 0 ? Math.round((taken / total) * 100) : 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.md }]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>Details</Text>
          <Pressable onPress={() => router.push({ pathname: '/add-medicine', params: { editId: med.id } })}>
            <Ionicons name="create-outline" size={22} color={Colors.primary} />
          </Pressable>
        </View>

        {/* Medicine Info Card */}
        <Animated.View entering={FadeInDown.delay(100).springify()}
          style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
        >
          <View style={[styles.iconCircle, { backgroundColor: med.color + '18' }]}>
            <Ionicons name="medical" size={32} color={med.color} />
          </View>
          <Text style={[Typography.h2(bigTextMode), { color: colors.text, marginTop: 12 }]}>{med.name}</Text>
          <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary }]}>
            {med.dosage} {med.unit} • {FREQUENCY_LABELS[med.frequency]}
          </Text>
          <View style={[styles.mealBadge, { backgroundColor: Colors.accent + '12' }]}>
            <Ionicons name={med.beforeMeal ? 'restaurant' : 'cafe'} size={14} color={Colors.accent} />
            <Text style={{ color: Colors.accent, fontSize: 12, fontWeight: '600', marginLeft: 4 }}>
              {med.beforeMeal ? 'Before Meal' : 'After Meal'}
            </Text>
          </View>
        </Animated.View>

        {/* Schedule */}
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={[Typography.h4(bigTextMode), { color: colors.text, marginTop: 24, marginBottom: 12 }]}>Schedule</Text>
          {med.times.map((t, i) => (
            <View key={i} style={[styles.schedRow, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={[styles.schedIcon, { backgroundColor: med.color + '15' }]}>
                <Ionicons name="time" size={18} color={med.color} />
              </View>
              <View>
                <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '600' }]}>{t.label}</Text>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>
                  {String(t.hour).padStart(2, '0')}:{String(t.minute).padStart(2, '0')}
                </Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* Today's Adherence */}
        <Animated.View entering={FadeInDown.delay(300).springify()}>
          <Text style={[Typography.h4(bigTextMode), { color: colors.text, marginTop: 24, marginBottom: 12 }]}>Today's Adherence</Text>
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <View style={styles.statRow}>
              <StatItem label="Taken" value={`${taken}`} color={Colors.healthGreen} colors={colors} bigText={bigTextMode} />
              <StatItem label="Total" value={`${total}`} color={Colors.primary} colors={colors} bigText={bigTextMode} />
              <StatItem label="Rate" value={`${adherence}%`} color={adherence >= 80 ? Colors.healthGreen : Colors.healthOrange} colors={colors} bigText={bigTextMode} />
            </View>
          </View>
        </Animated.View>

        {/* Notes */}
        {med.notes ? (
          <Animated.View entering={FadeInDown.delay(400).springify()}>
            <Text style={[Typography.h4(bigTextMode), { color: colors.text, marginTop: 24, marginBottom: 8 }]}>Notes</Text>
            <View style={[styles.notesBox, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary }]}>{med.notes}</Text>
            </View>
          </Animated.View>
        ) : null}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function StatItem({ label, value, color, colors, bigText }: any) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={[Typography.h3(bigText), { color }]}>{value}</Text>
      <Text style={[Typography.caption(bigText), { color: colors.textMuted, marginTop: 2 }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  backBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  infoCard: { alignItems: 'center', padding: 24, borderRadius: 20, borderWidth: 1, marginTop: 8 },
  iconCircle: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  mealBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, marginTop: 12 },
  schedRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  schedIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  statCard: { padding: 20, borderRadius: 16, borderWidth: 1 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between' },
  notesBox: { padding: 16, borderRadius: 14, borderWidth: 1 },
});
