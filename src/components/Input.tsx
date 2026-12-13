import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useAppTheme } from '@/theme/useAppTheme';
import type { FeatherIconName } from './Button';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: FeatherIconName;
  isPassword?: boolean;
  helperText?: string;
}

export function Input({
  label,
  error,
  leftIcon,
  isPassword = false,
  helperText,
  style,
  ...rest
}: InputProps) {
  const theme = useAppTheme();
  const [hidden, setHidden] = useState(isPassword);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const borderColor = error
    ? theme.colors.danger
    : focused
      ? theme.colors.primary
      : hovered
        ? theme.colors.primaryLight
        : theme.colors.border;

  const fieldBg =
    focused || hovered ? theme.colors.surface : theme.colors.surface;

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text
          style={[
            theme.typography.captionBold,
            { color: theme.colors.text, marginBottom: 6 },
          ]}
        >
          {label}
        </Text>
      ) : null}
      <Pressable
        onHoverIn={() => {
          setHovered(true);
          if (!focused) {
            scale.set(withSpring(1.008, { damping: 16, stiffness: 320 }));
          }
        }}
        onHoverOut={() => {
          setHovered(false);
          if (!focused) {
            scale.set(withSpring(1, { damping: 16, stiffness: 320 }));
          }
        }}
        accessible={false}
      >
        <Animated.View
          style={[
            styles.fieldRow,
            animatedStyle,
            (focused || hovered) && theme.shadows.subtle,
            {
              backgroundColor: fieldBg,
              borderColor,
              borderRadius: theme.radii.md + 2,
              minHeight: 54,
              paddingHorizontal: theme.spacing.sm + 2,
            },
          ]}
        >
          {leftIcon ? (
            <View
              style={[
                styles.iconPill,
                {
                  backgroundColor: focused
                    ? theme.colors.primarySoft
                    : hovered
                      ? theme.colors.surfaceElevated
                      : theme.colors.primarySoft,
                  borderRadius: theme.radii.sm,
                },
              ]}
            >
              <Feather
                name={leftIcon}
                size={17}
                color={
                  error
                    ? theme.colors.danger
                    : focused
                      ? theme.colors.primary
                      : theme.colors.accent
                }
              />
            </View>
          ) : null}
          <TextInput
            placeholderTextColor={theme.colors.textMuted}
            secureTextEntry={hidden}
            onFocus={(event) => {
              setFocused(true);
              scale.set(withSpring(1.012, { damping: 15, stiffness: 340 }));
              rest.onFocus?.(event);
            }}
            onBlur={(event) => {
              setFocused(false);
              scale.set(withSpring(1, { damping: 15, stiffness: 340 }));
              rest.onBlur?.(event);
            }}
            style={[
              theme.typography.body,
              styles.input,
              { color: theme.colors.text },
              style,
            ]}
            {...rest}
          />
          {isPassword ? (
            <Pressable
              onPress={() => setHidden((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
              style={styles.eyeButton}
              hitSlop={8}
            >
              <Feather
                name={hidden ? 'eye' : 'eye-off'}
                size={18}
                color={focused ? theme.colors.primary : theme.colors.textMuted}
              />
            </Pressable>
          ) : null}
        </Animated.View>
      </Pressable>
      {error ? (
        <View style={[styles.errorRow, { marginTop: theme.spacing.xxs + 2 }]}>
          <Feather name="alert-circle" size={14} color={theme.colors.danger} />
          <Text
            style={[
              theme.typography.caption,
              { color: theme.colors.danger, marginLeft: 5, flex: 1 },
            ]}
          >
            {error}
          </Text>
        </View>
      ) : helperText ? (
        <Text
          style={[
            theme.typography.caption,
            { color: theme.colors.textMuted, marginTop: theme.spacing.xxs },
          ]}
        >
          {helperText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  iconPill: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
  },
  eyeButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
