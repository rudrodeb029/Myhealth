// HealthMind AI — Gradient Header Component
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Spacing } from '../../theme/spacing';
import { Colors } from '../../theme/colors';

interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  rightComponent?: React.ReactNode;
}

export function GradientHeader({ title, subtitle, rightComponent }: GradientHeaderProps) {
  const { colors, bigTextMode, mode } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={mode === 'dark' ? ['#1A1F38', '#0A0E21'] : ['#6C63FF', '#4A42D4']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { paddingTop: insets.top + Spacing.md }]}
    >
      <Animated.View entering={FadeInDown.springify()} style={styles.content}>
        <View style={styles.textContainer}>
          <Text style={[
            Typography.h2(bigTextMode),
            { color: '#FFFFFF' }
          ]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[
              Typography.body(bigTextMode),
              { color: 'rgba(255,255,255,0.7)', marginTop: 2 }
            ]}>
              {subtitle}
            </Text>
          )}
        </View>
        {rightComponent}
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
});
