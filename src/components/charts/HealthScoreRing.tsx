// HealthMind AI — Animated Health Score Ring
import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
  useAnimatedStyle,
  withSpring,
  FadeIn,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../contexts/ThemeContext';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface HealthScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export function HealthScoreRing({
  score,
  size = 140,
  strokeWidth = 12,
  showLabel = true,
}: HealthScoreRingProps) {
  const { colors, bigTextMode } = useTheme();
  const progress = useSharedValue(0);
  const displayScore = useSharedValue(0);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  useEffect(() => {
    progress.value = withTiming(score / 100, {
      duration: 1500,
      easing: Easing.out(Easing.cubic),
    });
    displayScore.value = withTiming(score, {
      duration: 1500,
      easing: Easing.out(Easing.cubic),
    });
  }, [score]);

  const getColor = () => {
    if (score >= 80) return Colors.healthGreen;
    if (score >= 60) return Colors.healthYellow;
    if (score >= 40) return Colors.healthOrange;
    return Colors.healthRed;
  };

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: withSpring(progress.value > 0.5 ? 0.3 : 0.1),
  }));

  const scoreColor = getColor();

  return (
    <Animated.View entering={FadeIn.delay(200)} style={[styles.container, { width: size, height: size }]}>
      {/* Glow effect */}
      <Animated.View
        style={[
          styles.glow,
          { width: size + 20, height: size + 20, borderRadius: (size + 20) / 2, backgroundColor: scoreColor },
          glowStyle,
        ]}
      />

      <Svg width={size} height={size} style={styles.svg}>
        {/* Background circle */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke={colors.divider}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <AnimatedCircle
          cx={center}
          cy={center}
          r={radius}
          stroke={scoreColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>

      {/* Score text */}
      {showLabel && (
        <View style={[styles.labelContainer, { width: size, height: size }]}>
          <Text style={[Typography.number(bigTextMode), { color: colors.text, fontSize: size * 0.35, fontWeight: '800' }]}>
            {score}
          </Text>
        </View>
      )}

    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  glow: {
    position: 'absolute',
  },
  labelContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
