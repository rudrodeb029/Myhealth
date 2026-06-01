// HealthMind AI — Home Dashboard (Bento Grid Layout)
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions, Image, Modal, Platform, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown, FadeInUp, FadeInRight } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';

import { useTheme } from '../../contexts/ThemeContext';
import { useHealthData } from '../../contexts/HealthDataContext';
import { useMedications } from '../../contexts/MedicationContext';
import { useMood } from '../../contexts/MoodContext';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';
import { logout } from '../../services/authService';
import { BentoCard } from '../../components/cards/BentoCard';
import { HealthScoreRing } from '../../components/charts/HealthScoreRing';
import { MoodIndicator } from '../../components/common/MoodIndicator';
import { QuickActionButton } from '../../components/common/QuickActionButton';
import { AIInsightCard } from '../../components/cards/AIInsightCard';
import { MiniBarChart } from '../../components/charts/MiniBarChart';
import { StreakBadge } from '../../components/common/StreakBadge';
import { useFamily, FamilyMember } from '../../contexts/FamilyContext';
import { InviteFamilyModal } from '../../components/modals/InviteFamilyModal';
import { FamilyReportModal } from '../../components/modals/FamilyReportModal';
import { AppInput } from '../../components/common/AppInput';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius, BentoGrid, Shadows } from '../../theme/spacing';
import { Colors } from '../../theme/colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const USER_DATA = {
  name: 'SuVro',
  age: 32,
  email: 'alex.j@healthmind.ai',
  phone: '+1 234 567 890',
  country: 'Canada',
  education: 'Master of Health Science',
  status: 'Married',
  occupation: 'Software Engineer',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop'
};

