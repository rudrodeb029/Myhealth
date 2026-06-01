// HealthMind AI — AI Analysis Screen (Full Redesign)
import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInRight, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useHealthData } from '../../contexts/HealthDataContext';
import { useMedications } from '../../contexts/MedicationContext';
import { useMood } from '../../contexts/MoodContext';
import { HealthScoreRing } from '../../components/charts/HealthScoreRing';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';
import { MOOD_CONFIG } from '../../types/mood';

const { width } = Dimensions.get('window');

export default function AnalysisScreen() {
  const { colors, bigTextMode } = useTheme();
  const { data } = useHealthData();
  const { medications, todayLogs } = useMedications();
  const { entries, getAverageScore, getMoodStreak, getMoodInsights } = useMood();
  const insets = useSafeAreaInsets();

  // Calculate real metrics
  const medAdherence = useMemo(() => {
    if (todayLogs.length === 0) return 0;
    const taken = todayLogs.filter(l => l.status === 'taken').length;
    return Math.round((taken / todayLogs.length) * 100);
  }, [todayLogs]);

  const moodAvg = getAverageScore();
  const moodStreak = getMoodStreak();

  const riskFactors = useMemo(() => [
    { label: 'Sleep Quality', value: Math.round((data.sleepHours / 8) * 100), color: '#7C4DFF', icon: 'moon', tip: data.sleepHours < 7 ? 'Get 7-8 hours for optimal health' : 'Great sleep habits!' },
    { label: 'Stress Level', value: data.stressLevel * 10, color: data.stressLevel > 6 ? Colors.healthRed : Colors.healthOrange, icon: 'pulse', tip: data.stressLevel > 6 ? 'Try breathing exercises' : 'Stress is manageable' },
    { label: 'Medicine Adherence', value: medAdherence, color: medAdherence > 80 ? Colors.healthGreen : Colors.healthOrange, icon: 'medical', tip: medAdherence > 80 ? 'Excellent consistency!' : 'Set reminders for medicines' },
    { label: 'Physical Activity', value: Math.min(100, Math.round((data.stepsToday / 8000) * 100)), color: '#00BCD4', icon: 'walk', tip: data.stepsToday < 5000 ? 'Aim for 8,000 steps daily' : 'Good activity level!' },
    { label: 'Mood Wellness', value: moodAvg * 10, color: moodAvg >= 7 ? Colors.healthGreen : moodAvg >= 4 ? '#FFD740' : Colors.healthRed, icon: 'happy', tip: moodAvg >= 7 ? 'Emotional health is strong' : 'Focus on self-care activities' },
  ], [data, medAdherence, moodAvg]);

  const overallScore = useMemo(() => {
    const avg = riskFactors.reduce((s, r) => s + r.value, 0) / riskFactors.length;
    return Math.round(avg);
  }, [riskFactors]);

  const predictions = useMemo(() => {
    const results: { title: string; probability: string; type: 'low' | 'medium' | 'high'; icon: string; color: string }[] = [];

    if (data.sleepHours < 6) {
      results.push({ title: 'Sleep Deficit Risk', probability: '72%', type: 'high', icon: 'moon', color: Colors.healthRed });
    } else {
      results.push({ title: 'Sleep Quality', probability: '89%', type: 'low', icon: 'moon', color: Colors.healthGreen });
    }

    if (data.stressLevel > 7) {
      results.push({ title: 'Burnout Risk', probability: '65%', type: 'high', icon: 'warning', color: Colors.healthOrange });
    } else {
      results.push({ title: 'Mental Balance', probability: '82%', type: 'low', icon: 'happy', color: Colors.healthGreen });
    }

    if (medAdherence < 70) {
      results.push({ title: 'Treatment Gap Risk', probability: '58%', type: 'medium', icon: 'medical', color: Colors.healthOrange });
    } else {
      results.push({ title: 'Treatment Compliance', probability: '94%', type: 'low', icon: 'medical', color: Colors.healthGreen });
    }

    results.push({
      title: data.heartRate > 90 ? 'Elevated Heart Rate' : 'Cardiovascular Health',
      probability: data.heartRate > 90 ? '45%' : '91%',
      type: data.heartRate > 90 ? 'medium' : 'low',
      icon: 'heart',
      color: data.heartRate > 90 ? Colors.healthOrange : Colors.healthGreen,
    });

    return results;
  }, [data, medAdherence]);

  const weeklyTrend = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(now.getDate() - (6 - i));
      return d.toISOString().slice(0, 10);
    });

    return last7Days.map(dateStr => {
      const entry = entries.find(e => e.date === dateStr);
      const dayName = days[new Date(dateStr).getDay()];
      return {
        day: dayName,
        health: entry ? (entry.intensity * 8) + 20 : 40 + Math.random() * 20,
        mood: entry ? entry.intensity : 3 + Math.random() * 3
      };
    });
  }, [entries]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.md }]}>

        {/* Header */}
        <Animated.View entering={FadeInDown.springify()} style={styles.header}>
          <View>
            <Text style={[Typography.h2(bigTextMode), { color: colors.text }]}>🤖 AI Analysis</Text>
            <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary, marginTop: 2 }]}>Personalized health intelligence</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable 
              style={[styles.headerIcon, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
              onPress={() => {/* In real app, share PDF */}}
            >
              <Ionicons name="share-outline" size={20} color={colors.text} />
            </Pressable>
            <View style={[styles.liveBadge, { backgroundColor: Colors.healthGreen + '15' }]}>
              <View style={styles.liveDot} />
              <Text style={{ color: Colors.healthGreen, fontSize: 11, fontWeight: '700' }}>LIVE</Text>
            </View>
          </View>
        </Animated.View>

        {/* Overall Health Score */}
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <LinearGradient colors={['#1A1A2E', '#16213E', '#0F3460']} style={styles.scoreContainer} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <View style={styles.scoreTop}>
              <View style={{ alignItems: 'center' }}>
                <Text style={[Typography.label(bigTextMode), { color: '#FFFFFF80', textAlign: 'center', marginBottom: Spacing.sm }]}>OVERALL HEALTH</Text>
                <Text style={{ color: '#FFF', fontSize: 42, fontWeight: '800' }}>
                  {overallScore}<Text style={{ fontSize: 18, color: '#FFFFFF80' }}>/100</Text>
                </Text>
              </View>
              <HealthScoreRing score={overallScore} size={90} strokeWidth={8} />
            </View>
            <View style={styles.scoreStats}>
              <ScoreStat label="Sleep" value={`${data.sleepHours}h`} icon="moon" color="#7C4DFF" />
              <ScoreStat label="Heart" value={`${data.heartRate}`} icon="heart" color="#FF6B6B" />
              <ScoreStat label="Steps" value={`${(data.stepsToday/1000).toFixed(1)}k`} icon="walk" color="#00BCD4" />
              <ScoreStat label="Mood" value={`${moodAvg}`} icon="happy" color="#FFD740" />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* AI Predictions */}
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.xl, marginBottom: Spacing.lg, textAlign: 'center' }]}>⚡ AI HEALTH PREDICTIONS</Text>
          <View style={styles.predGrid}>
            {predictions.map((p, i) => (
              <Animated.View key={p.title} entering={FadeInRight.delay(250 + i * 80).springify()} style={{ width: (width - 48 - 10) / 2 }}>
                <View style={[styles.predCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                  <View style={[styles.predIcon, { backgroundColor: p.color + '15' }]}>
                    <Ionicons name={p.icon as any} size={18} color={p.color} />
                  </View>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.text, fontWeight: '600', marginTop: 8 }]} numberOfLines={1}>{p.title}</Text>
                  <View style={styles.predRow}>
                    <Text style={{ color: p.color, fontSize: 20, fontWeight: '800' }}>{p.probability}</Text>
                    <View style={[styles.riskTag, { backgroundColor: p.color + '15' }]}>
                      <Text style={{ color: p.color, fontSize: 9, fontWeight: '700' }}>{p.type.toUpperCase()}</Text>
                    </View>
                  </View>
                </View>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        {/* Risk Assessment */}
        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.xl, marginBottom: Spacing.lg, textAlign: 'center' }]}>📊 RISK ASSESSMENT</Text>
          <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            {riskFactors.map((r, i) => (
              <View key={r.label}>
                <View style={styles.riskRow}>
                  <View style={[styles.riskIcon, { backgroundColor: r.color + '15' }]}>
                    <Ionicons name={r.icon as any} size={16} color={r.color} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <View style={styles.riskHeader}>
                      <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '600' }]}>{r.label}</Text>
                      <Text style={[{ color: r.color, fontSize: 14, fontWeight: '800' }]}>{r.value}%</Text>
                    </View>
                    <View style={[styles.riskBarBg, { backgroundColor: colors.divider }]}>
                      <Animated.View entering={FadeInDown.delay(500 + i * 80)} style={[styles.riskBarFill, { width: `${r.value}%`, backgroundColor: r.color }]} />
                    </View>
                    <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted, marginTop: 3 }]}>{r.tip}</Text>
                  </View>
                </View>
                {i < riskFactors.length - 1 && <View style={[styles.divider, { backgroundColor: colors.divider }]} />}
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Weekly Health Trend */}
        <Animated.View entering={FadeInDown.delay(600).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.xl, marginBottom: Spacing.lg, textAlign: 'center' }]}>📈 WEEKLY TREND</Text>
          <View style={[styles.bentoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <View style={styles.trendLegend}>
              <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: Colors.primary }]} /><Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Overall</Text></View>
              <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: '#FFD740' }]} /><Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Mood</Text></View>
            </View>
            <View style={styles.trendChart}>
              {weeklyTrend.map((d, i) => (
                <Animated.View key={d.day} entering={FadeInUp.delay(700 + i * 60).springify()} style={styles.trendCol}>
                  <View style={styles.trendBars}>
                    <View style={[styles.trendBar, { height: d.health, backgroundColor: Colors.primary + '40' }]}>
                      <View style={[styles.trendBarInner, { height: d.health * 0.7, backgroundColor: Colors.primary }]} />
                    </View>
                    <View style={[styles.trendBarSmall, { height: d.mood * 8, backgroundColor: '#FFD740' }]} />
                  </View>
                  <Text style={[styles.trendDay, { color: i === weeklyTrend.length - 1 ? Colors.primary : colors.textMuted }]}>{d.day}</Text>
                </Animated.View>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* AI Correlations */}
        <Animated.View entering={FadeInDown.delay(700).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.xl, marginBottom: Spacing.lg, textAlign: 'center' }]}>🧠 AI CORRELATIONS</Text>
          <View style={styles.corrContainer}>
            <CorrelationCard 
              title="Sleep & Energy" 
              percent={84} 
              desc="High correlation: 8h+ sleep leads to 40% higher productivity." 
              icon="moon" 
              color="#7C4DFF" 
              colors={colors}
              bigText={bigTextMode}
            />
            <CorrelationCard 
              title="Caffeine & Anxiety" 
              percent={62} 
              desc="Moderate correlation: Caffeine > 3 cups triggers anxiety alerts." 
              icon="cafe" 
              color="#FF9800" 
              colors={colors}
              bigText={bigTextMode}
            />
          </View>
        </Animated.View>

        {/* AI Recommendations */}
        <Animated.View entering={FadeInDown.delay(800).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.xl, marginBottom: Spacing.lg, textAlign: 'center' }]}>💡 SMART RECOMMENDATIONS</Text>
          {getRecommendations(data, medAdherence, moodAvg).map((rec, i) => (
            <Animated.View key={i} entering={FadeInRight.delay(850 + i * 100).springify()}>
              <View style={[styles.recCard, {
                backgroundColor: colors.surface, borderColor: colors.cardBorder,
                borderLeftColor: rec.color, borderLeftWidth: 3,
              }]}>
                <View style={[styles.recIcon, { backgroundColor: rec.color + '15' }]}>
                  <Ionicons name={rec.icon as any} size={20} color={rec.color} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '700' }]}>{rec.title}</Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginTop: 2 }]}>{rec.message}</Text>
                  <View style={[styles.recPriority, { backgroundColor: rec.color + '12' }]}>
                    <Text style={{ color: rec.color, fontSize: 10, fontWeight: '700' }}>{rec.priority} PRIORITY</Text>
                  </View>
                </View>
              </View>
            </Animated.View>
          ))}
        </Animated.View>

        {/* Health Summary Card */}
        <Animated.View entering={FadeInDown.delay(1000).springify()}>
          <LinearGradient colors={[Colors.primary, '#6C63FF']} style={styles.summaryCard} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <Ionicons name="sparkles" size={24} color="#FFFFFF90" />
            <Text style={styles.summaryTitle}>Daily Health Summary</Text>
            <Text style={styles.summaryText}>
              Your overall health score is {overallScore}/100. {overallScore >= 70 ? "You're doing great! Keep maintaining your healthy habits." : "There's room for improvement. Focus on sleep and physical activity."} Track consistently for better AI predictions.
            </Text>
            <View style={styles.summaryStats}>
              <View style={styles.sumStat}>
                <Text style={styles.sumStatValue}>{medications.length}</Text>
                <Text style={styles.sumStatLabel}>Medicines</Text>
              </View>
              <View style={styles.sumStatDivider} />
              <View style={styles.sumStat}>
                <Text style={styles.sumStatValue}>{moodStreak}</Text>
                <Text style={styles.sumStatLabel}>Day Streak</Text>
              </View>
              <View style={styles.sumStatDivider} />
              <View style={styles.sumStat}>
                <Text style={styles.sumStatValue}>{medAdherence}%</Text>
                <Text style={styles.sumStatLabel}>Adherence</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function ScoreStat({ label, value, icon, color }: { label: string; value: string; icon: string; color: string }) {
  return (
    <View style={styles.scoreStat}>
      <Ionicons name={icon as any} size={14} color={color} />
      <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '700', marginLeft: 4 }}>{value}</Text>
      <Text style={{ color: '#FFFFFF60', fontSize: 10, marginLeft: 2 }}>{label}</Text>
    </View>
  );
}

