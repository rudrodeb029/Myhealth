// HealthMind AI — Mini Bar Chart for weekly data
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withTiming, withDelay } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Spacing } from '../../theme/spacing';

interface MiniBarChartProps {
  data: number[];
  labels?: string[];
  maxValue?: number;
  barColor?: string;
  height?: number;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function MiniBarChart({
  data,
  labels = DAYS,
  maxValue,
  barColor = '#6C63FF',
  height = 60,
}: MiniBarChartProps) {
  const { colors, bigTextMode } = useTheme();
  const max = maxValue || Math.max(...data, 1);

  return (
    <View style={[styles.container, { height }]}>
      <View style={styles.barsRow}>
        {data.map((value, index) => {
          const barHeight = (value / max) * height * 0.75;
          return (
            <Animated.View
              key={index}
              entering={FadeInUp.delay(index * 80).springify()}
              style={styles.barWrapper}
            >
              <View style={styles.barContainer}>
                <Animated.View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: barColor,
                      opacity: index === data.length - 1 ? 1 : 0.5 + (index / data.length) * 0.5,
                    },
                  ]}
                />
              </View>
              <Text style={[Typography.caption(bigTextMode), { color: colors.textMuted, marginTop: 4 }]}>
                {labels[index]?.charAt(0)}
              </Text>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  barsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  barContainer: {
    justifyContent: 'flex-end',
  },
  bar: {
    width: 8,
    borderRadius: 4,
    minHeight: 4,
  },
});
