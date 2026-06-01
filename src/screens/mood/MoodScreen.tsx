// HealthMind AI — Redesigned Mood & Wellness Screen
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp, FadeInRight, withSpring, useSharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useMood } from '../../contexts/MoodContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';
import { MoodLevel, MOOD_CONFIG, EMOTION_TAGS, ACTIVITY_TAGS, EmotionTag, ActivityTag, DOCTORS, UPCOMING } from '../../types/mood';
import { AppInput } from '../../components/common/AppInput';

const { width } = Dimensions.get('window');
const MOODS = Object.keys(MOOD_CONFIG) as MoodLevel[];

export default function MoodScreen() {
  const { colors, bigTextMode, mode } = useTheme();
  const { todayEntry, addEntry, getWeeklyData, getAverageScore, getMoodStreak, getTopEmotions, getMoodInsights, entries } = useMood();
  const insets = useSafeAreaInsets();

  const [showEntry, setShowEntry] = useState(!todayEntry);
  const [selectedMood, setSelectedMood] = useState<MoodLevel | null>(todayEntry?.mood ?? null);
  const [selectedEmotions, setSelectedEmotions] = useState<EmotionTag[]>(todayEntry?.emotions ?? []);
  const [selectedActivities, setSelectedActivities] = useState<ActivityTag[]>(todayEntry?.activities ?? []);
  const [journal, setJournal] = useState(todayEntry?.journal ?? '');
  const [sleepQuality, setSleepQuality] = useState(todayEntry?.sleepQuality ?? 3);
  const [energyLevel, setEnergyLevel] = useState(todayEntry?.energyLevel ?? 3);
  const [hydration, setHydration] = useState(todayEntry?.hydration ?? 0);
  const [productivity, setProductivity] = useState(todayEntry?.productivity ?? 3);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(todayEntry?.physicalSymptoms ?? []);
  const [steps, setSteps] = useState(todayEntry?.steps?.toString() ?? '');
  const [heartRate, setHeartRate] = useState(todayEntry?.heartRate?.toString() ?? '');
  const [caffeine, setCaffeine] = useState(todayEntry?.caffeine ?? 0);
  const [sunlight, setSunlight] = useState(todayEntry?.sunlight?.toString() ?? '');
  const [screenTime, setScreenTime] = useState(todayEntry?.screenTime?.toString() ?? '');
  const [socialInteraction, setSocialInteraction] = useState<'isolated' | 'moderate' | 'very_social'>(todayEntry?.socialInteraction ?? 'moderate');
  const [nutrition, setNutrition] = useState<'junk' | 'balanced' | 'healthy'>(todayEntry?.nutrition ?? 'balanced');
  const [mindfulness, setMindfulness] = useState(todayEntry?.mindfulness ?? 0);
  const [editingActivity, setEditingActivity] = useState<ActivityTag | null>(null);
  const [editingEmotion, setEditingEmotion] = useState<EmotionTag | null>(null);
  const [tempCount, setTempCount] = useState('1');
  const [tempNote, setTempNote] = useState('');
  const [emotionNote, setEmotionNote] = useState('');
  const [tempDuration, setTempDuration] = useState('30');

  const weeklyData = getWeeklyData();
  const avgScore = getAverageScore();
  const streak = getMoodStreak();
  const topEmotions = getTopEmotions();
  const insights = getMoodInsights();

  const toggleEmotion = (tag: EmotionTag) => {
    const existing = selectedEmotions.find(e => e.name === tag.name);
    if (existing) {
      setEditingEmotion(existing);
      setEmotionNote(existing.note || '');
    } else {
      const newEmo = { ...tag, note: '' };
      setSelectedEmotions(prev => [...prev, newEmo]);
      setEditingEmotion(newEmo);
      setEmotionNote('');
    }
  };

  const saveEmotionDetail = () => {
    if (!editingEmotion) return;
    setSelectedEmotions(prev => prev.map(e => 
      e.name === editingEmotion.name ? { ...e, note: emotionNote } : e
    ));
    setEditingEmotion(null);
  };

  const removeEmotion = (name: string) => {
    setSelectedEmotions(prev => prev.filter(e => e.name !== name));
    setEditingEmotion(null);
  };

  const toggleActivity = (tag: ActivityTag) => {
    if (!tag) return;
    const existing = selectedActivities.find(a => a && a.name === tag.name);
    if (existing) {
      setEditingActivity(existing);
      setTempCount(existing.count?.toString() || '1');
      setTempNote(existing.note || '');
      setTempDuration(existing.duration?.toString() || '30');
    } else {
      const newAct = { ...tag, count: 1, note: '', duration: 30 };
      setSelectedActivities(prev => [...prev, newAct]);
      setEditingActivity(newAct);
      setTempCount('1');
      setTempNote('');
      setTempDuration('30');
    }
  };

  const saveActivityDetail = () => {
    if (!editingActivity) return;
    const count = parseInt(tempCount) || 1;
    setSelectedActivities(prev => prev.map(a => 
      a.name === editingActivity.name 
        ? { ...a, count: parseInt(tempCount) || 1, note: tempNote, duration: parseInt(tempDuration) || 0 }
        : a
    ));
    setEditingActivity(null);
  };

  const removeActivity = (name: string) => {
    setSelectedActivities(prev => prev.filter(a => a.name !== name));
    setEditingActivity(null);
  };

  const handleSave = async () => {
    if (!selectedMood) return;
    await addEntry({
      date: new Date().toISOString().slice(0, 10),
      mood: selectedMood,
      intensity: MOOD_CONFIG[selectedMood].score,
      emotions: selectedEmotions,
      journal,
      activities: selectedActivities,
      sleepQuality,
      energyLevel,
      hydration,
      productivity,
      physicalSymptoms: selectedSymptoms,
      steps: parseInt(steps) || 0,
      heartRate: parseInt(heartRate) || 0,
      caffeine,
      sunlight: parseInt(sunlight) || 0,
      screenTime: parseInt(screenTime) || 0,
      socialInteraction,
      nutrition,
      mindfulness,
    });
    setShowEntry(false);
  };

  const isEmergency = selectedMood === 'terrible' || selectedSymptoms.some(s => ['Chest Pain', 'Severe Headache', 'Dizziness'].includes(s));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.md }]}
      >
        <Animated.View entering={FadeInDown.springify()} style={styles.header}>
          <View>
            <Text style={[Typography.h2(bigTextMode), { color: colors.text, marginBottom: 4 }]}>🧘 Mood & Wellness</Text>
            <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary, marginBottom: Spacing.md }]}>
              Track how you're feeling
            </Text>
          </View>
          <Pressable
            style={[styles.entryToggle, { backgroundColor: Colors.primary + '15' }]}
            onPress={() => setShowEntry(!showEntry)}
          >
            <Ionicons name={showEntry ? 'chevron-up' : 'add'} size={20} color={Colors.primary} />
          </Pressable>
        </Animated.View>

        {todayEntry && !showEntry && (
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={styles.todayHeader}>
                <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, flex: 1, textAlign: 'center', marginBottom: Spacing.md }]}>TODAY'S MOOD</Text>
                <Pressable onPress={() => setShowEntry(true)}>
                  <Text style={{ color: Colors.primary, fontSize: 13, fontWeight: '600' }}>Edit</Text>
                </Pressable>
              </View>
              <View style={styles.todayContent}>
                <Text style={{ fontSize: 48 }}>{MOOD_CONFIG[todayEntry.mood].emoji}</Text>
                <View style={{ marginLeft: 16, flex: 1 }}>
                  <Text style={[Typography.h3(bigTextMode), { color: MOOD_CONFIG[todayEntry.mood].color }]}>
                    {MOOD_CONFIG[todayEntry.mood].label}
                  </Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginTop: 2 }]}>
                    Score: {todayEntry.intensity}/10
                  </Text>
                  {todayEntry.emotions.length > 0 && (
                    <View style={styles.emotionRow}>
                      {todayEntry.emotions.slice(0, 4).map(e => (
                        <Text key={e.name} style={{ fontSize: 16 }}>{e.emoji}</Text>
                      ))}
                    </View>
                  )}
                  {todayEntry.activities.length > 0 && (
                    <View style={styles.emotionRow}>
                      {todayEntry.activities.slice(0, 4).map(a => (
                        <View key={a.name} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 8 }}>
                          <Ionicons name={a.icon as any} size={14} color={colors.textMuted} />
                          {a.count && a.count > 1 ? <Text style={{ fontSize: 10, color: colors.textMuted, marginLeft: 2 }}>{a.count}x</Text> : null}
                        </View>
                      ))}
                    </View>
                  )}
                  <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="water" size={14} color="#03A9F4" />
                      <Text style={{ fontSize: 11, color: colors.textSecondary, marginLeft: 2 }}>{todayEntry.hydration} gls</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="flash" size={14} color="#FFD740" />
                      <Text style={{ fontSize: 11, color: colors.textSecondary, marginLeft: 2 }}>Prod: {todayEntry.productivity}/5</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name="walk" size={14} color="#4CAF50" />
                      <Text style={{ fontSize: 11, color: colors.textSecondary, marginLeft: 2 }}>{todayEntry.steps} steps</Text>
                    </View>
                  </View>
                </View>
              </View>
              {todayEntry.journal ? (
                <View style={[styles.journalPreview, { backgroundColor: colors.background }]}>
                  <Ionicons name="document-text" size={14} color={colors.textMuted} />
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginLeft: 6, flex: 1 }]} numberOfLines={2}>
                    {todayEntry.journal}
                  </Text>
                </View>
              ) : null}
            </View>
          </Animated.View>
        )}

        {/* Mood Entry Form */}
        {showEntry && (
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            {/* Mood Selector */}
            <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginBottom: Spacing.xl, textAlign: 'center' }]}>HOW ARE YOU FEELING?</Text>
              <View style={styles.moodGrid}>
                {MOODS.map(m => {
                  const cfg = MOOD_CONFIG[m];
                  const isSelected = selectedMood === m;
                  return (
                    <Pressable
                      key={m}
                      style={[styles.moodOption, isSelected && { backgroundColor: cfg.color + '18', borderColor: cfg.color, borderWidth: 2 }]}
                      onPress={() => setSelectedMood(m)}
                    >
                      <Text style={{ fontSize: isSelected ? 30 : 24 }}>{cfg.emoji}</Text>
                      <Text style={[{ fontSize: 10, color: isSelected ? cfg.color : colors.textMuted, fontWeight: isSelected ? '700' : '400', marginTop: 2 }]}>
                        {cfg.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Emotion Tags */}
            {selectedMood && (
              <Animated.View entering={FadeInDown.delay(150).springify()}>
                <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
                  <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginBottom: Spacing.xl, textAlign: 'center' }]}>EMOTIONS</Text>
                  <View style={styles.tagGrid}>
                    {EMOTION_TAGS.map(tag => {
                      const isSelected = selectedEmotions.some(e => e.name === tag.name);
                      return (
                        <Pressable
                          key={tag.name}
                          style={[styles.tag, {
                            backgroundColor: isSelected ? Colors.primary + '15' : colors.background,
                            borderColor: isSelected ? Colors.primary : colors.cardBorder,
                          }]}
                          onPress={() => toggleEmotion(tag)}
                        >
                          <Text style={{ fontSize: 14 }}>{tag.emoji}</Text>
                          <Text style={[{ fontSize: 11, color: isSelected ? Colors.primary : colors.textSecondary, fontWeight: isSelected ? '600' : '400', marginLeft: 4 }]}>
                            {tag.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Activities */}
            {selectedMood && (
              <Animated.View entering={FadeInDown.delay(200).springify()}>
                <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
                  <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginBottom: Spacing.xl, textAlign: 'center' }]}>ACTIVITIES TODAY</Text>
                  <View style={styles.tagGrid}>
                    {ACTIVITY_TAGS.map(tag => {
                      const selected = selectedActivities.find(a => a.name === tag.name);
                      const isSelected = !!selected;
                      return (
                        <Pressable
                          key={tag.name}
                          style={[styles.tag, {
                            backgroundColor: isSelected ? Colors.accent + '15' : colors.background,
                            borderColor: isSelected ? Colors.accent : colors.cardBorder,
                          }]}
                          onPress={() => toggleActivity(tag)}
                        >
                          <Ionicons name={tag.icon as any} size={14} color={isSelected ? Colors.accent : colors.textMuted} />
                          <Text style={[{ fontSize: 11, color: isSelected ? Colors.accent : colors.textSecondary, fontWeight: isSelected ? '600' : '400', marginLeft: 4 }]}>
                            {tag.name}
                            {isSelected && selected.count && selected.count > 1 ? ` (${selected.count}x)` : ''}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Quick Ratings */}
            {selectedMood && (
              <Animated.View entering={FadeInDown.delay(250).springify()}>
                <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
                  <View style={styles.ratingSection}>
                    <RatingRow label="Sleep Quality" value={sleepQuality} onChange={setSleepQuality} icon="moon" colors={colors} bigText={bigTextMode} accentColor="#7C4DFF" />
                    <View style={[styles.divider, { backgroundColor: colors.divider }]} />
                    <RatingRow label="Energy Level" value={energyLevel} onChange={setEnergyLevel} icon="flash" colors={colors} bigText={bigTextMode} accentColor="#FFD740" />
                    <View style={[styles.divider, { backgroundColor: colors.divider }]} />
                    <RatingRow label="Productivity" value={productivity} onChange={setProductivity} icon="briefcase" colors={colors} bigText={bigTextMode} accentColor="#4CAF50" />
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Hydration & Symptoms */}
            {selectedMood && (
              <Animated.View entering={FadeInDown.delay(270).springify()}>
                <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
                  <View style={styles.hydrationHeader}>
                    <Ionicons name="water" size={20} color="#03A9F4" />
                    <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, marginLeft: 8, flex: 1 }]}>Water Intake (Glasses)</Text>
                    <View style={styles.hydrationControls}>
                      <Pressable onPress={() => setHydration(Math.max(0, hydration - 1))} style={styles.hydBtn}><Ionicons name="remove" size={18} color={colors.text} /></Pressable>
                      <Text style={[Typography.h3(bigTextMode), { color: colors.text, width: 30, textAlign: 'center' }]}>{hydration}</Text>
                      <Pressable onPress={() => setHydration(hydration + 1)} style={styles.hydBtn}><Ionicons name="add" size={18} color={colors.text} /></Pressable>
                    </View>
                  </View>

                  <View style={[styles.divider, { backgroundColor: colors.divider, marginVertical: Spacing.md }]} />

                  <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginBottom: 12 }]}>PHYSICAL SYMPTOMS</Text>
                  <View style={styles.tagGrid}>
                    {['Headache', 'Severe Headache', 'Chest Pain', 'Back Pain', 'Fatigue', 'Dizziness', 'Muscle Tension', 'Nausea'].map(sym => {
                      const isSel = selectedSymptoms.includes(sym);
                      return (
                        <Pressable
                          key={sym}
                          style={[styles.tag, {
                            backgroundColor: isSel ? Colors.healthRed + '15' : colors.background,
                            borderColor: isSel ? Colors.healthRed : colors.cardBorder,
                          }]}
                          onPress={() => setSelectedSymptoms(prev => isSel ? prev.filter(s => s !== sym) : [...prev, sym])}
                        >
                          <Text style={[{ fontSize: 11, color: isSel ? Colors.healthRed : colors.textSecondary, fontWeight: isSel ? '600' : '400' }]}>
                            {sym}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Vitals & Environment */}
            {selectedMood && (
              <Animated.View entering={FadeInDown.delay(290).springify()}>
                <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
                  <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginBottom: 16, textAlign: 'center' }]}>VITAL SIGNALS & ENVIRONMENT</Text>
                  
                  <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Steps"
                        placeholder="e.g. 5000"
                        value={steps}
                        onChangeText={setSteps}
                        keyboardType="number-pad"
                        icon="walk"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Heart Rate"
                        placeholder="e.g. 72"
                        value={heartRate}
                        onChangeText={setHeartRate}
                        keyboardType="number-pad"
                        icon="heart"
                      />
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Sunlight (min)"
                        placeholder="e.g. 30"
                        value={sunlight}
                        onChangeText={setSunlight}
                        keyboardType="number-pad"
                        icon="sunny"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Screen Time (hr)"
                        placeholder="e.g. 4"
                        value={screenTime}
                        onChangeText={setScreenTime}
                        keyboardType="number-pad"
                        icon="phone-portrait"
                      />
                    </View>
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Nutrition & Social */}
            {selectedMood && (
              <Animated.View entering={FadeInDown.delay(300).springify()}>
                <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
                  <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginBottom: 12 }]}>NUTRITION & SOCIAL</Text>
                  
                  <View style={{ marginBottom: 16 }}>
                    <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary, marginBottom: 8 }]}>Nutrition Quality</Text>
                    <View style={styles.tagGrid}>
                      {[
                        { id: 'junk', label: 'Junk Food', color: '#F44336' },
                        { id: 'balanced', label: 'Balanced', color: '#FF9800' },
                        { id: 'healthy', label: 'Very Healthy', color: '#4CAF50' }
                      ].map(item => (
                        <Pressable
                          key={item.id}
                          style={[styles.tag, {
                            backgroundColor: nutrition === item.id ? item.color + '20' : colors.background,
                            borderColor: nutrition === item.id ? item.color : colors.cardBorder,
                          }]}
                          onPress={() => setNutrition(item.id as any)}
                        >
                          <Text style={[{ fontSize: 11, color: nutrition === item.id ? item.color : colors.textSecondary, fontWeight: nutrition === item.id ? '600' : '400' }]}>
                            {item.label}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>

                  <View>
                    <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary, marginBottom: 8 }]}>Social Interaction</Text>
                    <View style={styles.tagGrid}>
                      {[
                        { id: 'isolated', label: 'Isolated', color: '#9E9E9E' },
                        { id: 'moderate', label: 'Moderate', color: '#2196F3' },
                        { id: 'very_social', label: 'Very Social', color: '#E91E63' }
                      ].map(item => (
                        <Pressable
                          key={item.id}
                          style={[styles.tag, {
                            backgroundColor: socialInteraction === item.id ? item.color + '20' : colors.background,
                            borderColor: socialInteraction === item.id ? item.color : colors.cardBorder,
                          }]}
                          onPress={() => setSocialInteraction(item.id as any)}
                        >
                          <Text style={[{ fontSize: 11, color: socialInteraction === item.id ? item.color : colors.textSecondary, fontWeight: socialInteraction === item.id ? '600' : '400' }]}>
                            {item.label}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Caffeine & Mindfulness Tracking */}
            {selectedMood && (
              <Animated.View entering={FadeInDown.delay(310).springify()}>
                <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
                  <View style={styles.hydrationHeader}>
                    <Ionicons name="cafe" size={20} color="#795548" />
                    <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, marginLeft: 8, flex: 1 }]}>Caffeine Intake (Cups)</Text>
                    <View style={styles.hydrationControls}>
                      <Pressable onPress={() => setCaffeine(Math.max(0, caffeine - 1))} style={styles.hydBtn}><Ionicons name="remove" size={18} color={colors.text} /></Pressable>
                      <Text style={[Typography.h3(bigTextMode), { color: colors.text, width: 30, textAlign: 'center' }]}>{caffeine}</Text>
                      <Pressable onPress={() => setCaffeine(caffeine + 1)} style={styles.hydBtn}><Ionicons name="add" size={18} color={colors.text} /></Pressable>
                    </View>
                  </View>

                  <View style={[styles.divider, { backgroundColor: colors.divider, marginVertical: Spacing.md }]} />

                  <View style={styles.hydrationHeader}>
                    <Ionicons name="leaf" size={20} color="#4CAF50" />
                    <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, marginLeft: 8, flex: 1 }]}>Mindfulness (Minutes)</Text>
                    <View style={styles.hydrationControls}>
                      <Pressable onPress={() => setMindfulness(Math.max(0, mindfulness - 5))} style={styles.hydBtn}><Ionicons name="remove" size={18} color={colors.text} /></Pressable>
                      <Text style={[Typography.h3(bigTextMode), { color: colors.text, width: 30, textAlign: 'center' }]}>{mindfulness}</Text>
                      <Pressable onPress={() => setMindfulness(mindfulness + 5)} style={styles.hydBtn}><Ionicons name="add" size={18} color={colors.text} /></Pressable>
                    </View>
                  </View>
                </View>
              </Animated.View>
            )}

            {/* Emergency Support Card */}
            {isEmergency && (
              <Animated.View entering={FadeInUp.springify()}>
                <LinearGradient
                  colors={['#FF5252', '#D32F2F']}
                  style={[styles.bentoCard, { marginTop: Spacing.md, padding: Spacing.md }]}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                    <Ionicons name="warning" size={24} color="#FFF" />
                    <Text style={[Typography.h3(bigTextMode), { color: '#FFF', marginLeft: 12 }]}>Medical Assistance</Text>
                  </View>
                  <Text style={[Typography.bodySmall(bigTextMode), { color: '#FFEBEB', marginBottom: 16 }]}>
                    Your symptoms or mood indicate a potential emergency. Please reach out for professional help immediately.
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <Pressable 
                      style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', padding: 12, borderRadius: 12, alignItems: 'center' }}
                      onPress={() => router.push('/nearby-hospitals')}
                    >
                      <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Find Hospital</Text>
                    </Pressable>
                    <Pressable 
                      style={{ flex: 1, backgroundColor: '#FFF', padding: 12, borderRadius: 12, alignItems: 'center' }}
                      onPress={() => {/* In real app, call emergency services or contact */}}
                    >
                      <Text style={{ color: '#D32F2F', fontWeight: 'bold' }}>Contact Doctor</Text>
                    </Pressable>
                  </View>
                </LinearGradient>
              </Animated.View>
            )}

            {/* Journal */}
            {selectedMood && (
              <Animated.View entering={FadeInDown.delay(300).springify()}>
                <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
                  <AppInput
                    placeholder="How was your day? What's on your mind..."
                    value={journal}
                    onChangeText={setJournal}
                    multiline
                    numberOfLines={4}
                    containerStyle={{ marginTop: Spacing.sm }}
                  />
                </View>
              </Animated.View>
            )}

            {/* Save Button */}
            {selectedMood && (
              <Animated.View entering={FadeInUp.delay(350).springify()} style={{ marginTop: Spacing.lg }}>
                <Pressable onPress={handleSave}>
                  <LinearGradient
                    colors={[MOOD_CONFIG[selectedMood].color, Colors.primary]}
                    style={styles.saveBtn}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Ionicons name="checkmark-circle" size={22} color="#FFF" />
                    <Text style={styles.saveBtnText}>Save Today's Mood</Text>
                  </LinearGradient>
                </Pressable>
              </Animated.View>
            )}
          </Animated.View>
        )}

        {/* Weekly Mood Chart */}
        <Animated.View entering={FadeInDown.delay(showEntry ? 400 : 200).springify()}>
          <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.lg }]}>
            <View style={styles.sectionHeader}>
              <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, flex: 1, textAlign: 'center', marginBottom: Spacing.md }]}>WEEKLY MOOD</Text>
              <View style={[styles.avgBadge, { backgroundColor: Colors.primary + '12' }]}>
                <Text style={{ color: Colors.primary, fontSize: 12, fontWeight: '700' }}>Avg: {avgScore}/10</Text>
              </View>
            </View>
            <View style={styles.chartRow}>
              {weeklyData.map((d, i) => {
                const barH = d.score > 0 ? (d.score / 10) * 100 : 4;
                return (
                  <Animated.View key={i} entering={FadeInUp.delay(300 + i * 60).springify()} style={styles.chartCol}>
                    <View style={styles.barContainer}>
                      {d.mood && <Text style={{ fontSize: 14, marginBottom: 4 }}>{MOOD_CONFIG[d.mood].emoji}</Text>}
                      <View style={[styles.bar, { height: barH, backgroundColor: d.color }]} />
                    </View>
                    <Text style={[styles.dayLabel, {
                      color: i === 6 ? Colors.primary : colors.textMuted,
                      fontWeight: i === 6 ? '700' : '400',
                    }]}>
                      {d.day}
                    </Text>
                  </Animated.View>
                );
              })}
            </View>
          </View>
        </Animated.View>

        {/* Stats Row */}
        <Animated.View entering={FadeInDown.delay(showEntry ? 500 : 300).springify()}>
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <Ionicons name="flame" size={22} color="#FF6B6B" />
              <Text style={[Typography.h3(bigTextMode), { color: colors.text, marginTop: 4 }]}>{streak}</Text>
              <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Day Streak</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <Ionicons name="stats-chart" size={22} color={Colors.primary} />
              <Text style={[Typography.h3(bigTextMode), { color: colors.text, marginTop: 4 }]}>{avgScore}</Text>
              <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Avg Score</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <Ionicons name="calendar" size={22} color={Colors.accent} />
              <Text style={[Typography.h3(bigTextMode), { color: colors.text, marginTop: 4 }]}>{entries.length}</Text>
              <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Entries</Text>
            </View>
          </View>
        </Animated.View>

        {/* Top Emotions */}
        {topEmotions.length > 0 && (
          <Animated.View entering={FadeInDown.delay(showEntry ? 600 : 400).springify()}>
            <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder, marginTop: Spacing.md }]}>
              <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginBottom: Spacing.lg, textAlign: 'center' }]}>TOP EMOTIONS THIS WEEK</Text>
              {topEmotions.map((em, i) => (
                <View key={em.name} style={styles.emotionListItem}>
                  <Text style={{ fontSize: 20 }}>{em.emoji}</Text>
                  <Text style={[Typography.body(bigTextMode), { color: colors.text, flex: 1, marginLeft: 10 }]}>{em.name}</Text>
                  <View style={styles.emotionBar}>
                    <View style={[styles.emotionBarFill, { width: `${(em.count / 7) * 100}%`, backgroundColor: Colors.primary }]} />
                  </View>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted, marginLeft: 8 }]}>{em.count}x</Text>
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        {/* AI Insights */}
        <Animated.View entering={FadeInDown.delay(showEntry ? 700 : 500).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.lg, marginBottom: Spacing.lg, textAlign: 'center' }]}>🤖 AI INSIGHTS</Text>
          {insights.map((insight, i) => (
            <Animated.View key={i} entering={FadeInRight.delay(600 + i * 100).springify()}>
              <View style={[styles.insightCard, {
                backgroundColor: colors.surface,
                borderColor: colors.cardBorder,
                borderLeftColor: insight.type === 'positive' ? Colors.healthGreen : insight.type === 'warning' ? Colors.healthOrange : Colors.primary,
                borderLeftWidth: 3,
              }]}>
                <View style={[styles.insightIcon, {
                  backgroundColor: (insight.type === 'positive' ? Colors.healthGreen : insight.type === 'warning' ? Colors.healthOrange : Colors.primary) + '15',
                }]}>
                  <Ionicons
                    name={insight.icon as any}
                    size={18}
                    color={insight.type === 'positive' ? Colors.healthGreen : insight.type === 'warning' ? Colors.healthOrange : Colors.primary}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '700' }]}>{insight.title}</Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginTop: 2 }]}>{insight.message}</Text>
                </View>
              </View>
            </Animated.View>
          ))}
        </Animated.View>

        {/* Recent Journal Entries */}
        <Animated.View entering={FadeInDown.delay(showEntry ? 800 : 600).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.lg, marginBottom: Spacing.lg, textAlign: 'center' }]}>📔 RECENT ENTRIES</Text>
          {entries.slice(-5).reverse().map((entry, i) => (
            <View key={entry.id} style={[styles.recentEntry, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={styles.recentHeader}>
                <Text style={{ fontSize: 24 }}>{MOOD_CONFIG[entry.mood].emoji}</Text>
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '600' }]}>
                    {MOOD_CONFIG[entry.mood].label}
                  </Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>
                    {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  </Text>
                </View>
                <View style={[styles.scorePill, { backgroundColor: MOOD_CONFIG[entry.mood].color + '18' }]}>
                  <Text style={{ color: MOOD_CONFIG[entry.mood].color, fontSize: 12, fontWeight: '700' }}>{entry.intensity}/10</Text>
                </View>
              </View>
              {entry.journal ? (
                <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginTop: 6 }]} numberOfLines={2}>{entry.journal}</Text>
              ) : null}
              {(entry.emotions.length > 0 || entry.activities.length > 0) && (
                <View style={styles.recentEmotions}>
                  {entry.emotions.map(e => <Text key={e.name} style={{ fontSize: 12 }}>{e.emoji}</Text>)}
                  {entry.activities.map(a => (
                    <View key={a.name} style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Ionicons name={a.icon as any} size={12} color={colors.textMuted} />
                      {a.count && a.count > 1 ? <Text style={{ fontSize: 9, color: colors.textMuted, marginLeft: 1 }}>{a.count}</Text> : null}
                    </View>
                  ))}
                </View>
              )}
            </View>
          ))}
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Activity Detail Modal */}
      <Modal
        visible={!!editingActivity}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingActivity(null)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={styles.modalHeader}>
                <Ionicons name={editingActivity?.icon as any} size={24} color={Colors.accent} />
                <Text style={[Typography.h3(bigTextMode), { color: colors.text, marginLeft: 12 }]}>
                  {editingActivity?.name || ''}
                </Text>
              </View>

              <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary, marginTop: 12, textAlign: 'center' }]}>
                How many times did you do this today?
              </Text>

              <View style={styles.counterRow}>
                <Pressable
                  style={[styles.counterBtn, { backgroundColor: colors.background, borderColor: colors.cardBorder }]}
                  onPress={() => setTempCount(Math.max(1, (parseInt(tempCount) || 1) - 1).toString())}
                >
                  <Ionicons name="remove" size={20} color={colors.text} />
                </Pressable>
                
                <AppInput
                  value={tempCount}
                  onChangeText={setTempCount}
                  keyboardType="number-pad"
                  textAlign="center"
                  style={{ fontSize: 22, fontWeight: '800' }}
                  containerStyle={{ width: 80, marginBottom: 0 }}
                />

                <Pressable
                  style={[styles.counterBtn, { backgroundColor: colors.background, borderColor: colors.cardBorder }]}
                  onPress={() => setTempCount(((parseInt(tempCount) || 0) + 1).toString())}
                >
                  <Ionicons name="add" size={20} color={colors.text} />
                </Pressable>
              </View>

              <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: 16, textAlign: 'center' }]}>DURATION</Text>
              <View style={styles.durationRow}>
                {['15', '30', '45', '60', '120'].map(mins => (
                  <Pressable
                    key={mins}
                    style={[
                      styles.durationChip,
                      { 
                        backgroundColor: tempDuration === mins ? Colors.primary : colors.background, 
                        borderColor: tempDuration === mins ? Colors.primary : colors.cardBorder 
                      }
                    ]}
                    onPress={() => setTempDuration(mins)}
                  >
                    <Text style={{ color: tempDuration === mins ? '#FFF' : colors.textSecondary, fontSize: 12, fontWeight: '700' }}>
                      {parseInt(mins) >= 60 ? `${parseInt(mins)/60}h` : `${mins}m`}
                    </Text>
                  </Pressable>
                ))}
              </View>

                <AppInput
                  label="Add Notes (Important)"
                  placeholder="Deeply analysis of your activity..."
                  value={tempNote}
                  onChangeText={setTempNote}
                  multiline
                  numberOfLines={3}
                />

              <View style={styles.modalFooter}>
                <Pressable
                  style={[styles.removeBtn, { borderColor: Colors.healthRed }]}
                  onPress={() => editingActivity && removeActivity(editingActivity.name)}
                >
                  <Text style={{ color: Colors.healthRed, fontWeight: '600' }}>Remove</Text>
                </Pressable>
                
                <Pressable
                  style={[styles.confirmBtn, { backgroundColor: Colors.accent }]}
                  onPress={saveActivityDetail}
                >
                  <Text style={{ color: '#FFF', fontWeight: '700' }}>Confirm</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Emotion Detail Modal */}
      <Modal
        visible={!!editingEmotion}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingEmotion(null)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalContent}
          >
            <View style={[styles.modalCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={styles.modalHeader}>
                <Text style={{ fontSize: 32 }}>{editingEmotion?.emoji}</Text>
                <Text style={[Typography.h3(bigTextMode), { color: colors.text, marginLeft: 12 }]}>
                  {editingEmotion?.name}
                </Text>
              </View>

              <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary, marginTop: 12, textAlign: 'center' }]}>
                Why do you feel this way?
              </Text>

                <AppInput
                  label="Deep Analysis (Important)"
                  placeholder="Tell us more about how you're feeling deeply..."
                  value={emotionNote}
                  onChangeText={setEmotionNote}
                  multiline
                  numberOfLines={4}
                />

              <View style={styles.modalFooter}>
                <Pressable
                  style={[styles.removeBtn, { borderColor: Colors.healthRed }]}
                  onPress={() => editingEmotion && removeEmotion(editingEmotion.name)}
                >
                  <Text style={{ color: Colors.healthRed, fontWeight: '600' }}>Remove</Text>
                </Pressable>
                
                <Pressable
                  style={[styles.confirmBtn, { backgroundColor: Colors.primary }]}
                  onPress={saveEmotionDetail}
                >
                  <Text style={{ color: '#FFF', fontWeight: '700' }}>Confirm</Text>
                </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