export default function HomeDashboard() {
  const { colors, bigTextMode, mode } = useTheme();
  const { data } = useHealthData();
  const { getTodayStats } = useMedications();
  const { entries, getAverageScore, getMoodStreak } = useMood();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { profiles, activeProfile, switchProfile, pendingRequests } = useFamily();
  const { unreadCount } = useNotifications();
  const router = useRouter();
  const [showProfile, setShowProfile] = React.useState(false);
  const [showInviteModal, setShowInviteModal] = React.useState(false);
  const [isEditingProfile, setIsEditingProfile] = React.useState(false);
  const [profileData, setProfileData] = React.useState({
    ...USER_DATA,
    name: user?.displayName || USER_DATA.name,
    email: user?.email || USER_DATA.email,
    avatar: user?.photoURL || USER_DATA.avatar,
  });
  const [tempData, setTempData] = React.useState(profileData);
  const [selectedMember, setSelectedMember] = React.useState<FamilyMember | null>(null);
  const [showReportModal, setShowReportModal] = React.useState(false);
  const [showAllMembersModal, setShowAllMembersModal] = React.useState(false);
  
  const familyMembers = profiles.filter(p => !p.isPrimary);

  const currentProfile = activeProfile || profileData;
  const primaryProfile = profiles.find(p => p.isPrimary) || profileData;

  // Update profile when user changes
  React.useEffect(() => {
    if (user) {
      setProfileData(prev => ({
        ...prev,
        name: user.displayName || prev.name,
        email: user.email || prev.email,
        avatar: user.photoURL || prev.avatar,
      }));
    }
  }, [user]);

  const handleEditToggle = () => {
    if (isEditingProfile) {
      // Save
      setProfileData(tempData);
    } else {
      // Enter Edit Mode
      setTempData(profileData);
    }
    setIsEditingProfile(!isEditingProfile);
  };

  const handleCancel = () => {
    setIsEditingProfile(false);
  };
  
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'We need photo library permissions to change your profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setTempData(prev => ({ ...prev, avatar: result.assets[0].uri }));
    }
  };

  const greeting = getGreeting();
  
  const todayStats = getTodayStats();
  const todayMood = entries.find(e => e.date.startsWith(new Date().toISOString().split('T')[0]));
  const moodLevel = (todayMood?.mood || 'neutral').toLowerCase();
  const moodScoreDisplay = todayMood?.intensity || (getAverageScore() > 0 ? Math.round(getAverageScore()) : '-');
  const streakCount = getMoodStreak();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + Spacing.md }]}
      >
        {/* ─── Header ─── */}
        <Animated.View entering={FadeInDown.springify()}>
          <View style={styles.headerTopRow}>
            <Pressable 
              onPress={() => { setShowProfile(true); setIsEditingProfile(false); }} 
              style={[styles.profileTrigger, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
            >
              <Image source={{ uri: primaryProfile.avatar }} style={styles.profileImage} />
              <View style={styles.profileOnlineDot} />
            </Pressable>

            <View style={styles.headerRight}>
              {/* Profile Switcher */}
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                contentContainerStyle={styles.familyScroll}
              >
                {familyMembers.slice(0, 2).map((p) => (
                  <Pressable 
                    key={p.id}
                    onPress={() => {
                      setSelectedMember(p);
                      setShowReportModal(true);
                    }}
                    style={styles.familyMemberIcon}
                  >
                    <Image source={{ uri: p.avatar }} style={styles.familyAvatar} />
                  </Pressable>
                ))}

                {familyMembers.length > 2 && (
                  <Pressable 
                    onPress={() => setShowAllMembersModal(true)}
                    style={[styles.extraMemberBadge, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
                  >
                    <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, fontWeight: '700' }]}>
                      +{familyMembers.length - 2}
                    </Text>
                  </Pressable>
                )}
                <Pressable 
                  style={[styles.addFamilyBtn, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}
                  onPress={() => setShowInviteModal(true)}
                >
                  <Ionicons name="add" size={20} color={colors.textSecondary} />
                  {pendingRequests.length > 0 && <View style={styles.requestBadge} />}
                </Pressable>
              </ScrollView>

              <Pressable
                style={[styles.notificationBtn, { backgroundColor: colors.surface }]}
                onPress={() => router.push('/notifications')}
              >
                <Ionicons name="notifications-outline" size={22} color={colors.text} />
                {unreadCount > 0 && (
                  <View style={[styles.notifDot, { backgroundColor: Colors.healthRed }]}>
                    <Text style={styles.notifCount}>{unreadCount}</Text>
                  </View>
                )}
              </Pressable>
            </View>
          </View>

          <View style={styles.greetingContainer}>
            <Text style={[Typography.h2(bigTextMode), { color: colors.text }]}>
              {greeting}, {currentProfile.name.split(' ')[0]} 👋
            </Text>
            <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary, marginTop: 4 }]}>
              Your wellness journey is looking great today.
            </Text>
          </View>
        </Animated.View>

        {/* ─── Quick Actions ─── */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.quickActions}>
          <QuickActionButton
            icon="add-circle"
            label="Add Med"
            color={Colors.primary}
            delay={100}
            onPress={() => router.push('/(tabs)/medication')}
          />
          <QuickActionButton
            icon="happy"
            label="Log Mood"
            color={Colors.moodHappy}
            delay={150}
            onPress={() => router.push('/(tabs)/mood')}
          />
          <QuickActionButton
            icon="pulse"
            label="AI Check"
            color={Colors.accent}
            delay={200}
            onPress={() => router.push('/(tabs)/analysis')}
          />
          <QuickActionButton
            icon="medical"
            label="Doctor"
            color={Colors.healthRed}
            delay={250}
            badge={1}
            onPress={() => router.push('/(tabs)/doctor')}
          />
        </Animated.View>

        {/* ─── BENTO GRID ─── */}
        <View style={styles.bentoContainer}>

          {/* Row 1: Health Score + Mood */}
          <View style={styles.bentoRow}>
            <BentoCard
              size="medium"
              delay={200}
              glowColor={Colors.primary}
              gradientColors={mode === 'dark'
                ? ['rgba(108,99,255,0.15)', 'rgba(26,31,56,0.8)']
                : ['rgba(108,99,255,0.08)', 'rgba(255,255,255,0.95)']
              }
            >
              <Text style={[Typography.label(bigTextMode), { color: colors.textSecondary, textAlign: 'center', marginBottom: Spacing.base }]}>
                HEALTH SCORE
              </Text>
              <View style={styles.healthScoreCenter}>
                <HealthScoreRing score={data.healthScore} size={120} strokeWidth={11} />
              </View>
            </BentoCard>

            <View style={{ width: BentoGrid.gap }} />

            <BentoCard size="medium" delay={300}>
              <Text style={[Typography.label(bigTextMode), { color: colors.textSecondary, textAlign: 'center', marginBottom: Spacing.base }]}>
                TODAY'S MOOD
              </Text>
              <View style={styles.moodCenter}>
                <MoodIndicator mood={moodLevel} size="large" />
              </View>
              <View style={styles.moodScore}>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>
                  Score: {moodScoreDisplay}/10
                </Text>
              </View>
            </BentoCard>
          </View>

          {/* Row 2: Medication Status (Wide) */}
          <BentoCard
            size="wide"
            delay={400}
            gradientColors={mode === 'dark'
              ? ['rgba(0,212,170,0.1)', 'rgba(26,31,56,0.8)']
              : ['rgba(0,212,170,0.06)', 'rgba(255,255,255,0.95)']
            }
          >
            <View style={styles.medRow}>
              <View style={styles.medLeft}>
                <Text style={[Typography.label(bigTextMode), { color: colors.textSecondary, textAlign: 'center', marginBottom: Spacing.base }]}>
                  MEDICINES
                </Text>
                <View style={styles.medProgress}>
                  <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>
                    {todayStats.taken}/{todayStats.total}
                  </Text>
                  <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary }]}>
                    {' '}taken today
                  </Text>
                </View>
                {/* Progress bar */}
                <View style={[styles.progressBarBg, { backgroundColor: colors.divider }]}>
                  <Animated.View
                    entering={FadeInRight.delay(600)}
                    style={[
                      styles.progressBarFill,
                      { width: `${todayStats.total > 0 ? (todayStats.taken / todayStats.total) * 100 : 0}%` }
                    ]}
                  />
                </View>
              </View>
              <View style={styles.medRight}>
                <View style={[styles.nextMedBadge, { backgroundColor: Colors.accent + '15' }]}>
                  <Ionicons name="time-outline" size={16} color={Colors.accent} />
                  <View style={{ marginLeft: 6 }}>
                    <Text style={[Typography.caption(bigTextMode), { color: Colors.accent, fontWeight: '600' }]}>
                      Next
                    </Text>
                    <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '600' }]} numberOfLines={1}>
                      {todayStats.upcoming ? todayStats.upcoming.name : 'None'}
                    </Text>
                    <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>
                      {todayStats.upcomingTime || '-'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </BentoCard>

          {/* Row 3: Sleep + Stress */}
          <View style={styles.bentoRow}>
            <BentoCard size="small" delay={500}>
              <Text style={[Typography.label(bigTextMode), { color: colors.textSecondary, textAlign: 'center', marginBottom: Spacing.base }]}>
                SLEEP
              </Text>
              <View style={styles.statCenter}>
                <Ionicons name="moon" size={24} color="#4D96FF" />
                <Text style={[Typography.h3(bigTextMode), { color: colors.text, marginTop: 4 }]}>
                  {data.sleepHours}h
                </Text>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>
                  last night
                </Text>
              </View>
              <MiniBarChart
                data={data.weeklySleep}
                barColor="#4D96FF"
                height={40}
              />
            </BentoCard>

            <View style={{ width: BentoGrid.gap }} />

            <BentoCard size="small" delay={600}>
              <Text style={[Typography.label(bigTextMode), { color: colors.textSecondary, textAlign: 'center', marginBottom: Spacing.base }]}>
                STRESS
              </Text>
              <View style={styles.statCenter}>
                <Ionicons name="bulb" size={24} color={Colors.moodAnxious} />
                <Text style={[Typography.h3(bigTextMode), { color: colors.text, marginTop: 4 }]}>
                  {data.stressLevel}/10
                </Text>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>
                  level
                </Text>
              </View>
              <MiniBarChart
                data={data.weeklyStress}
                barColor={Colors.moodAnxious}
                height={40}
              />
            </BentoCard>
          </View>

          {/* Row 4: Activity Stats (Wide) */}
          <BentoCard size="wide" delay={700}>
            <Text style={[Typography.label(bigTextMode), { color: colors.textSecondary, textAlign: 'center', marginBottom: Spacing.base }]}>
              TODAY'S ACTIVITY
            </Text>
            <View style={styles.activityRow}>
              <ActivityStat
                icon="footsteps"
                value={data.stepsToday.toLocaleString()}
                label="Steps"
                color="#00E676"
                textColor={colors.text}
                subColor={colors.textMuted}
                bigText={bigTextMode}
              />
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <ActivityStat
                icon="heart"
                value={`${data.heartRate}`}
                label="BPM"
                color="#FF5252"
                textColor={colors.text}
                subColor={colors.textMuted}
                bigText={bigTextMode}
              />
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <ActivityStat
                icon="water"
                value={`${data.waterGlasses}`}
                label="Glasses"
                color="#4D96FF"
                textColor={colors.text}
                subColor={colors.textMuted}
                bigText={bigTextMode}
              />
              <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              <ActivityStat
                icon="flame"
                value={`${data.caloriesBurned}`}
                label="Cal"
                color={Colors.healthOrange}
                textColor={colors.text}
                subColor={colors.textMuted}
                bigText={bigTextMode}
              />
            </View>
          </BentoCard>

          {/* AI Insight */}
          <Animated.View entering={FadeInUp.delay(800).springify()}>
            <Text style={[Typography.h4(bigTextMode), { color: colors.text, marginTop: Spacing.md, marginBottom: Spacing.sm }]}>
              🤖 AI Insights
            </Text>
          </Animated.View>

          <AIInsightCard
            title={data.aiInsight}
            detail={data.aiInsightDetail}
            type="warning"
            delay={900}
          />

          <AIInsightCard
            title="Medication working well"
            detail="Your Metformin routine shows consistent results over the past 2 weeks. Keep maintaining your schedule."
            type="success"
            delay={1000}
          />

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* ─── Family Invite Modal ─── */}
      <InviteFamilyModal 
        visible={showInviteModal} 
        onClose={() => setShowInviteModal(false)} 
      />

      {/* ─── User Profile Modal ─── */}
      <Modal
        visible={showProfile}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowProfile(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.profileModalCard, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>Profile Details</Text>
              <Pressable onPress={() => setShowProfile(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.modalScroll}>
              <View style={styles.profileMainInfo}>
                <Pressable 
                  onPress={isEditingProfile ? pickImage : undefined}
                  style={styles.avatarWrapper}
                >
                  <Image source={{ uri: isEditingProfile ? tempData.avatar : profileData.avatar }} style={styles.largeAvatar} />
                  {isEditingProfile && (
                    <View style={styles.editAvatarIcon}>
                      <Ionicons name="camera" size={16} color="#FFF" />
                    </View>
                  )}
                </Pressable>
                {isEditingProfile ? (
                  <View style={styles.editMainInputs}>
                    <AppInput
                      value={tempData.name}
                      onChangeText={(v) => setTempData({ ...tempData, name: v })}
                      placeholder="Name"
                      leftIcon="person"
                      containerStyle={{ marginBottom: Spacing.sm }}
                    />
                    <AppInput
                      value={tempData.occupation}
                      onChangeText={(v) => setTempData({ ...tempData, occupation: v })}
                      placeholder="Occupation"
                      leftIcon="briefcase"
                      containerStyle={{ marginBottom: 0 }}
                    />
                  </View>
                ) : (
                  <>
                    <Text style={[Typography.h2(bigTextMode), { color: colors.text, marginTop: Spacing.md }]}>{profileData.name}</Text>
                    <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary }]}>{profileData.occupation}</Text>
                  </>
                )}
              </View>

              <View style={styles.detailsGrid}>
                <DetailItem 
                  icon="calendar" 
                  label="Age" 
                  value={isEditingProfile ? String(tempData.age) : `${profileData.age} Years`} 
                  isEditing={isEditingProfile}
                  onChange={(v: string) => setTempData({ ...tempData, age: parseInt(v) || 0 })}
                  colors={colors} 
                  bigText={bigTextMode} 
                  keyboardType="numeric"
                />
                <DetailItem 
                  icon="mail" 
                  label="Email" 
                  value={isEditingProfile ? tempData.email : profileData.email} 
                  isEditing={isEditingProfile}
                  onChange={(v: string) => setTempData({ ...tempData, email: v })}
                  colors={colors} 
                  bigText={bigTextMode} 
                  keyboardType="email-address"
                />
                <DetailItem 
                  icon="call" 
                  label="Phone" 
                  value={isEditingProfile ? tempData.phone : profileData.phone} 
                  isEditing={isEditingProfile}
                  onChange={(v: string) => setTempData({ ...tempData, phone: v })}
                  colors={colors} 
                  bigText={bigTextMode} 
                  keyboardType="phone-pad"
                />
                <DetailItem 
                  icon="globe" 
                  label="Country" 
                  value={isEditingProfile ? tempData.country : profileData.country} 
                  isEditing={isEditingProfile}
                  onChange={(v: string) => setTempData({ ...tempData, country: v })}
                  colors={colors} 
                  bigText={bigTextMode} 
                />
                <DetailItem 
                  icon="school" 
                  label="Education" 
                  value={isEditingProfile ? tempData.education : profileData.education} 
                  isEditing={isEditingProfile}
                  onChange={(v: string) => setTempData({ ...tempData, education: v })}
                  colors={colors} 
                  bigText={bigTextMode} 
                />
                <DetailItem 
                  icon="heart" 
                  label="Status" 
                  value={isEditingProfile ? tempData.status : profileData.status} 
                  isEditing={isEditingProfile}
                  onChange={(v: string) => setTempData({ ...tempData, status: v })}
                  colors={colors} 
                  bigText={bigTextMode} 
                />
                <DetailItem 
                  icon="briefcase" 
                  label="Work" 
                  value={isEditingProfile ? tempData.occupation : profileData.occupation} 
                  isEditing={isEditingProfile}
                  onChange={(v: string) => setTempData({ ...tempData, occupation: v })}
                  colors={colors} 
                  bigText={bigTextMode} 
                />
              </View>

              <View style={styles.modalActions}>
                {isEditingProfile ? (
                  <>
                    <Pressable 
                      style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.cardBorder, borderWidth: 1 }]}
                      onPress={handleCancel}
                    >
                      <Text style={[styles.actionText, { color: colors.text }]}>Cancel</Text>
                    </Pressable>
                    <View style={{ width: Spacing.md }} />
                    <Pressable 
                      style={[styles.actionBtn, { overflow: 'hidden' }]}
                      onPress={handleEditToggle}
                    >
                      <LinearGradient
                        colors={[Colors.primary, '#8E84FF']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientBtn}
                      >
                        <Text style={[styles.actionText, { color: '#FFF' }]}>Save Changes</Text>
                      </LinearGradient>
                    </Pressable>
                  </>
                ) : (
                  <>
                    <Pressable 
                      style={[styles.editProfileBtn, { overflow: 'hidden', flex: 1 }]}
                      onPress={handleEditToggle}
                    >
                      <LinearGradient
                        colors={[Colors.primary, '#8E84FF']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientBtn}
                      >
                        <Text style={styles.editProfileText}>Edit Profile</Text>
                      </LinearGradient>
                    </Pressable>
                  </>
                )}
              </View>

              {!isEditingProfile && (
                <Pressable 
                  style={styles.logoutBtn}
                  onPress={() => {
                    setShowProfile(false);
                    logout();
                    router.replace('/(auth)/onboarding');
                  }}
                >
                  <Ionicons name="log-out-outline" size={20} color={Colors.healthRed} />
                  <Text style={styles.logoutText}>Sign Out</Text>
                </Pressable>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
      <FamilyReportModal 
        visible={showReportModal}
        onClose={() => setShowReportModal(false)}
        member={selectedMember}
      />

      <Modal
        visible={showAllMembersModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowAllMembersModal(false)}
      >
        <Pressable 
          style={styles.allMembersOverlay} 
          onPress={() => setShowAllMembersModal(false)}
        >
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={[styles.allMembersCard, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>Family Members</Text>
              <Pressable onPress={() => setShowAllMembersModal(false)} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.allMembersGrid}>
              {familyMembers.map((p) => (
                <Pressable 
                  key={p.id}
                  style={styles.memberGridItem}
                  onPress={() => {
                    setSelectedMember(p);
                    setShowAllMembersModal(false);
                    setTimeout(() => setShowReportModal(true), 300);
                  }}
                >
                  <View style={[styles.largeMemberIcon, { borderColor: colors.cardBorder }]}>
                    <Image source={{ uri: p.avatar }} style={styles.largeMemberAvatar} />
                  </View>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.text, marginTop: 8, fontWeight: '600' }]} numberOfLines={1}>
                    {p.name}
                  </Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, fontSize: 10 }]}>
                    {p.relation}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

