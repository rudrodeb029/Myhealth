// HealthMind AI — Doctor & Consultation Screen (Full Redesign)
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions, Alert, TouchableOpacity, Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeInRight, FadeInUp } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';
import { DOCTORS, UPCOMING } from '../../types/mood';
import { AppInput } from '../../components/common/AppInput';

const { width } = Dimensions.get('window');

const SPECIALTIES = [
  { name: 'All', icon: 'apps', color: Colors.primary },
  { name: 'General', icon: 'medkit', color: '#4D96FF' },
  { name: 'Cardiology', icon: 'heart', color: '#FF6B6B' },
  { name: 'Psychiatry', icon: 'happy', color: '#7C4DFF' },
  { name: 'Nutrition', icon: 'nutrition', color: '#00BCD4' },
  { name: 'Derma', icon: 'body', color: '#FF9800' },
  { name: 'Dental', icon: 'medical', color: '#4CAF50' },
];

const BOOKING_DAYS = [
  { id: '1', label: 'Today', date: 'May 13' },
  { id: '2', label: 'Tomorrow', date: 'May 14' },
  { id: '3', label: 'Thu', date: 'May 15' },
  { id: '4', label: 'Fri', date: 'May 16' },
  { id: '5', label: 'Sat', date: 'May 17' },
];

const TIME_SLOTS = [
  '09:00 AM', '10:30 AM', '11:00 AM', '01:30 PM', '03:00 PM', '04:30 PM'
];

