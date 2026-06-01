// HealthMind AI — Mood Indicator Component
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';
import { Colors } from '../../theme/colors';

const MOODS = {
  happy: { emoji: '😊', label: 'Happy', color: Colors.moodHappy },
  neutral: { emoji: '😐', label: 'Neutral', color: Colors.moodNeutral },
  sad: { emoji: '😢', label: 'Sad', color: Colors.moodSad },
  angry: { emoji: '😡', label: 'Angry', color: Colors.moodAngry },
  anxious: { emoji: '😰', label: 'Anxious', color: Colors.moodAnxious },
  tired: { emoji: '😴', label: 'Tired', color: Colors.moodTired },
};

type MoodType = keyof typeof MOODS;

interface MoodIndicatorProps {
  mood: MoodType;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  onPress?: () => void;
}

export function MoodIndicator({ mood, size = 'medium', showLabel = true, onPress }: MoodIndicatorProps) {
  const { colors, bigTextMode } = useTheme();
  const scale = useSharedValue(1);
  const moodData = MOODS[mood as MoodType] || MOODS.neutral;


  const emojiSize = size === 'large' ? 48 : size === 'medium' ? 36 : 24;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View entering={FadeInUp.springify()}>
      <Pressable
        onPressIn={() => { scale.value = withSpring(1.15); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={onPress}
      >
        <Animated.View style={[styles.container, animatedStyle]}>
          <View style={[styles.emojiCircle, {
            backgroundColor: moodData.color + '20',
            width: emojiSize * 1.6,
            height: emojiSize * 1.6,
            borderRadius: emojiSize * 0.8,
          }]}>
            <Text style={{ fontSize: emojiSize }}>{moodData.emoji}</Text>
          </View>
          {showLabel && (
            <Text style={[
              Typography.bodySmall(bigTextMode),
              { color: colors.textSecondary, marginTop: Spacing.xs }
            ]}>
              {moodData.label}
            </Text>
          )}
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

// Horizontal mood selector row
interface MoodSelectorProps {
  selectedMood: MoodType;
  onSelectMood: (mood: MoodType) => void;
}

export function MoodSelector({ selectedMood, onSelectMood }: MoodSelectorProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.selectorRow}>
      {(Object.keys(MOODS) as MoodType[]).map((moodKey) => {
        const isSelected = moodKey === selectedMood;
        return (
          <Pressable
            key={moodKey}
            onPress={() => onSelectMood(moodKey)}
            style={[
              styles.selectorItem,
              isSelected && {
                backgroundColor: MOODS[moodKey].color + '20',
                borderColor: MOODS[moodKey].color,
                borderWidth: 2,
              },
            ]}
          >
            <Text style={{ fontSize: 28 }}>{MOODS[moodKey].emoji}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export { MOODS, MoodType };

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  emojiCircle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.sm,
  },
  selectorItem: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
});
