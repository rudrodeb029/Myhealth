// HealthMind AI — Glassmorphic Bento Card Component
import React from 'react';
import { View, StyleSheet, Pressable, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
  FadeInDown,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { BorderRadius, Shadows, Spacing } from '../../theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface BentoCardProps {
  children: React.ReactNode;
  size?: 'small' | 'medium' | 'large' | 'wide';
  style?: ViewStyle;
  onPress?: () => void;
  gradientColors?: string[];
  delay?: number;
  glowColor?: string;
}

export function BentoCard({
  children,
  size = 'small',
  style,
  onPress,
  gradientColors,
  delay = 0,
  glowColor,
}: BentoCardProps) {
  const { colors, mode } = useTheme();
  const pressed = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(pressed.value, [0, 1], [1, 0.97]) },
    ],
  }));

  const sizeStyle = getSizeStyle(size);

  const defaultGradient = mode === 'dark'
    ? ['rgba(30, 35, 64, 0.8)', 'rgba(26, 31, 56, 0.6)']
    : ['rgba(255, 255, 255, 0.95)', 'rgba(245, 247, 255, 0.9)'];

  return (
    <Animated.View
      entering={FadeInDown.delay(delay).springify().damping(18)}
      style={[sizeStyle.flex ? { flex: sizeStyle.flex } : { width: sizeStyle.width }, style]}
    >
      <AnimatedPressable
        style={[
          styles.container, 
          sizeStyle, 
          animatedStyle, 
          glowColor ? Shadows.glow(glowColor) : Shadows.md
        ]}
        onPressIn={() => { pressed.value = withSpring(1, { damping: 15 }); }}
        onPressOut={() => { pressed.value = withSpring(0, { damping: 15 }); }}
        onPress={onPress}
      >
        <LinearGradient
          colors={gradientColors || defaultGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            {
              borderColor: colors.cardBorder,
            },
          ]}
        >
          {children}
        </LinearGradient>
      </AnimatedPressable>
    </Animated.View>

  );
}

function getSizeStyle(size: string): ViewStyle {
  switch (size) {
    case 'large':
      return { flex: 2 };
    case 'wide':
      return { width: '100%' };
    case 'medium':
      return { flex: 1, height: 190 };
    default:
      return { flex: 1, height: 150 };
  }
}


const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.xl,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.base,
  },
});
