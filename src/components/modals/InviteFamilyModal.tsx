import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useFamily } from '../../contexts/FamilyContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';
import { AppInput } from '../common/AppInput';

interface InviteFamilyModalProps {
  visible: boolean;
  onClose: () => void;
}

export const InviteFamilyModal = ({ visible, onClose }: InviteFamilyModalProps) => {
  const { colors } = useTheme();
  const { sendInvite, pendingRequests, acceptRequest, declineRequest } = useFamily();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!email || !email.includes('@')) return;
    setSending(true);
    await sendInvite(email);
    setSending(false);
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setEmail('');
    }, 3000);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <BlurView intensity={20} tint="dark" style={styles.overlay}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.container}
        >
          <View style={[styles.card, { backgroundColor: colors.background, borderColor: colors.cardBorder }]}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={[Typography.h3(), { color: colors.text }]}>Connect Family</Text>
              <Pressable onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={colors.textSecondary} />
              </Pressable>
            </View>

            {/* Pending Requests Section */}
            {pendingRequests.length > 0 && (
              <View style={styles.requestsSection}>
                <Text style={[Typography.label(), { color: colors.textMuted, marginBottom: Spacing.sm }]}>
                  PENDING REQUESTS
                </Text>
                {pendingRequests.map((req) => (
                  <View key={req.id} style={[styles.requestItem, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
                    <View style={styles.requestInfo}>
                      <Text style={[Typography.bodySmall(), { color: colors.text, fontWeight: '600' }]}>
                        {req.fromName}
                      </Text>
                      <Text style={[Typography.caption(), { color: colors.textSecondary }]}>
                        wants to connect
                      </Text>
                    </View>
                    <View style={styles.requestActions}>
                      <Pressable 
                        style={[styles.miniBtn, { backgroundColor: Colors.healthGreen + '20' }]} 
                        onPress={() => acceptRequest(req.id)}
                      >
                        <Ionicons name="checkmark" size={18} color={Colors.healthGreen} />
                      </Pressable>
                      <Pressable 
                        style={[styles.miniBtn, { backgroundColor: Colors.healthRed + '20', marginLeft: 8 }]} 
                        onPress={() => declineRequest(req.id)}
                      >
                        <Ionicons name="close" size={18} color={Colors.healthRed} />
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Invite Form */}
            <View style={styles.form}>
              <Text style={[Typography.bodySmall(), { color: colors.textSecondary, marginBottom: Spacing.md }]}>
                Send an invite to a family member's email to connect your health accounts.
              </Text>
              
              <AppInput
                placeholder="family@email.com"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                leftIcon="mail-outline"
                containerStyle={{ marginBottom: Spacing.lg }}
              />

              <Pressable 
                style={[styles.sendBtn, (!email || sending) && { opacity: 0.6 }]} 
                onPress={handleSend}
                disabled={!email || sending}
              >
                <LinearGradient
                  colors={sent ? [Colors.healthGreen, '#2ECC71'] : [Colors.primary, '#8E84FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.gradient}
                >
                  {sending ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.sendBtnText}>
                      {sent ? 'Invite Sent!' : 'Send Invitation'}
                    </Text>
                  )}
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </BlurView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: 400,
  },
  card: {
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  closeBtn: {
    padding: 4,
  },
  requestsSection: {
    marginBottom: Spacing.xl,
  },
  requestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  requestInfo: {
    flex: 1,
  },
  requestActions: {
    flexDirection: 'row',
  },
  miniBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    marginTop: Spacing.sm,
  },
  sendBtn: {
    height: 56,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Inter_600SemiBold',
  },
});
