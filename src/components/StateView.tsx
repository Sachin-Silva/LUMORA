import Feather from '@expo/vector-icons/Feather';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';
import { Button, type FeatherIconName } from './Button';

interface StateViewProps {
  variant: 'loading' | 'error' | 'empty';
  title: string;
  description?: string;
  icon?: FeatherIconName;
  actionLabel?: string;
  onAction?: () => void;
}

export function StateView({
  variant,
  title,
  description,
  icon,
  actionLabel,
  onAction,
}: StateViewProps) {
  const theme = useAppTheme();

  const resolvedIcon: FeatherIconName =
    icon ?? (variant === 'error' ? 'wifi-off' : 'book-open');

  const badgeBg =
    variant === 'error' ? theme.colors.dangerSoft : theme.colors.primarySoft;
  const iconColor =
    variant === 'error' ? theme.colors.danger : theme.colors.primary;

  return (
    <View style={[styles.container, { padding: theme.spacing.xl }]}>
      {variant === 'loading' ? (
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: theme.colors.primarySoft, marginBottom: theme.spacing.md },
          ]}
        >
          <ActivityIndicator size="small" color={theme.colors.primary} />
        </View>
      ) : (
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: badgeBg, marginBottom: theme.spacing.md },
          ]}
        >
          <Feather name={resolvedIcon} size={28} color={iconColor} />
        </View>
      )}
      <Text
        style={[
          theme.typography.heading,
          { color: theme.colors.text, textAlign: 'center' },
        ]}
      >
        {title}
      </Text>
      {description ? (
        <Text
          style={[
            theme.typography.body,
            {
              color: theme.colors.textSecondary,
              textAlign: 'center',
              marginTop: theme.spacing.xs,
              maxWidth: 320,
            },
          ]}
        >
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <View style={{ marginTop: theme.spacing.lg }}>
          <Button
            label={actionLabel}
            onPress={onAction}
            icon={variant === 'error' ? 'refresh-cw' : 'compass'}
            variant={variant === 'error' ? 'primary' : 'secondary'}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 260,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
