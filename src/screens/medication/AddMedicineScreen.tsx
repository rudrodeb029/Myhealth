// HealthMind AI — Add/Edit Medicine Screen
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions, TouchableOpacity, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { useMedications } from '../../contexts/MedicationContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';
import { Medication, MedTime, MED_COLORS, FREQUENCY_LABELS, UNIT_LABELS, REMINDER_TONES } from '../../types/medication';
import { AppInput } from '../../components/common/AppInput';

const FREQUENCIES = Object.keys(FREQUENCY_LABELS) as Medication['frequency'][];
const UNITS = Object.keys(UNIT_LABELS) as Medication['unit'][];

const DEFAULT_TIMES: Record<Medication['frequency'], MedTime[]> = {
  daily: [{ hour: 8, minute: 0, label: 'Morning' }],
  twice_daily: [{ hour: 8, minute: 0, label: 'Morning' }, { hour: 20, minute: 0, label: 'Evening' }],
  three_times: [{ hour: 8, minute: 0, label: 'Morning' }, { hour: 14, minute: 0, label: 'Afternoon' }, { hour: 20, minute: 0, label: 'Evening' }],
  weekly: [{ hour: 9, minute: 0, label: 'Morning' }],
  as_needed: [],
};

export default function AddMedicineScreen() {
  const { colors, bigTextMode, mode } = useTheme();
  const { addMedication, updateMedication, getMedById } = useMedications();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ editId?: string }>();
  const isEditing = !!params.editId;
  const existingMed = isEditing ? getMedById(params.editId!) : undefined;

  const [name, setName] = useState(existingMed?.name ?? '');
  const [dosage, setDosage] = useState(existingMed?.dosage ?? '');
  const [unit, setUnit] = useState<Medication['unit']>(existingMed?.unit ?? 'mg');
  const [frequency, setFrequency] = useState<Medication['frequency']>(existingMed?.frequency ?? 'daily');
  const [times, setTimes] = useState<MedTime[]>(existingMed?.times ?? DEFAULT_TIMES.daily);
  const [beforeMeal, setBeforeMeal] = useState(existingMed?.beforeMeal ?? true);
  const [notes, setNotes] = useState(existingMed?.notes ?? '');
  const [selectedColor, setSelectedColor] = useState(existingMed?.color ?? MED_COLORS[0]);
  const [reminderTone, setReminderTone] = useState(existingMed?.reminderTone ?? REMINDER_TONES[0].id);

  const playTonePreview = async (url: string) => {
    if (!url) return;
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: url },
        { shouldPlay: true, volume: 1.0 }
      );
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          sound.unloadAsync();
        }
      });
    } catch (error) {
      console.log('Error previewing tone:', error);
    }
  };

  useEffect(() => {
    if (!isEditing) setTimes(DEFAULT_TIMES[frequency]);
  }, [frequency, isEditing]);

  const updateTime = (index: number, field: 'hour' | 'minute', value: string) => {
    const num = parseInt(value) || 0;
    setTimes(prev => prev.map((t, i) => i === index ? { ...t, [field]: num } : t));
  };

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Error', 'Please enter medicine name'); return; }
    if (!dosage.trim()) { Alert.alert('Error', 'Please enter dosage'); return; }

    const medData = {
      name: name.trim(),
      dosage: dosage.trim(),
      unit,
      frequency,
      times,
      beforeMeal,
      startDate: existingMed?.startDate ?? new Date().toISOString(),
      endDate: existingMed?.endDate,
      notes: notes.trim(),
      color: selectedColor,
      reminderTone,
      isActive: true,
    };

    if (isEditing && params.editId) {
      await updateMedication(params.editId, medData);
    } else {
      await addMedication(medData);
    }
    router.back();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.md }]}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.springify()} style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>
            {isEditing ? 'Edit Medicine' : 'Add Medicine'}
          </Text>
          <View style={{ width: 40 }} />
        </Animated.View>

        {/* Medicine Name */}
        <Section title="Medicine Name" delay={100} colors={colors} bigText={bigTextMode}>
          <AppInput
            placeholder="e.g. Metformin, Aspirin..."
            value={name}
            onChangeText={setName}
            autoFocus={!isEditing}
            leftIcon="medical"
            containerStyle={{ marginBottom: 0 }}
          />
        </Section>

        {/* Dosage + Unit */}
        <Section title="Dosage" delay={200} colors={colors} bigText={bigTextMode}>
          <View style={styles.dosageRow}>
            <AppInput
              placeholder="500"
              value={dosage}
              onChangeText={setDosage}
              keyboardType="numeric"
              containerStyle={{ flex: 1, marginBottom: 0 }}
            />
            <View style={styles.unitRow}>
              {UNITS.map(u => (
                <Pressable
                  key={u}
                  style={[styles.unitPill, { backgroundColor: unit === u ? Colors.primary : colors.surface, borderColor: unit === u ? Colors.primary : colors.cardBorder }]}
                  onPress={() => setUnit(u)}
                >
                  <Text style={{ color: unit === u ? '#FFF' : colors.textSecondary, fontSize: 12, fontWeight: '600' }}>
                    {u}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Section>

        {/* Frequency */}
        <Section title="Frequency" delay={300} colors={colors} bigText={bigTextMode}>
          <View style={styles.freqGrid}>
            {FREQUENCIES.map(f => (
              <Pressable
                key={f}
                style={[styles.freqBtn, {
                  backgroundColor: frequency === f ? Colors.primary + '15' : colors.surface,
                  borderColor: frequency === f ? Colors.primary : colors.cardBorder,
                }]}
                onPress={() => setFrequency(f)}
              >
                <Text style={[Typography.bodySmall(bigTextMode), {
                  color: frequency === f ? Colors.primary : colors.textSecondary,
                  fontWeight: frequency === f ? '700' : '400',
                }]}>
                  {FREQUENCY_LABELS[f]}
                </Text>
              </Pressable>
            ))}
          </View>
        </Section>

        {/* Time Schedule */}
        {frequency !== 'as_needed' && (
          <Section title="Time Schedule" delay={400} colors={colors} bigText={bigTextMode}>
            {times.map((t, i) => (
              <View key={i} style={[styles.timeRow, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                <View style={[styles.timeLabelBadge, { backgroundColor: selectedColor + '15' }]}>
                  <Text style={{ color: selectedColor, fontSize: 11, fontWeight: '700' }}>{t.label}</Text>
                </View>
                <View style={styles.timeInputs}>
                  <AppInput
                    value={String(t.hour).padStart(2, '0')}
                    onChangeText={(v) => updateTime(i, 'hour', v)}
                    keyboardType="numeric"
                    maxLength={2}
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                    style={{ textAlign: 'center' }}
                  />
                  <Text style={[Typography.h4(bigTextMode), { color: colors.textMuted, marginHorizontal: 8 }]}>:</Text>
                  <AppInput
                    value={String(t.minute).padStart(2, '0')}
                    onChangeText={(v) => updateTime(i, 'minute', v)}
                    keyboardType="numeric"
                    maxLength={2}
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                    style={{ textAlign: 'center' }}
                  />
                </View>
              </View>
            ))}
          </Section>
        )}

        {/* Before/After Meal */}
        <Section title="Meal Timing" delay={500} colors={colors} bigText={bigTextMode}>
          <View style={styles.mealRow}>
            <Pressable
              style={[styles.mealBtn, {
                backgroundColor: beforeMeal ? Colors.accent + '15' : colors.surface,
                borderColor: beforeMeal ? Colors.accent : colors.cardBorder,
              }]}
              onPress={() => setBeforeMeal(true)}
            >
              <Ionicons name="restaurant-outline" size={20} color={beforeMeal ? Colors.accent : colors.textMuted} />
              <Text style={[Typography.body(bigTextMode), {
                color: beforeMeal ? Colors.accent : colors.textSecondary,
                fontWeight: beforeMeal ? '600' : '400', marginTop: 4,
              }]}>Before Meal</Text>
            </Pressable>
            <Pressable
              style={[styles.mealBtn, {
                backgroundColor: !beforeMeal ? Colors.accent + '15' : colors.surface,
                borderColor: !beforeMeal ? Colors.accent : colors.cardBorder,
              }]}
              onPress={() => setBeforeMeal(false)}
            >
              <Ionicons name="cafe-outline" size={20} color={!beforeMeal ? Colors.accent : colors.textMuted} />
              <Text style={[Typography.body(bigTextMode), {
                color: !beforeMeal ? Colors.accent : colors.textSecondary,
                fontWeight: !beforeMeal ? '600' : '400', marginTop: 4,
              }]}>After Meal</Text>
            </Pressable>
          </View>
        </Section>

        {/* Color Picker */}
        <Section title="Medicine Color" delay={600} colors={colors} bigText={bigTextMode}>
          <View style={styles.colorRow}>
            {MED_COLORS.map(c => (
              <Pressable
                key={c}
                style={[styles.colorDot, { backgroundColor: c, borderWidth: selectedColor === c ? 3 : 0, borderColor: '#FFF' }]}
                onPress={() => setSelectedColor(c)}
              >
                {selectedColor === c && <Ionicons name="checkmark" size={16} color="#FFF" />}
              </Pressable>
            ))}
          </View>
        </Section>

        {/* Reminder Tone Selection */}
        <Section title="Reminder Alarm Tone" delay={650} colors={colors} bigText={bigTextMode}>
          <View style={styles.toneList}>
            {REMINDER_TONES.map(tone => (
              <Pressable
                key={tone.id}
                style={[styles.toneItem, {
                  backgroundColor: reminderTone === tone.id ? Colors.primary + '15' : colors.surface,
                  borderColor: reminderTone === tone.id ? Colors.primary : colors.cardBorder,
                }]}
                onPress={() => setReminderTone(tone.id)}
              >
                <View style={styles.toneLeft}>
                  <Ionicons 
                    name={reminderTone === tone.id ? "radio-button-on" : "radio-button-off"} 
                    size={20} 
                    color={reminderTone === tone.id ? Colors.primary : colors.textMuted} 
                  />
                  <Text style={[styles.toneName, { color: reminderTone === tone.id ? colors.text : colors.textSecondary }]}>
                    {tone.name}
                  </Text>
                </View>
                <Pressable 
                  style={styles.previewBtn} 
                  onPress={() => playTonePreview(tone.url)}
                >
                  <Ionicons name="play-circle" size={24} color={Colors.primary} />
                </Pressable>
              </Pressable>
            ))}
          </View>
        </Section>

        {/* Notes */}
        <Section title="Notes (Optional)" delay={700} colors={colors} bigText={bigTextMode}>
          <AppInput
            placeholder="Any special instructions..."
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            containerStyle={{ marginBottom: 0 }}
          />
        </Section>

        {/* Save Button */}
        <Animated.View entering={FadeInUp.delay(800).springify()} style={{ marginTop: Spacing.xl }}>
          <Pressable style={styles.saveBtn} onPress={handleSave}>
            <Ionicons name="checkmark-circle" size={22} color="#FFF" />
            <Text style={styles.saveBtnText}>
              {isEditing ? 'Update Medicine' : 'Save Medicine'}
            </Text>
          </Pressable>
        </Animated.View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

function Section({ title, delay, children, colors, bigText }: { title: string; delay: number; children: React.ReactNode; colors: any; bigText: boolean }) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).springify()} style={{ marginTop: Spacing.lg }}>
      <Text style={[Typography.label(bigText), { color: colors.textSecondary, marginBottom: Spacing.sm }]}>{title}</Text>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.md },
  backBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dosageRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  unitRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', flex: 1 },
  unitPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.sm, borderWidth: 1.5 },
  freqGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  freqBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: BorderRadius.lg, borderWidth: 1.5 },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: 8 },
  timeLabelBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 },
  timeInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    maxWidth: 150,
  },
  mealRow: { flexDirection: 'row', gap: Spacing.md },
  mealBtn: { flex: 1, alignItems: 'center', padding: Spacing.lg, borderRadius: BorderRadius.xl, borderWidth: 1.5 },
  colorRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  colorDot: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  notesInput: { minHeight: 80, textAlignVertical: 'top' },
  toneList: { gap: 8 },
  toneItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
  },
  toneLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  toneName: { fontSize: 15, fontWeight: '500' },
  previewBtn: { padding: 4 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, padding: Spacing.base, borderRadius: BorderRadius.lg },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16, marginLeft: 8 },
});
