// HealthMind AI — AI Insight Card
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius, Shadows } from '../../theme/spacing';
import { Colors } from '../../theme/colors';

interface AIInsightCardProps {
  title: string;
  detail: string;
  type?: 'info' | 'warning' | 'success' | 'critical';
  delay?: number;
}

const typeConfig = {
  info: { icon: 'sparkles' as const, gradient: ['#6C63FF', '#4A42D4'], color: '#6C63FF' },
  warning: { icon: 'warning' as const, gradient: ['#FF9100', '#FF6D00'], color: '#FF9100' },
  success: { icon: 'checkmark-circle' as const, gradient: ['#00E676', '#00B8D4'], color: '#00E676' },
  critical: { icon: 'alert-circle' as const, gradient: ['#FF5252', '#D50000'], color: '#FF5252' },
};

export function AIInsightCard({ title, detail, type = 'info', delay = 0 }: AIInsightCardProps) {
  const { colors, bigTextMode, mode } = useTheme();
  const config = typeConfig[type];

  return (
    <Animated.View entering={FadeInRight.delay(delay).springify()} style={[Shadows.md]}>
      <View style={[styles.container, { backgroundColor: mode === 'dark' ? colors.surface : colors.card }]}>
        <View style={styles.header}>
          <LinearGradient
            colors={config.gradient}
            style={styles.iconContainer}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name={config.icon} size={18} color="#FFF" />
          </LinearGradient>
          <View style={styles.aiTag}>
            <Text style={styles.aiTagText}>AI</Text>
          </View>
        </View>
        <Text style={[Typography.bodySmall(bigTextMode), { color: colors.text, fontWeight: '600', marginTop: Spacing.sm }]}>
          {title}
        </Text>
        <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginTop: 4 }]} numberOfLines={2}>
          {detail}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.base,
    borderLeftWidth: 3,
    borderLeftColor: '#6C63FF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiTag: {
    backgroundColor: '#6C63FF20',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  aiTagText: {
    color: '#6C63FF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
