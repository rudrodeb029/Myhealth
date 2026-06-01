// HealthMind AI — Streak Badge Component
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withRepeat, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';

interface StreakBadgeProps {
  count: number;
  label?: string;
}

export function StreakBadge({ count, label = 'Day Streak' }: StreakBadgeProps) {
  const { colors, bigTextMode, mode } = useTheme();

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: withRepeat(withTiming(1.1, { duration: 1500 }), -1, true) },
    ],
    opacity: withRepeat(withTiming(0.8, { duration: 1500 }), -1, true),
  }));

  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: mode === 'dark' ? 'rgba(255, 149, 0, 0.1)' : 'rgba(255, 149, 0, 0.05)',
        borderColor: mode === 'dark' ? 'rgba(255, 149, 0, 0.3)' : 'rgba(255, 149, 0, 0.2)'
      }
    ]}>
      <Animated.View style={[styles.flameContainer, pulseStyle]}>
        <Ionicons name="flame" size={18} color={Colors.healthOrange} />
      </Animated.View>
      <View style={styles.textContainer}>
        <Text style={[Typography.h4(bigTextMode), { color: colors.text, lineHeight: 20 }]}>
          {count}
        </Text>
        <Text style={[Typography.caption(bigTextMode), { color: colors.textSecondary, marginLeft: 4, fontSize: 10 }]}>
          {label}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  flameContainer: {
    marginRight: 6,
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
});