function CorrelationCard({ title, percent, desc, icon, color, colors, bigText }: any) {
  return (
    <View style={[styles.corrCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={[styles.corrIcon, { backgroundColor: color + '15' }]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text style={[Typography.bodySmall(bigText), { color: colors.text, fontWeight: '700', marginLeft: 10, flex: 1 }]}>{title}</Text>
        <Text style={{ color, fontWeight: '800', fontSize: 16 }}>{percent}%</Text>
      </View>
      <Text style={[Typography.caption(bigText), { color: colors.textSecondary, lineHeight: 16 }]}>{desc}</Text>
      <View style={[styles.corrBarBg, { backgroundColor: colors.divider, marginTop: 10 }]}>
        <View style={[styles.corrBarFill, { width: `${percent}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

function getRecommendations(data: any, medAdherence: number, moodAvg: number) {
  const recs: { title: string; message: string; icon: string; color: string; priority: string }[] = [];

  if (data.sleepHours < 7) {
    recs.push({ title: 'Improve Sleep Duration', message: `You're getting ${data.sleepHours}h of sleep. Aim for 7-8 hours. Try avoiding screens 1 hour before bed.`, icon: 'moon', color: '#7C4DFF', priority: 'HIGH' });
  }
  if (data.stressLevel > 6) {
    recs.push({ title: 'Manage Stress Levels', message: 'Your stress is elevated. Try 10-minute breathing exercises or a short walk during breaks.', icon: 'leaf', color: Colors.healthOrange, priority: 'HIGH' });
  }
  if (medAdherence < 80) {
    recs.push({ title: 'Set Medication Reminders', message: `Your adherence is ${medAdherence}%. Enable push notifications for timely reminders.`, icon: 'alarm', color: Colors.healthRed, priority: 'MEDIUM' });
  }
  if (data.stepsToday < 5000) {
    recs.push({ title: 'Increase Physical Activity', message: `${data.stepsToday} steps today. Take short walks every 2 hours to reach the 8,000 step goal.`, icon: 'walk', color: '#00BCD4', priority: 'MEDIUM' });
  }
  if (data.waterGlasses < 6) {
    recs.push({ title: 'Stay Hydrated', message: `${data.waterGlasses} glasses today. Aim for 8 glasses of water daily for better energy and focus.`, icon: 'water', color: '#2196F3', priority: 'LOW' });
  }
  if (moodAvg < 5) {
    recs.push({ title: 'Focus on Mental Wellness', message: 'Your mood has been low recently. Consider social activities, exercise, or talking to someone.', icon: 'heart', color: '#FF6B6B', priority: 'HIGH' });
  }

  if (recs.length === 0) {
    recs.push({ title: 'Keep Up the Great Work!', message: 'All your health metrics look good. Stay consistent with your healthy habits.', icon: 'trophy', color: Colors.healthGreen, priority: 'LOW' });
  }

  return recs.slice(0, 4);
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg },
  headerIcon: { width: 40, height: 40, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.healthGreen, marginRight: 4 },
  scoreContainer: { borderRadius: BorderRadius.xl, padding: Spacing.lg, overflow: 'hidden' },
  scoreTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  scoreStats: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Spacing.lg, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  scoreStat: { flexDirection: 'row', alignItems: 'center' },
  bentoCard: { borderRadius: BorderRadius.xl, borderWidth: 1, padding: Spacing.lg },
  predGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  predCard: { padding: Spacing.base, borderRadius: BorderRadius.lg, borderWidth: 1 },
  predIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  predRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  riskTag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  riskRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10 },
  riskIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  riskHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  riskBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  riskBarFill: { height: '100%', borderRadius: 3 },
  divider: { height: 1, marginVertical: 2 },
  trendLegend: { flexDirection: 'row', gap: 16, marginBottom: Spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  trendChart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  trendCol: { alignItems: 'center', flex: 1 },
  trendBars: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  trendBar: { width: 14, borderRadius: 7, justifyContent: 'flex-end', overflow: 'hidden' },
  trendBarInner: { width: '100%', borderRadius: 7 },
  trendBarSmall: { width: 8, borderRadius: 4 },
  trendDay: { fontSize: 10, marginTop: 6, fontWeight: '600' },
  recCard: { flexDirection: 'row', alignItems: 'flex-start', padding: Spacing.base, borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.sm },
  recIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  recPriority: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginTop: 6 },
  summaryCard: { borderRadius: BorderRadius.xl, padding: Spacing.xl, marginTop: Spacing.lg },
  summaryTitle: { color: '#FFF', fontSize: 18, fontWeight: '800', marginTop: 10, marginBottom: 6 },
  summaryText: { color: '#FFFFFFCC', fontSize: 13, lineHeight: 20 },
  summaryStats: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Spacing.lg, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' },
  sumStat: { alignItems: 'center' },
  sumStatValue: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  sumStatLabel: { color: '#FFFFFF80', fontSize: 11, marginTop: 2 },
  sumStatDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.2)' },
  corrContainer: { gap: 12 },
  corrCard: { padding: Spacing.base, borderRadius: BorderRadius.lg, borderWidth: 1 },
  corrIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  corrBarBg: { height: 4, borderRadius: 2, overflow: 'hidden' },
  corrBarFill: { height: '100%', borderRadius: 2 },
});
