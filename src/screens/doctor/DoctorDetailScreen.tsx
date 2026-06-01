import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown, FadeInUp, FadeInRight } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';
import { DOCTORS } from '../../types/mood';

const { width } = Dimensions.get('window');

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

export default function DoctorDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors, bigTextMode } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [selectedDay, setSelectedDay] = useState(BOOKING_DAYS[0]);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[1]);

  // Find doctor by ID or fallback to params
  const doctorData = DOCTORS.find(d => d.id === params.id);
  
  const doctor = {
    name: params.name || doctorData?.name || 'Dr. Sarah Ahmed',
    spec: params.spec || doctorData?.spec || 'Cardiologist',
    rating: params.rating || doctorData?.rating || '4.9',
    reviews: params.reviews || doctorData?.reviews || '342',
    exp: params.exp || doctorData?.exp || '12 yrs',
    avatar: params.avatar || doctorData?.avatar || '👩‍⚕️',
    fee: params.fee || doctorData?.fee || '$25',
    bio: doctorData?.bio || 'Specialist in cardiovascular diseases with over 12 years of experience. Graduated from Stanford Medical School. Dedicated to providing the best heart care with advanced technology and compassionate treatment.',
    skills: doctorData?.skills || ['General Health', 'Heart Surgery', 'Blood Pressure', 'Pediatrics', 'Chronic Care'],
    education: doctorData?.education || [
      { degree: 'MD - Cardiology', school: 'Stanford Medical School', year: '2014' },
      { degree: 'MBBS', school: 'Harvard University', year: '2010' },
    ],
    experience: doctorData?.experience || [
      { role: 'Senior Cardiologist', hospital: 'City Heart Center', period: '2018 - Present' },
      { role: 'Surgeon', hospital: 'General Hospital', period: '2014 - 2017' },
    ]
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${doctor.name} on HealthMind AI!`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleBook = () => {
    router.push({
      pathname: '/confirm-booking',
      params: {
        doctorName: doctor.name,
        doctorSpec: doctor.spec,
        doctorAvatar: doctor.avatar,
        date: selectedDay.label,
        time: selectedTime,
        fee: doctor.fee
      }
    });
  };

  return (
    <Animated.View entering={FadeIn.duration(600)} style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Custom Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.surface }]}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>Doctor Profile</Text>
        <TouchableOpacity onPress={handleShare} style={[styles.backBtn, { backgroundColor: colors.surface }]}>
          <Ionicons name="share-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Background Gradient Decorative Element */}
        <LinearGradient
          colors={[Colors.primary + '10', 'transparent']}
          style={styles.heroBackground}
        />

        {/* Profile Card */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.profileSection}>
          <View style={styles.avatarWrapper}>
            <LinearGradient 
              colors={[Colors.primary, '#6C63FF']} 
              style={styles.avatarGlow} 
              start={{ x: 0, y: 0 }} 
              end={{ x: 1, y: 1 }}
            />
            <View style={[styles.avatarContainer, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <Text style={styles.avatarEmoji}>{doctor.avatar}</Text>
            </View>
            <View style={[styles.onlineDot, { borderColor: colors.background }]} />
          </View>
          
          <Text style={[Typography.h2(bigTextMode), { color: colors.text, marginTop: 20 }]}>{doctor.name}</Text>
          <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary, marginBottom: 10 }]}>{doctor.spec}</Text>
          
          <View style={styles.statsContainer}>
            <Animated.View entering={FadeInDown.delay(200).springify()} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={[styles.statIconBox, { backgroundColor: Colors.healthOrange + '15' }]}>
                <Ionicons name="star" size={20} color={Colors.healthOrange} />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>{doctor.rating}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Rating</Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(300).springify()} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={[styles.statIconBox, { backgroundColor: Colors.healthGreen + '15' }]}>
                <Ionicons name="medal" size={20} color={Colors.healthGreen} />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>{doctor.exp}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Exp.</Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(400).springify()} style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
              <View style={[styles.statIconBox, { backgroundColor: Colors.primary + '15' }]}>
                <Ionicons name="people" size={20} color={Colors.primary} />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>{doctor.reviews}</Text>
              <Text style={[styles.statLabel, { color: colors.textMuted }]}>Reviews</Text>
            </Animated.View>
          </View>
        </Animated.View>

        {/* Bio */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>About Doctor</Text>
          <Text style={[Typography.bodySmall(bigTextMode), { color: colors.textSecondary, lineHeight: 22 }]}>
            {doctor.bio}
          </Text>
        </Animated.View>

        {/* Skills */}
        <Animated.View entering={FadeInDown.delay(250).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Skills & Specialities</Text>
          <View style={styles.skillsContainer}>
            {doctor.skills.map((skill, index) => (
              <View key={index} style={[styles.skillTag, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                <Ionicons name="checkmark-circle" size={14} color={Colors.healthGreen} />
                <Text style={[styles.skillText, { color: colors.textSecondary }]}>{skill}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Education & Experience Sections (Professional Layout) */}
        <Animated.View entering={FadeInDown.delay(300).springify()} style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="school" size={20} color={Colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Education</Text>
          </View>
          {doctor.education.map((edu, index) => (
            <View key={index} style={[styles.infoItem, index === doctor.education.length - 1 && { marginBottom: 0 }]}>
              <View style={{ flex: 1 }}>
                <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '700' }]}>{edu.degree}</Text>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>{edu.school} • {edu.year}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(350).springify()} style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.cardHeader}>
            <Ionicons name="briefcase" size={20} color={Colors.healthGreen} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Work Experience</Text>
          </View>
          {doctor.experience.map((exp, index) => (
            <View key={index} style={[styles.infoItem, index === doctor.experience.length - 1 && { marginBottom: 0 }]}>
              <View style={{ flex: 1 }}>
                <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '700' }]}>{exp.role}</Text>
                <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary }]}>{exp.hospital} • {exp.period}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* Availability */}
        <Animated.View entering={FadeInDown.delay(400).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Availability</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {BOOKING_DAYS.map((day, idx) => {
                const active = selectedDay.id === day.id;
                return (
                  <Animated.View key={day.id} entering={FadeInRight.delay(450 + idx * 50).springify()}>
                    <TouchableOpacity 
                      onPress={() => setSelectedDay(day)}
                      style={[styles.dayChip, { 
                        backgroundColor: active ? Colors.primary : colors.surface, 
                        borderColor: active ? Colors.primary : colors.cardBorder 
                      }]}
                    >
                      <Text style={[styles.dayLabel, { color: active ? '#FFF' : colors.text }]}>{day.label}</Text>
                      <Text style={[styles.dayDate, { color: active ? 'rgba(255,255,255,0.8)' : colors.textMuted }]}>{day.date}</Text>
                    </TouchableOpacity>
                  </Animated.View>
                );
              })}
            </View>
          </ScrollView>

          <View style={styles.timeGrid}>
            {TIME_SLOTS.map((time, idx) => {
              const active = selectedTime === time;
              return (
                <Animated.View key={time} entering={FadeInUp.delay(600 + idx * 50).springify()}>
                  <TouchableOpacity 
                    onPress={() => setSelectedTime(time)}
                    style={[styles.timeChip, { 
                      backgroundColor: active ? Colors.primary + '15' : colors.surface, 
                      borderColor: active ? Colors.primary : colors.cardBorder 
                    }]}
                  >
                    <Text style={[styles.timeText, { color: active ? Colors.primary : colors.text }]}>{time}</Text>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>
        </Animated.View>

        {/* Reviews Preview */}
        <Animated.View entering={FadeInDown.delay(800).springify()} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Patient Reviews</Text>
            <TouchableOpacity><Text style={{ color: Colors.primary, fontWeight: '600' }}>See All</Text></TouchableOpacity>
          </View>
          <View style={[styles.reviewCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
            <View style={styles.reviewHeader}>
              <View style={styles.reviewerInfo}>
                <View style={styles.reviewerAvatar}><Text>👤</Text></View>
                <View style={{ marginLeft: 10 }}>
                  <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '700' }]}>Alex Johnson</Text>
                  <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>2 days ago</Text>
                </View>
              </View>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={12} color={Colors.healthOrange} />
                <Text style={styles.ratingText}>5.0</Text>
              </View>
            </View>
            <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginTop: 10 }]}>
              "Great experience! The doctor was very patient and explained everything clearly. Highly recommended."
            </Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Floating Bottom Bar */}
      <Animated.View entering={FadeInUp.delay(900).springify()} style={[styles.bottomBar, { paddingBottom: insets.bottom + 15, backgroundColor: colors.background }]}>
        <View style={styles.priceContainer}>
          <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted }]}>Consultation Fee</Text>
          <Text style={[Typography.h2(bigTextMode), { color: Colors.primary }]}>{doctor.fee}</Text>
        </View>
        <TouchableOpacity activeOpacity={0.9} style={styles.bookBtn} onPress={handleBook}>
          <LinearGradient colors={[Colors.primary, '#6C63FF']} style={styles.gradientBtn} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <Text style={styles.bookBtnText}>Confirm Booking</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" style={{ marginLeft: 8 }} />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroBackground: { position: 'absolute', top: 0, left: 0, right: 0, height: 350, borderBottomLeftRadius: 60, borderBottomRightRadius: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 15, zIndex: 10 },
  backBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  profileSection: { alignItems: 'center', paddingVertical: 30 },
  avatarWrapper: { position: 'relative', width: 130, height: 130, alignItems: 'center', justifyContent: 'center' },
  avatarGlow: { position: 'absolute', width: 125, height: 125, borderRadius: 45, opacity: 0.2 },
  avatarContainer: { width: 110, height: 110, borderRadius: 38, alignItems: 'center', justifyContent: 'center', borderWidth: 2, zIndex: 1 },
  avatarEmoji: { fontSize: 55 },
  onlineDot: { position: 'absolute', bottom: 12, right: 12, width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.healthGreen, borderWidth: 3, zIndex: 2 },
  statsContainer: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: 20, marginTop: 30, gap: 12 },
  statCard: { flex: 1, paddingVertical: 18, borderRadius: 24, alignItems: 'center', borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  statIconBox: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { fontSize: 18, fontWeight: '800', marginBottom: 2 },
  statLabel: { fontSize: 12, fontWeight: '600' },
  section: { paddingHorizontal: 20, marginTop: 35 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 15 },
  dayChip: { padding: 15, borderRadius: 18, borderWidth: 1, alignItems: 'center', minWidth: 85 },
  dayLabel: { fontSize: 14, fontWeight: '700' },
  dayDate: { fontSize: 11, marginTop: 2 },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  timeChip: { paddingVertical: 12, paddingHorizontal: 15, borderRadius: 15, borderWidth: 1, width: (width - 64) / 3, alignItems: 'center' },
  timeText: { fontSize: 14, fontWeight: '600' },
  reviewCard: { padding: 16, borderRadius: 20, borderWidth: 1 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reviewerInfo: { flexDirection: 'row', alignItems: 'center' },
  reviewerAvatar: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#EEE', alignItems: 'center', justifyContent: 'center' },
  ratingBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.healthOrange + '15', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  ratingText: { fontSize: 12, fontWeight: '700', color: Colors.healthOrange, marginLeft: 4 },
  bottomBar: { position: 'absolute', bottom: 0, width: '100%', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)' },
  priceContainer: { flex: 1 },
  bookBtn: { flex: 1.5, height: 56, borderRadius: 18, overflow: 'hidden' },
  gradientBtn: { width: '100%', height: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  bookBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  skillTag: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 15, borderRadius: 12, borderWidth: 1, gap: 6 },
  skillText: { fontSize: 13, fontWeight: '700' },
  infoItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 20 },
  infoCard: { marginHorizontal: 20, marginTop: 20, padding: 20, borderRadius: 24, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 10 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
});
