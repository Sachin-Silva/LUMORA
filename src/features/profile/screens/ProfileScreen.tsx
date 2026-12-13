import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Button, type FeatherIconName } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { logoutUser } from '@/features/auth/auth.slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import type { ThemeMode } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: FeatherIconName }[] = [
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
  { mode: 'system', label: 'System', icon: 'smartphone' },
];

export function ProfileScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const themeMode = useAppSelector((state) => state.theme.mode);
  const favouriteItems = useAppSelector((state) => state.favourites.items);
  const favouriteOrder = useAppSelector((state) => state.favourites.order);

  const totalFavourites = favouriteOrder.length;
  const totalNotes = Object.values(favouriteItems).filter((item) =>
    Boolean(item.note?.text?.trim())
  ).length;
  const totalPhotos = Object.values(favouriteItems).filter((item) =>
    Boolean(item.note?.photoUri)
  ).length;

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'LUMORA Reader';

  const handleThemeChange = (mode: ThemeMode) => {
    void dispatch(setPersistedThemeMode(mode));
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign out of LUMORA?',
      'Your secure authentication token will be removed from device Keychain/Keystore.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            void dispatch(logoutUser());
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer edges={['top']}>
      <ScrollView
        contentContainerStyle={{
          padding: theme.spacing.md,
          paddingBottom: theme.spacing.xxxl,
          gap: theme.spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[theme.typography.title, { color: theme.colors.text }]}>
          Profile & Settings
        </Text>

        {/* User Card */}
        <View
          style={[
            styles.card,
            theme.shadows.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
              padding: theme.spacing.lg,
            },
          ]}
        >
          <View style={styles.userRow}>
            {user?.image ? (
              <Image
                source={{ uri: user.image }}
                style={[
                  styles.avatar,
                  { backgroundColor: theme.colors.surfaceElevated },
                ]}
                contentFit="cover"
              />
            ) : (
              <View
                style={[
                  styles.avatar,
                  styles.avatarPlaceholder,
                  { backgroundColor: theme.colors.primarySoft },
                ]}
              >
                <Feather name="user" size={28} color={theme.colors.primary} />
              </View>
            )}

            <View style={{ marginLeft: theme.spacing.md, flex: 1 }}>
              <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
                {fullName}
              </Text>
              {user?.username ? (
                <Text
                  style={[
                    theme.typography.captionBold,
                    { color: theme.colors.primary, marginTop: 2 },
                  ]}
                >
                  @{user.username}
                </Text>
              ) : null}
              {user?.email ? (
                <Text
                  style={[
                    theme.typography.caption,
                    { color: theme.colors.textSecondary, marginTop: 2 },
                  ]}
                >
                  {user.email}
                </Text>
              ) : null}
            </View>
          </View>

          <View
            style={[
              styles.securityPill,
              {
                backgroundColor: theme.colors.accentSoft,
                borderRadius: theme.radii.md,
                marginTop: theme.spacing.md,
                padding: theme.spacing.sm,
              },
            ]}
          >
            <Feather name="shield" size={16} color={theme.colors.accent} />
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.accent, marginLeft: 8, flex: 1 },
              ]}
            >
              Session token stored securely in device Keychain / Keystore
            </Text>
          </View>
        </View>

        {/* Reading Stats */}
        <View style={styles.statsRow}>
          <StatTile
            icon="bookmark"
            label="Favourites"
            value={totalFavourites}
          />
          <StatTile icon="file-text" label="Notes" value={totalNotes} />
          <StatTile icon="camera" label="Photos" value={totalPhotos} />
        </View>

        {/* Appearance / Dark Mode Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
              padding: theme.spacing.lg,
            },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Feather
              name={theme.isDark ? 'moon' : 'sun'}
              size={18}
              color={theme.colors.primary}
            />
            <View style={{ marginLeft: theme.spacing.xs, flex: 1 }}>
              <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
                Appearance
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Theme preference is saved across app restarts
              </Text>
            </View>
          </View>

          <View style={[styles.segmentedRow, { marginTop: theme.spacing.md }]}>
            {THEME_OPTIONS.map((opt) => {
              const active = themeMode === opt.mode;
              return (
                <Pressable
                  key={opt.mode}
                  onPress={() => handleThemeChange(opt.mode)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  testID={`theme-option-${opt.mode}`}
                  style={[
                    styles.segmentBtn,
                    {
                      backgroundColor: active
                        ? theme.colors.primary
                        : theme.colors.surfaceElevated,
                      borderColor: active
                        ? theme.colors.primary
                        : theme.colors.border,
                      borderRadius: theme.radii.md,
                    },
                  ]}
                >
                  <Feather
                    name={opt.icon}
                    size={16}
                    color={
                      active ? theme.colors.primaryText : theme.colors.textSecondary
                    }
                  />
                  <Text
                    style={[
                      theme.typography.captionBold,
                      {
                        color: active
                          ? theme.colors.primaryText
                          : theme.colors.textSecondary,
                        marginLeft: 6,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Sign Out */}
        <Button
          label="Sign Out"
          icon="log-out"
          variant="danger"
          onPress={handleLogout}
          fullWidth
          testID="profile-logout-button"
        />
      </ScrollView>
    </ScreenContainer>
  );
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon: FeatherIconName;
  label: string;
  value: number;
}) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
        },
      ]}
    >
      <Feather name={icon} size={18} color={theme.colors.primary} />
      <Text
        style={[
          theme.typography.title,
          { color: theme.colors.text, marginTop: 6 },
        ]}
      >
        {value}
      </Text>
      <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
});
