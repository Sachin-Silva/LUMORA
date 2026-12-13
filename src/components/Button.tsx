import Feather from '@expo/vector-icons/Feather';
import { useState, type ComponentProps } from 'react';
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
  const [hovered, setHovered] = useState(false);

  const palette = {
    primary: {
      bg: hovered ? theme.colors.primaryHover : theme.colors.primary,
      border: hovered ? theme.colors.primaryHover : theme.colors.primary,
      text: theme.colors.primaryText,
    },
    secondary: {
      bg: hovered ? theme.colors.surfaceMuted : theme.colors.primarySoft,
      border: 'transparent',
      text: theme.colors.primary,
    },
    outline: {
      bg: hovered ? theme.colors.surfaceElevated : theme.colors.surface,
      border: hovered ? theme.colors.borderStrong : theme.colors.border,
      text: theme.colors.text,
    },
    ghost: {
      bg: hovered ? theme.colors.surfaceElevated : 'transparent',
      border: 'transparent',
      text: theme.colors.primary,
    },
    danger: {
      bg: hovered ? theme.colors.dangerSoft : theme.colors.surface,
      border: hovered ? theme.colors.danger : theme.colors.border,
      text: theme.colors.danger,
    },
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => {
        if (!isDisabled) setHovered(true);
      }}
      onHoverOut={() => setHovered(false)}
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
          opacity: isDisabled ? 0.5 : pressed ? 0.88 : 1,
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
              size={17}
              color={palette.text}
              style={{ marginRight: theme.spacing.xs }}
            />
          ) : null}
          <Text
            style={[
              theme.typography.bodyMedium,
              { color: palette.text, fontWeight: '600' },
            ]}
          >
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
