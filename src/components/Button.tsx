import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';

export type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  icon?: FeatherIconName;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;

  const palette = {
    primary: {
      bg: theme.colors.primary,
      border: theme.colors.primary,
      text: theme.colors.primaryText,
    },
    secondary: {
      bg: theme.colors.accentSoft,
      border: theme.colors.accentSoft,
      text: theme.colors.accent,
    },
    outline: {
      bg: 'transparent',
      border: theme.colors.border,
      text: theme.colors.text,
    },
    ghost: {
      bg: 'transparent',
      border: 'transparent',
      text: theme.colors.primary,
    },
    danger: {
      bg: theme.colors.dangerSoft,
      border: theme.colors.dangerSoft,
      text: theme.colors.danger,
    },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderRadius: theme.radii.md,
          minHeight: theme.touchTarget.minSize,
          paddingHorizontal: theme.spacing.lg,
          opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <View style={styles.content}>
          {icon ? (
            <Feather
              name={icon}
              size={18}
              color={palette.text}
              style={{ marginRight: theme.spacing.xs }}
            />
          ) : null}
          <Text style={[theme.typography.bodyMedium, { color: palette.text, fontWeight: '600' }]}>
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
