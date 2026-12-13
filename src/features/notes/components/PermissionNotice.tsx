import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { useAppTheme } from '@/theme/useAppTheme';
import type { PhotoSource } from '../media.service';

interface PermissionNoticeProps {
  source: PhotoSource;
  canAskAgain: boolean;
  onRetry: () => void;
  onOpenSettings: () => void;
  onDismiss: () => void;
}

export function PermissionNotice({
  source,
  canAskAgain,
  onRetry,
  onOpenSettings,
  onDismiss,
}: PermissionNoticeProps) {
  const theme = useAppTheme();
  const label = source === 'camera' ? 'Camera' : 'Photo Library';

  return (
    <View
      testID="permission-denied-notice"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.warningSoft,
          borderColor: theme.colors.warning,
          borderRadius: theme.radii.md,
          padding: theme.spacing.sm,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <Feather name="shield-off" size={18} color={theme.colors.warning} />
        <Text
          style={[
            theme.typography.captionBold,
            { color: theme.colors.text, marginLeft: 8, flex: 1 },
          ]}
        >
          {label} permission denied
        </Text>
        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Dismiss permission notice"
          style={styles.dismissBtn}
          hitSlop={8}
        >
          <Feather name="x" size={16} color={theme.colors.textSecondary} />
        </Pressable>
      </View>

      <Text
        style={[
          theme.typography.caption,
          { color: theme.colors.textSecondary, marginTop: 4 },
        ]}
      >
        {canAskAgain
          ? `LUMORA needs ${label.toLowerCase()} access to attach a personal photo to this favourite book. You can try granting access again.`
          : `${label} access is turned off in system settings. Enable it in Settings to attach photos to your reading list.`}
      </Text>

      <View style={[styles.actions, { marginTop: theme.spacing.sm }]}>
        {canAskAgain ? (
          <Button
            label="Try Again"
            icon="refresh-cw"
            variant="secondary"
            onPress={onRetry}
            style={styles.actionBtn}
          />
        ) : null}
        <Button
          label="Open Settings"
          icon="settings"
          variant="outline"
          onPress={onOpenSettings}
          style={styles.actionBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dismissBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    minWidth: 120,
  },
});