function DetailItem({ icon, label, value, colors, bigText, isEditing, onChange, keyboardType }: any) {
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <View style={[
      styles.detailBox, 
      { 
        backgroundColor: colors.surface, 
        borderColor: isEditing && isFocused ? Colors.primary : colors.cardBorder,
        borderWidth: 1.5,
        borderStyle: 'solid'
      },
      isEditing && isFocused && {
        backgroundColor: colors.surface,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
      }
    ]}>
      <View style={[styles.detailIcon, { backgroundColor: Colors.primary + '15' }]}>
        <Ionicons name={icon} size={18} color={Colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[Typography.caption(bigText), { color: colors.textMuted }]}>{label}</Text>
        {isEditing ? (
          <AppInput
            value={value}
            onChangeText={onChange}
            keyboardType={keyboardType}
            autoFocus={label === 'Age'}
            containerStyle={{ marginBottom: 0 }}
            style={{ height: 40, paddingVertical: 0 }}
          />
        ) : (
          <Text style={[Typography.bodySmall(bigText), { color: colors.text, fontWeight: '600' }]} numberOfLines={1}>{value}</Text>
        )}
      </View>
    </View>
  );
}

// Activity stat sub-component
function ActivityStat({ icon, value, label, color, textColor, subColor, bigText }: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  label: string;
  color: string;
  textColor: string;
  subColor: string;
  bigText: boolean;
}) {
  return (
    <View style={styles.activityStat}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[Typography.h4(bigText), { color: textColor, marginTop: 4 }]}>{value}</Text>
      <Text style={[Typography.caption(bigText), { color: subColor }]}>{label}</Text>
    </View>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: BentoGrid.padding,
    paddingBottom: 20,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  profileTrigger: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    padding: 2,
    position: 'relative',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
    resizeMode: 'cover',
  },
  profileOnlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.healthGreen,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  greetingContainer: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeWrapper: {
    marginRight: Spacing.sm,
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  notifCount: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '800',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  familyScroll: {
    paddingRight: Spacing.md,
    alignItems: 'center',
    flexDirection: 'row',
  },
  familyMemberIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
    marginLeft: -Spacing.xs,
    position: 'relative',
    backgroundColor: '#FFF',
  },
  extraMemberBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -Spacing.xs,
    zIndex: -1,
    backgroundColor: '#FFF',
    overflow: 'hidden',
  },
  familyAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 19,
    resizeMode: 'cover',
  },
  activeProfileIndicator: {
    position: 'absolute',
    bottom: -4,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  addFamilyBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.xs,
  },
  requestBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.healthRed,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  bentoContainer: {
    gap: BentoGrid.gap,
  },
  bentoRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },

  healthScoreCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodScore: {
    alignItems: 'center',
  },
  statCenter: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  medRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  medLeft: {
    flex: 1,
  },
  medRight: {
    marginLeft: Spacing.base,
  },
  medProgress: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: Spacing.sm,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    marginTop: Spacing.sm,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  nextMedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    maxWidth: 150,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  activityStat: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: '80%',
    alignSelf: 'center',
  },
  // Profile Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  allMembersOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileModalCard: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    paddingBottom: Spacing.xl,
  },
  profileMainInfo: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  largeAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  editAvatarIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'space-between',
  },
  detailBox: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    gap: Spacing.sm,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editProfileBtn: {
    marginTop: Spacing.xl,
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.md,
  },
  editProfileText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  editMainInputs: {
    width: '100%',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  headerInputBox: {
    width: '85%',
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainInput: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    width: '100%',
    paddingVertical: 10,
  },
  subInput: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    width: '100%',
    paddingVertical: 8,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
    paddingHorizontal: 4,
    width: '100%',
  },
  actionBtn: {
    flex: 1,
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '700',
  },
  gradientBtn: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing.xl,
  },
  inputBox: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 2,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: 'rgba(255, 82, 82, 0.08)',
    gap: 8,
  },
  logoutText: {
    color: Colors.healthRed,
    fontSize: 16,
    fontWeight: '700',
  },
  allMembersCard: {
    width: '90%',
    maxHeight: '60%',
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...Shadows.lg,
  },
  allMembersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    paddingVertical: Spacing.md,
  },
  memberGridItem: {
    width: '33.33%',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  largeMemberIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    padding: 2,
    backgroundColor: '#FFF',
  },
  largeMemberAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    resizeMode: 'cover',
  },
});
