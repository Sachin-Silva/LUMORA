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
  label?: string;
  error?: string;
  leftIcon?: FeatherIconName;
  isPassword?: boolean;
  helperText?: string;
  compact?: boolean;
}

export function Input({
  label,
  error,
  leftIcon,
  isPassword = false,
  helperText,
  compact = false,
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
      <View
        style={[
          styles.fieldRow,
          {
            backgroundColor: theme.colors.surface,
            borderColor,
            borderRadius: theme.radii.md,
            minHeight: compact ? theme.touchTarget.minSize : 50,
            paddingHorizontal: theme.spacing.sm + 2,
          },
        ]}
      >
        {leftIcon ? (
          <Feather
            name={leftIcon}
            size={17}
            color={
              error
                ? theme.colors.danger
                : focused
                  ? theme.colors.primary
                  : theme.colors.textMuted
            }
            style={{ marginRight: 10 }}
          />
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
            compact && styles.compactInput,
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
              size={17}
              color={theme.colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View style={[styles.errorRow, { marginTop: 5 }]}>
          <Feather name="alert-circle" size={13} color={theme.colors.danger} />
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
            { color: theme.colors.textMuted, marginTop: 4 },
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
    borderWidth: 1,
  },
  input: {
    flex: 1,
    paddingVertical: 11,
  },
  compactInput: {
    paddingVertical: 8,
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