export default function DoctorScreen() {
  const router = useRouter();
  const { colors, bigTextMode } = useTheme();
  const insets = useSafeAreaInsets();
  const [activeSpec, setActiveSpec] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [upcomingApts, setUpcomingApts] = useState(UPCOMING);
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [showConsultModal, setShowConsultModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState(BOOKING_DAYS[0]);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[1]);

  const filteredDoctors = DOCTORS.filter(d => {
    const matchesSpec = !activeSpec || d.spec.toLowerCase().includes(activeSpec.toLowerCase());
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          d.spec.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSpec && matchesSearch;
  });

  const handleBook = (doctor: any) => {
    router.push({
      pathname: '/doctor-detail',
      params: {
        id: doctor.id,
        name: doctor.name,
        spec: doctor.spec,
        rating: doctor.rating,
        reviews: doctor.reviews,
        exp: doctor.exp,
        avatar: doctor.avatar,
        fee: doctor.fee
      }
    });
  };


  const handleEmergency = () => {
    setShowEmergencyModal(true);
  };

  const handleConsultation = () => {
    setShowConsultModal(true);
  };

  return (
    <Animated.View 
      entering={FadeIn.duration(600)} 
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: insets.top + Spacing.md, paddingBottom: 100 }]}>

        <Animated.View entering={FadeInDown.springify()} style={styles.header}>
          <View>
            <Text style={[Typography.h1(bigTextMode), { color: colors.text }]}>Doctors</Text>
            <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary }]}>Find the best care</Text>
          </View>
          <View style={[styles.notifBadge, { backgroundColor: Colors.primary + '15' }]}>
            <Ionicons name="chatbubble-ellipses" size={20} color={Colors.primary} />
            <View style={styles.notifDot} />
          </View>
        </Animated.View>

        <View style={styles.headerActions}>
          <Pressable 
            onPress={handleConsultation}
            style={[styles.actionCard, { backgroundColor: Colors.primary + '12', borderColor: Colors.primary + '20' }]}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.primary }]}>
              <Ionicons name="medical" size={24} color="#FFF" />
            </View>
            <View>
              <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700', marginBottom: 2 }]}>Consultation</Text>
              <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>Connect with experts</Text>
            </View>
          </Pressable>
          <Pressable 
            onPress={handleEmergency}
            style={[styles.actionCard, { backgroundColor: Colors.healthRed + '12', borderColor: Colors.healthRed + '20' }]}
          >
            <View style={[styles.actionIcon, { backgroundColor: Colors.healthRed }]}>
              <Ionicons name="alert-circle" size={24} color="#FFF" />
            </View>
            <View>
              <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700', marginBottom: 2 }]}>Emergency</Text>
              <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>Instant help</Text>
            </View>
          </Pressable>
        </View>

        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <AppInput
            placeholder="Search doctors, specialties..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon="search"
            rightIcon={searchQuery.length > 0 ? "close-circle" : undefined}
            onRightIconPress={() => setSearchQuery('')}
            containerStyle={{ marginTop: Spacing.xl }}
          />
        </Animated.View>



        {/* Upcoming Appointments */}
        {upcomingApts.length > 0 && (
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <View style={[styles.docHeader, { marginTop: Spacing.xl, marginBottom: Spacing.md }]}>
              <Text style={[Typography.label(bigTextMode), { color: colors.textMuted }]}>📅 UPCOMING APPOINTMENTS</Text>
              <TouchableOpacity onPress={() => router.push('/booking-history')}>
                <Text style={[Typography.caption(bigTextMode), { color: Colors.primary, fontWeight: '700' }]}>See All</Text>
              </TouchableOpacity>
            </View>
            {upcomingApts.map((apt, i) => (
              <Animated.View key={`${apt.doctor}-${i}`} entering={FadeInRight.delay(250 + i * 80).springify()}>
                <View style={[styles.aptCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                  <View style={styles.aptTop}>
                    <View style={[styles.aptAvatar, { backgroundColor: Colors.primary + '15' }]}>
                      <Ionicons name="person" size={22} color={Colors.primary} />
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '700' }]}>{apt.doctor}</Text>
                      <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>{apt.spec}</Text>
                    </View>
                    <View style={[styles.aptStatus, { backgroundColor: apt.status === 'confirmed' ? Colors.healthGreen + '15' : Colors.healthOrange + '15' }]}>
                      <Text style={{ color: apt.status === 'confirmed' ? Colors.healthGreen : Colors.healthOrange, fontSize: 10, fontWeight: '700' }}>
                        {apt.status === 'confirmed' ? '✓ CONFIRMED' : '⏳ PENDING'}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.aptBottom, { borderTopColor: colors.divider }]}>
                    <View style={styles.aptInfo}>
                      <Ionicons name="calendar-outline" size={13} color={colors.textMuted} />
                      <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted, marginLeft: 4 }]}>{apt.date} at {apt.time}</Text>
                    </View>
                    <View style={styles.aptInfo}>
                      <Ionicons name={apt.type === 'Video Call' ? 'videocam' : 'chatbubble'} size={13} color={Colors.primary} />
                      <Text style={[Typography.caption(bigTextMode), { color: Colors.primary, marginLeft: 4, fontWeight: '600' }]}>{apt.type}</Text>
                    </View>
                  </View>
                </View>
              </Animated.View>
            ))}
          </Animated.View>
        )}

        {/* Specialties */}
        <Animated.View entering={FadeInDown.delay(300).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.xl, marginBottom: Spacing.lg, textAlign: 'center' }]}>🏥 SPECIALTIES</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.specRow}>
              {SPECIALTIES.map(spec => {
                const active = (activeSpec === spec.name) || (!activeSpec && spec.name === 'All');
                return (
                  <Pressable
                    key={spec.name}
                    style={[styles.specChip, { backgroundColor: active ? Colors.primary : colors.surface, borderColor: active ? Colors.primary : colors.cardBorder }]}
                    onPress={() => setActiveSpec(spec.name === 'All' ? null : spec.name)}
                  >
                    <Ionicons name={spec.icon as any} size={14} color={active ? '#FFF' : colors.textMuted} />
                    <Text style={{ color: active ? '#FFF' : colors.textSecondary, fontSize: 12, fontWeight: '600', marginLeft: 4 }}>{spec.name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </Animated.View>

        {/* Doctor List */}
        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <View style={[styles.docHeader, { justifyContent: 'center', marginBottom: Spacing.lg }]}>
            <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, textAlign: 'center' }]}>👨‍⚕️ AVAILABLE DOCTORS</Text>
            <View style={{ position: 'absolute', right: 0 }}>
              <Text style={[Typography.caption(bigTextMode), { color: Colors.primary, fontWeight: '600' }]}>{filteredDoctors.filter(d => d.online).length} Online</Text>
            </View>
          </View>
          {filteredDoctors.map((doc, i) => (
            <Animated.View key={doc.id} entering={FadeInDown.delay(450 + i * 80).springify()}>
              <View style={[styles.docCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                <View style={styles.docAvatarContainer}>
                  <Text style={{ fontSize: 40 }}>{doc.avatar}</Text>
                  {doc.online && <View style={styles.onlineStatusDot} />}
                </View>
                
                <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700', marginTop: 12 }]}>{doc.name}</Text>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginBottom: 8 }]}>{doc.spec}</Text>
                
                <View style={styles.docStatsRow}>
                  <View style={styles.statItem}>
                    <Ionicons name="star" size={14} color="#FFD740" />
                    <Text style={styles.statText}>{doc.rating}</Text>
                    <Text style={styles.statSubText}>({doc.reviews})</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Ionicons name="time" size={14} color={Colors.primary} />
                    <Text style={styles.statText}>{doc.exp}</Text>
                  </View>
                </View>

                <View style={styles.feeSection}>
                  <Text style={styles.feeAmount}>{doc.fee}</Text>
                  <Text style={styles.feeLabel}>per session</Text>
                </View>

                <View style={styles.slotSection}>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Next: {doc.nextSlot}</Text>
                </View>

                <TouchableOpacity 
                  activeOpacity={0.8}
                  style={{ width: '100%', marginTop: 12 }}
                  onPress={() => handleBook(doc)}
                >
                  <LinearGradient colors={[Colors.primary, '#6C63FF']} style={styles.bookBtnFull} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                    <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '700' }}>Book</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))}
        </Animated.View>

        {/* Health Tips */}
        <Animated.View entering={FadeInDown.delay(800).springify()}>
          <Text style={[Typography.label(bigTextMode), { color: colors.textMuted, marginTop: Spacing.xl, marginBottom: Spacing.xl, textAlign: 'center' }]}>🩺 QUICK HEALTH TIPS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { title: 'Stay Hydrated', tip: 'Drink 8 glasses of water daily', icon: 'water', color: '#2196F3' },
              { title: 'Regular Checkups', tip: 'Visit your doctor every 6 months', icon: 'medkit', color: '#4CAF50' },
              { title: 'Mental Health', tip: 'Practice mindfulness 10 min/day', icon: 'leaf', color: '#7C4DFF' },
              { title: 'Sleep Well', tip: 'Maintain 7-8 hours of sleep', icon: 'moon', color: '#FF9800' },
            ].map((tip, i) => (
              <Animated.View key={tip.title} entering={FadeInRight.delay(850 + i * 80).springify()}>
                <View style={[styles.tipCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                  <View style={[styles.tipIcon, { backgroundColor: tip.color + '15' }]}>
                    <Ionicons name={tip.icon as any} size={20} color={tip.color} />
                  </View>
                  <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '700', marginTop: 8 }]}>{tip.title}</Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginTop: 2 }]}>{tip.tip}</Text>
                </View>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>


      {/* Emergency Modal */}
      <Modal
        visible={showEmergencyModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEmergencyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View 
            entering={FadeInUp.springify()}
            style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: Colors.healthRed + '40' }]}
          >
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="alert-circle" size={24} color={Colors.healthRed} />
                <Text style={[Typography.h2(bigTextMode), { color: Colors.healthRed, marginLeft: 10 }]}>Emergency Care</Text>
              </View>
              <Pressable onPress={() => setShowEmergencyModal(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            <View style={styles.modalBody}>
              <Text style={[Typography.body(bigTextMode), { color: colors.text, marginBottom: 20 }]}>
                Connecting you to our 24/7 Emergency Response Team. Please choose an option below:
              </Text>

              <TouchableOpacity 
                activeOpacity={0.8}
                style={[styles.emergencyActionBtn, { backgroundColor: Colors.healthRed }]}
                onPress={() => { setShowEmergencyModal(false); Alert.alert("Calling...", "Initiating emergency call..."); }}
              >
                <Ionicons name="call" size={24} color="#FFF" />
                <Text style={styles.emergencyBtnText}>Call Emergency (911)</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                activeOpacity={0.8}
                style={[styles.emergencyActionBtn, { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.divider, marginTop: 15 }]}
                onPress={() => { setShowEmergencyModal(false); router.push('/nearby-hospitals'); }}
              >
                <Ionicons name="navigate" size={24} color={colors.text} />
                <Text style={[styles.emergencyBtnText, { color: colors.text }]}>Find Nearest Hospital</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>

      {/* Consultation Modal */}
      <Modal
        visible={showConsultModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowConsultModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View 
            entering={FadeInUp.springify()}
            style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: Colors.primary + '40' }]}
          >
            <View style={styles.modalHeader}>
              <Text style={[Typography.h2(bigTextMode), { color: colors.text }]}>Start Consultation</Text>
              <Pressable onPress={() => setShowConsultModal(false)}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            <View style={styles.modalBody}>
              <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary, marginBottom: 25 }]}>
                How would you like to connect with our experts today?
              </Text>

              <TouchableOpacity 
                activeOpacity={0.8}
                style={[styles.consultOption, { borderColor: colors.cardBorder, backgroundColor: colors.background }]}
                onPress={() => { setShowConsultModal(false); router.push('/video-consult'); }}
              >
                <LinearGradient colors={[Colors.primary, '#6C63FF']} style={styles.consultIconWrap}>
                  <Ionicons name="videocam" size={24} color="#FFF" />
                </LinearGradient>
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700' }]}>Video Call</Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>Face-to-face with a specialist</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>

              <TouchableOpacity 
                activeOpacity={0.8}
                style={[styles.consultOption, { borderColor: colors.cardBorder, backgroundColor: colors.background, marginTop: 15 }]}
                onPress={() => { setShowConsultModal(false); router.push('/live-chat'); }}
              >
                <View style={[styles.consultIconWrap, { backgroundColor: '#4D96FF' }]}>
                  <Ionicons name="chatbubbles" size={24} color="#FFF" />
                </View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={[Typography.body(bigTextMode), { color: colors.text, fontWeight: '700' }]}>Live Chat</Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>Instant messaging assistance</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  notifBadge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.healthRed },
  aptCard: { borderRadius: BorderRadius.lg, borderWidth: 1, marginBottom: Spacing.sm, overflow: 'hidden' },
  aptTop: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base },
  aptAvatar: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  aptStatus: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  aptBottom: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.base, paddingVertical: 8, borderTopWidth: 1 },
  aptInfo: { flexDirection: 'row', alignItems: 'center' },
  specRow: { flexDirection: 'row', gap: 8 },
  specChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  docHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.lg, marginBottom: Spacing.md },
  docCard: { borderRadius: BorderRadius.xl, borderWidth: 1, marginBottom: Spacing.md, padding: Spacing.lg, alignItems: 'center', overflow: 'hidden' },
  docAvatarContainer: { position: 'relative', width: 80, height: 80, borderRadius: 24, backgroundColor: Colors.primary + '12', alignItems: 'center', justifyContent: 'center' },
  onlineStatusDot: { position: 'absolute', bottom: 4, right: 4, width: 16, height: 16, borderRadius: 8, backgroundColor: Colors.healthGreen, borderWidth: 3, borderColor: '#FFF' },
  docStatsRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  statText: { fontSize: 14, fontWeight: '700', color: Colors.healthOrange },
  statSubText: { fontSize: 12, color: '#999', marginLeft: 2 },
  statDivider: { width: 1, height: 12, backgroundColor: '#DDD', marginHorizontal: 12 },
  feeSection: { alignItems: 'center', marginVertical: 4 },
  feeAmount: { fontSize: 24, fontWeight: '800', color: Colors.primary },
  feeLabel: { fontSize: 10, color: '#999', marginTop: -2 },
  slotSection: { marginTop: 4 },
  bookBtnFull: { width: '100%', height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tipCard: { width: 140, padding: Spacing.base, borderRadius: BorderRadius.lg, borderWidth: 1, marginRight: 10 },
  tipIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  headerActions: { flexDirection: 'row', gap: 10, marginTop: Spacing.xl },
  actionCard: { flex: 1, paddingVertical: 16, paddingHorizontal: 12, borderRadius: BorderRadius.xl, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  actionIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  
  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  modalContent: { width: '100%', borderRadius: 25, borderWidth: 1, padding: Spacing.xl, overflow: 'hidden' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalBody: { width: '100%' },
  modalDocInfo: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  modalAvatar: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  modalDetailRow: { flexDirection: 'row', padding: 15, borderRadius: 15, marginBottom: 20 },
  modalDetailItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  modalDetailDivider: { width: 1, height: 20, backgroundColor: 'rgba(0,0,0,0.1)' },
  feeBreakdown: { gap: 8 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  dayChip: { padding: 12, borderRadius: 15, borderWidth: 1, alignItems: 'center', minWidth: 80 },
  dayLabel: { fontSize: 14, fontWeight: '700' },
  dayDate: { fontSize: 11, marginTop: 2 },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  timeChip: { paddingVertical: 10, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1, width: (width - 110) / 3, alignItems: 'center' },
  timeText: { fontSize: 13, fontWeight: '600' },

  // Emergency & Consult Specific
  emergencyActionBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 60, borderRadius: 18, gap: 12 },
  emergencyBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  consultOption: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 20, borderWidth: 1 },
  consultIconWrap: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
