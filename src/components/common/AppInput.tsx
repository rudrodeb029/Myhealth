import React, { useState } from 'react';
import { 
  View, 
  TextInput, 
  StyleSheet, 
  Text, 
  Animated, 
  Platform, 
  TextInputProps,
  Pressable
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { Colors } from '../../theme/colors';
import { Typography } from '../../theme/typography';
import { Spacing, BorderRadius } from '../../theme/spacing';

interface AppInputProps extends TextInputProps {
  label?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  error?: string;
  containerStyle?: any;
}

export const AppInput: React.FC<AppInputProps> = ({
  label,
  leftIcon,
  rightIcon,
  onRightIconPress,
  error,
  containerStyle,
  style,
  ...props
}) => {
  const { colors, isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [focusAnim] = useState(new Animated.Value(0));

  const handleFocus = (e: any) => {
    setIsFocused(true);
    Animated.timing(focusAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
    props.onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    Animated.timing(focusAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
    props.onBlur?.(e);
  };

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.cardBorder, Colors.primary],
  });

  const backgroundColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [colors.surface, isDark ? '#242942' : '#F0F2FF'],
  });

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[Typography.label(), { color: colors.textSecondary, marginBottom: 8 }]}>
          {label}
        </Text>
      )}
      
      <Animated.View 
        style={[
          styles.inputWrapper, 
          { 
            borderColor, 
            backgroundColor,
            minHeight: props.multiline ? 100 : 56,
            alignItems: props.multiline ? 'flex-start' : 'center',
            shadowColor: Colors.primary,
            shadowOpacity: focusAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.15],
            }),
            shadowRadius: focusAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 10],
            }),
            elevation: isFocused ? 4 : 0,
          }
        ]}
      >
        {leftIcon && (
          <Ionicons 
            name={leftIcon} 
            size={20} 
            color={isFocused ? Colors.primary : colors.textMuted} 
            style={[styles.leftIcon, props.multiline && { marginTop: Spacing.md }]} 
          />
        )}
        
        <TextInput
          style={[
            styles.input, 
            { color: colors.text },
            props.multiline && { textAlignVertical: 'top' },
            Platform.OS === 'web' && ({ outlineStyle: 'none' } as any),
            style
          ]}
          placeholderTextColor={colors.textMuted}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />

        {rightIcon && (
          <Pressable onPress={onRightIconPress} style={styles.rightIcon}>
            <Ionicons 
              name={rightIcon} 
              size={20} 
              color={colors.textMuted} 
            />
          </Pressable>
        )}
      </Animated.View>

      {error && (
        <Text style={[Typography.caption(), { color: Colors.healthRed, marginTop: 4 }]}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Spacing.md,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.md,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 2 },
      },
      android: {
        elevation: 2,
      },
    }),
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif',
    fontWeight: '500',
    paddingVertical: Spacing.md,
  },
  leftIcon: {
    marginRight: 12,
  },
  rightIcon: {
    marginLeft: 12,
    padding: 4,
  },
});
