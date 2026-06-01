import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, Dimensions, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeIn, FadeInDown, FadeInUp, FadeInRight } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');

export default function ConfirmBookingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors, bigTextMode } = useTheme();
  const insets = useSafeAreaInsets();
  
  const [selectedPayment, setSelectedPayment] = useState('visa');

  const doctor = {
    name: params.doctorName as string || 'Dr. Sarah Ahmed',
    spec: params.doctorSpec as string || 'Cardiologist',
    avatar: params.doctorAvatar as string || '👩‍⚕️',
    fee: params.fee as string || '$25',
    date: params.date as string || 'May 13, 2024',
    time: params.time as string || '10:30 AM',
  };

  const consultationFee = parseFloat(doctor.fee.replace('$', '')) || 25;
  const adminFee = 2.50;
  const total = consultationFee + adminFee;

  const handleConfirm = () => {
    router.push({
      pathname: '/booking-success',
      params: {
        doctorName: doctor.name,
        doctorAvatar: doctor.avatar,
        date: doctor.date,
        time: doctor.time,
        fee: doctor.fee
      }
    });
  };

  const PAYMENT_METHODS = [
    { id: 'visa', name: 'Visa **** 4242', icon: 'card', color: '#1A1A1A' },
    { id: 'mastercard', name: 'Mastercard **** 8899', icon: 'card', color: '#EB001B' },
    { id: 'apple', name: 'Apple Pay', icon: 'logo-apple', color: '#000000' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { backgroundColor: colors.surface }]}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>Confirm Booking</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Booking Summary */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.doctorInfo}>
            <View style={[styles.avatarBox, { backgroundColor: Colors.primary + '15' }]}>
              <Text style={styles.avatarText}>{doctor.avatar}</Text>
            </View>
            <View style={styles.doctorText}>
              <Text style={[Typography.h3(bigTextMode), { color: colors.text }]}>{doctor.name}</Text>
              <Text style={[Typography.body(bigTextMode), { color: colors.textSecondary }]}>{doctor.spec}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.dateTimeRow}>
            <View style={styles.dateTimeItem}>
              <View style={[styles.iconCircle, { backgroundColor: Colors.primary + '15' }]}>
                <Ionicons name="calendar" size={18} color={Colors.primary} />
              </View>
              <View>
                <Text style={[styles.label, { color: colors.textMuted }]}>Date</Text>
                <Text style={[styles.value, { color: colors.text }]}>{doctor.date}</Text>
              </View>
            </View>
            <View style={styles.dateTimeItem}>
              <View style={[styles.iconCircle, { backgroundColor: Colors.healthGreen + '15' }]}>
                <Ionicons name="time" size={18} color={Colors.healthGreen} />
              </View>
              <View>
                <Text style={[styles.label, { color: colors.textMuted }]}>Time</Text>
                <Text style={[styles.value, { color: colors.text }]}>{doctor.time}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Payment Methods */}
        <Animated.View entering={FadeInDown.delay(200).springify()} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
          {PAYMENT_METHODS.map((method, index) => (
            <Animated.View key={method.id} entering={FadeInRight.delay(300 + index * 100).springify()}>
              <TouchableOpacity 
                onPress={() => setSelectedPayment(method.id)}
                style={[
                  styles.paymentOption, 
                  { backgroundColor: colors.surface, borderColor: selectedPayment === method.id ? Colors.primary : colors.cardBorder }
                ]}
              >
                <View style={[styles.paymentIcon, { backgroundColor: method.color }]}>
                  <Ionicons name={method.icon as any} size={20} color="#FFF" />
                </View>
                <Text style={[styles.paymentName, { color: colors.text }]}>{method.name}</Text>
                <View style={[styles.radio, { borderColor: selectedPayment === method.id ? Colors.primary : colors.textMuted }]}>
                  {selectedPayment === method.id && <View style={[styles.radioInner, { backgroundColor: Colors.primary }]} />}
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
          <TouchableOpacity style={styles.addPayment}>
            <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />
            <Text style={styles.addPaymentText}>Add New Payment Method</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Price Breakdown */}
        <Animated.View entering={FadeInDown.delay(500).springify()} style={[styles.priceCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Consultation Fee</Text>
            <Text style={[styles.priceValue, { color: colors.text }]}>${consultationFee.toFixed(2)}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Admin Fee</Text>
            <Text style={[styles.priceValue, { color: colors.text }]}>${adminFee.toFixed(2)}</Text>
          </View>
          <View style={styles.priceDivider} />
          <View style={styles.priceRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total Amount</Text>
            <Text style={[styles.totalValue, { color: Colors.primary }]}>${total.toFixed(2)}</Text>
          </View>
        </Animated.View>
      </ScrollView>

      {/* Confirm Button */}
      <Animated.View entering={FadeInUp.delay(600).springify()} style={[styles.footer, { paddingBottom: insets.bottom + 15, backgroundColor: colors.background }]}>
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
          <LinearGradient
            colors={[Colors.primary, '#6C63FF']}
            style={styles.gradient}
          >
            <Text style={styles.confirmText}>Pay & Confirm Booking</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" style={{ marginLeft: 8 }} />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  content: {
    padding: 20,
    paddingBottom: 120,
  },
  summaryCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 2,
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarBox: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 30,
  },
  doctorText: {
    marginLeft: 15,
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginVertical: 20,
  },
  dateTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  label: {
    fontSize: 12,
    marginBottom: 2,
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 15,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 12,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentName: {
    flex: 1,
    marginLeft: 15,
    fontWeight: '600',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  addPayment: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  addPaymentText: {
    color: Colors.primary,
    fontWeight: '600',
    marginLeft: 8,
  },
  priceCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 14,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  priceDivider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.05)',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  confirmBtn: {
    height: 56,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
