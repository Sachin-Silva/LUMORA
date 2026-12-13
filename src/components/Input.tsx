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

import { useAppTheme } from '@/theme/useAppTheme';
import type { FeatherIconName } from './Button';

interface InputProps extends TextInputProps {
  label: string;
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

  const borderColor = error
    ? theme.colors.danger
    : focused
      ? theme.colors.primary
      : theme.colors.border;

  const fieldBg = focused ? theme.colors.surface : theme.colors.surfaceElevated;

  return (
    <View style={styles.wrapper}>
      <Text
        style={[
          theme.typography.captionBold,
          { color: theme.colors.text, marginBottom: 6 },
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.fieldRow,
          focused && theme.shadows.subtle,
          {
            backgroundColor: fieldBg,
            borderColor,
            borderRadius: theme.radii.md,
            minHeight: theme.touchTarget.minSize + 2,
            paddingHorizontal: theme.spacing.sm,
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
                  : 'transparent',
                borderRadius: theme.radii.sm,
              },
            ]}
          >
            <Feather
              name={leftIcon}
              size={17}
              color={focused ? theme.colors.primary : theme.colors.textMuted}
            />
          </View>
        ) : null}
        <TextInput
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry={hidden}
          onFocus={(event) => {
            setFocused(true);
            rest.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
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
      </View>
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
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 11,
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