function RatingRow({ label, value, onChange, icon, colors, bigText, accentColor }: any) {
  return (
    <View style={styles.ratingRow}>
      <View style={styles.ratingLabel}>
        <Ionicons name={icon} size={18} color={accentColor} />
        <Text style={[Typography.bodySmall(bigText), { color: colors.text, marginLeft: 8 }]}>{label}</Text>
      </View>
      <View style={styles.ratingDots}>
        {[1, 2, 3, 4, 5].map(n => (
          <Pressable key={n} onPress={() => onChange(n)}>
            <View style={[styles.ratingDot, {
              backgroundColor: n <= value ? accentColor : colors.divider,
              width: n <= value ? 28 : 24,
              height: n <= value ? 28 : 24,
              borderRadius: n <= value ? 14 : 12,
            }]}>
              {n <= value && <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800' }}>{n}</Text>}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  entryToggle: { width: 40, height: 40, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center' },
  bentoCard: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg },
  todayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  todayContent: { flexDirection: 'row', alignItems: 'center' },
  emotionRow: { flexDirection: 'row', gap: 4, marginTop: 6 },
  journalPreview: { flexDirection: 'row', alignItems: 'flex-start', padding: Spacing.md, borderRadius: BorderRadius.lg, marginTop: Spacing.md },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  moodOption: { width: (width - 80) / 4 - 8, alignItems: 'center', paddingVertical: 10, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: 'transparent' },
  tagGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 6, borderRadius: BorderRadius.full, borderWidth: 1 },
  ratingSection: {},
  ratingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  ratingLabel: { flexDirection: 'row', alignItems: 'center' },
  ratingDots: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  ratingDot: { alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, marginVertical: 4 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: Spacing.base, borderRadius: BorderRadius.lg },
  saveBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16, marginLeft: 8 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  avgBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  chartRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 140 },
  chartCol: { alignItems: 'center', flex: 1 },
  barContainer: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: 20, borderRadius: 10, minHeight: 4 },
  dayLabel: { fontSize: 11, marginTop: 6 },
  statsRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.md },
  statCard: { flex: 1, alignItems: 'center', padding: Spacing.base, borderRadius: BorderRadius.xl, borderWidth: 1 },
  emotionListItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  emotionBar: { width: 60, height: 6, borderRadius: 3, backgroundColor: '#E0E0E0', overflow: 'hidden' },
  emotionBarFill: { height: '100%', borderRadius: 3 },
  insightCard: { flexDirection: 'row', alignItems: 'flex-start', padding: Spacing.base, borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.sm },
  insightIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  recentEntry: { padding: Spacing.base, borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.sm },
  recentHeader: { flexDirection: 'row', alignItems: 'center' },
  scorePill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  recentEmotions: { flexDirection: 'row', gap: 4, marginTop: 6 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', alignItems: 'center' },
  modalCard: { width: '100%', borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg, alignItems: 'center' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  counterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginVertical: 12, gap: 20 },
  counterBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  modalFooter: { flexDirection: 'row', gap: 12, width: '100%', marginTop: 14 },
  removeBtn: { flex: 1, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  confirmBtn: { flex: 2, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  durationRow: { flexDirection: 'row', gap: 8, marginTop: 8, marginBottom: 4, width: '100%', justifyContent: 'center' },
  durationChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 1, minWidth: 46, alignItems: 'center' },
  hydrationHeader: { flexDirection: 'row', alignItems: 'center' },
  hydrationControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hydBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E0E0E0' },
});
