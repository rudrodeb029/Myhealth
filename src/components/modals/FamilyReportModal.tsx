import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  Pressable, 
  ScrollView, 
  Dimensions, 
  Image 
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  FadeInDown, 
  FadeInUp, 
  SlideInRight 
} from 'react-native-reanimated';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { Spacing } from '../../theme/spacing';
import { useTheme } from '../../contexts/ThemeContext';
import { FamilyMember } from '../../contexts/FamilyContext';
import { HealthScoreRing } from '../../components/charts/HealthScoreRing';
import { MoodIndicator } from '../../components/common/MoodIndicator';

const { width, height } = Dimensions.get('window');

interface FamilyReportModalProps {
  visible: boolean;
  onClose: () => void;
  member: FamilyMember | null;
}

export const FamilyReportModal: React.FC<FamilyReportModalProps> = ({ visible, onClose, member }) => {
  const { mode, colors } = useTheme();

  if (!member || !member.healthStats) return null;

  const stats = member.healthStats;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        
        <Animated.View 
          entering={FadeInUp.springify()} 
          style={[
            styles.modalContainer, 
            { backgroundColor: mode === 'dark' ? 'rgba(26, 31, 56, 0.95)' : 'rgba(255, 255, 255, 0.95)' }
          ]}
        >
          <BlurView intensity={30} style={StyleSheet.absoluteFill} tint={mode} />
          
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.userInfo}>
              <Image source={{ uri: member.avatar }} style={styles.avatar} />
              <View style={{ marginLeft: 12 }}>
                <Text style={[Typography.h3(false), { color: colors.text }]}>{member.name}</Text>
                <Text style={[Typography.caption(false), { color: colors.textSecondary }]}>{member.relation} • {member.age} years</Text>
              </View>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* Health Score Section */}
            <View style={styles.topRow}>
              <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.scoreCard}>
                <Text style={[Typography.label(false), { color: colors.textSecondary, marginBottom: 12 }]}>HEALTH SCORE</Text>
                <HealthScoreRing score={stats.score} size={100} strokeWidth={8} />
                <Text style={[Typography.h2(false), { color: Colors.primary, marginTop: 8 }]}>{stats.score}</Text>
              </Animated.View>

              <View style={{ width: 12 }} />

              <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.moodCard}>
                <Text style={[Typography.label(false), { color: colors.textSecondary, marginBottom: 12 }]}>TODAY'S MOOD</Text>
                <MoodIndicator mood={stats.mood.toLowerCase() as any} size="medium" />
                <Text style={[Typography.h4(false), { color: colors.text, marginTop: 12 }]}>{stats.mood}</Text>
              </Animated.View>
            </View>

            {/* Medication Section */}
            <Animated.View entering={FadeInDown.delay(300).springify()} style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={[Typography.h4(false), { color: colors.text }]}>Medication Adherence</Text>
                <Text style={[Typography.caption(false), { color: Colors.primary }]}>{stats.medicines.taken}/{stats.medicines.total} taken</Text>
              </View>

              {/* Progress Bar */}
              <View style={[styles.progressContainer, { backgroundColor: colors.divider }]}>
                <View 
                  style={[
                    styles.progressFill, 
                    { 
                      width: `${(stats.medicines.taken / stats.medicines.total) * 100}%`,
                      backgroundColor: Colors.primary
                    }
                  ]} 
                />
              </View>

              {/* Missing Meds */}
              {stats.medicines.missing.length > 0 && (
                <View style={styles.medCategory}>
                  <Text style={[Typography.label(false), { color: Colors.healthRed, marginBottom: 8 }]}>PENDING / MISSED</Text>
                  {stats.medicines.missing.map((med, idx) => (
                    <View key={idx} style={[styles.medItem, { backgroundColor: mode === 'dark' ? 'rgba(255, 82, 82, 0.1)' : 'rgba(255, 82, 82, 0.05)' }]}>
                      <View style={styles.medIconBox}>
                        <Ionicons name={med.icon as any} size={20} color={Colors.healthRed} />
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={[Typography.body(false), { color: colors.text, fontWeight: '600' }]}>{med.name}</Text>
                        <Text style={[Typography.caption(false), { color: colors.textSecondary }]}>{med.time}</Text>
                      </View>
                      <Ionicons name="alert-circle" size={20} color={Colors.healthRed} />
                    </View>
                  ))}
                </View>
              )}

              {/* Completed Meds */}
              {stats.medicines.completed.length > 0 && (
                <View style={styles.medCategory}>
                  <Text style={[Typography.label(false), { color: Colors.moodHappy, marginBottom: 8 }]}>COMPLETED</Text>
                  {stats.medicines.completed.map((med, idx) => (
                    <View key={idx} style={[styles.medItem, { backgroundColor: mode === 'dark' ? 'rgba(0, 230, 118, 0.1)' : 'rgba(0, 230, 118, 0.05)' }]}>
                      <View style={[styles.medIconBox, { backgroundColor: 'rgba(0, 230, 118, 0.2)' }]}>
                        <Ionicons name="checkmark" size={20} color={Colors.moodHappy} />
                      </View>
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={[Typography.body(false), { color: colors.text, fontWeight: '600' }]}>{med.name}</Text>
                        <Text style={[Typography.caption(false), { color: colors.textSecondary }]}>Taken at {med.time}</Text>
                      </View>
                      <Ionicons name="checkmark-circle" size={20} color={Colors.moodHappy} />
                    </View>
                  ))}
                </View>
              )}
            </Animated.View>

            {/* Vitals Grid */}
            <View style={styles.vitalsGrid}>
              <VitalCard 
                icon="walk" 
                label="Steps" 
                value={stats.steps.toLocaleString()} 
                unit="steps" 
                color={Colors.accent} 
                delay={400}
              />
              <VitalCard 
                icon="water" 
                label="Hydration" 
                value={stats.water.toString()} 
                unit="glasses" 
                color={Colors.primary} 
                delay={500}
              />
              <VitalCard 
                icon="moon" 
                label="Sleep" 
                value={stats.sleep} 
                unit="last night" 
                color="#C583FF" 
                delay={600}
              />
              <VitalCard 
                icon="speedometer" 
                label="Stress" 
                value={`${stats.stress}/10`} 
                unit="level" 
                color={stats.stress > 5 ? Colors.healthRed : Colors.moodHappy} 
                delay={700}
              />
              <VitalCard 
                icon="heart" 
                label="Heart Rate" 
                value={stats.heartRate.toString()} 
                unit="BPM" 
                color={Colors.healthRed} 
                delay={800}
              />
              <VitalCard 
                icon="flame" 
                label="Activity" 
                value={stats.calories.toString()} 
                unit="kcal" 
                color={Colors.healthOrange} 
                delay={900}
              />
            </View>

            <View style={{ height: 40 }} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const VitalCard = ({ icon, label, value, unit, color, delay }: any) => {
  const { colors, mode } = useTheme();
  return (
    <Animated.View 
      entering={FadeInDown.delay(delay).springify()} 
      style={[
        styles.vitalCard, 
        { 
          backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
          borderColor: colors.cardBorder 
        }
      ]}
    >
      <View style={[styles.vitalIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[Typography.caption(false), { color: colors.textSecondary, marginTop: 8 }]}>{label}</Text>
      <Text style={[Typography.h4(false), { color: colors.text, marginTop: 2 }]}>{value}</Text>
      <Text style={[Typography.caption(false), { color: colors.textMuted }]}>{unit}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContainer: {
    width: '100%',
    height: height * 0.85,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: 'hidden',
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 24,
  },
  topRow: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  scoreCard: {
    flex: 1,
    padding: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(108, 99, 255, 0.05)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.1)',
  },
  moodCard: {
    flex: 1,
    padding: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 212, 170, 0.05)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 170, 0.1)',
  },
  moodEmoji: {
    fontSize: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressContainer: {
    height: 8,
    borderRadius: 4,
    width: '100%',
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  medCategory: {
    marginBottom: 16,
  },
  medItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
  },
  medIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vitalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  vitalCard: {
    width: '48%',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 12,
  },
  vitalIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  }
});
