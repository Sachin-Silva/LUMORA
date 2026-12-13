import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { logoutUser, updateUserProfile } from '@/features/auth/auth.slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';
import { confirmAction } from '@/utils/confirm';

const editProfileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, 'First name must be at least 2 characters')
    .max(40, 'First name is too long'),
  lastName: z
    .string()
    .trim()
    .min(2, 'Last name must be at least 2 characters')
    .max(40, 'Last name is too long'),
  email: z.string().trim().email('Please enter a valid email address'),
});

type EditProfileValues = z.infer<typeof editProfileSchema>;

export function ProfileScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width > 720;
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteItems = useAppSelector((state) => state.favourites.items);
  const favouriteOrder = useAppSelector((state) => state.favourites.order);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const totalFavourites = favouriteOrder.length;
  const totalNotes = Object.values(favouriteItems).filter((item) =>
    Boolean(item.note?.text?.trim())
  ).length;
  const totalPhotos = Object.values(favouriteItems).filter((item) =>
    Boolean(item.note?.photoUri)
  ).length;

  const fullName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Lumora Reader';
  const firstLetter = user
    ? (user.firstName?.trim()?.[0] || user.username.trim()?.[0] || 'L').toUpperCase()
    : 'L';

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditProfileValues>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
    },
  });

  const handleOpenEdit = () => {
    setSaveNotice(null);
    reset({
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      email: user?.email ?? '',
    });
    setIsEditingProfile((prev) => !prev);
  };

  const handleSaveProfile = async (values: EditProfileValues) => {
    setSavingProfile(true);
    try {
      await dispatch(updateUserProfile(values)).unwrap();
      setIsEditingProfile(false);
      setSaveNotice('Profile updated');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleTheme = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
  };

  const handleLogout = () => {
    confirmAction(
      'Sign out of Lumora?',
      'You will be returned to the login screen. Your saved reading list stays intact.',
      'Sign out',
      () => {
        void dispatch(logoutUser());
      }
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.topBarWrap,
          {
            paddingTop: Math.max(insets.top, 14) + 8,
            borderBottomColor: theme.colors.border,
          },
          isWide && styles.centered,
        ]}
      >
        <View style={styles.topBar}>
          <Text style={[theme.typography.title, { color: theme.colors.text }]}>
            Profile
          </Text>

          <View style={styles.topActions}>
            <Pressable
              onPress={handleToggleTheme}
              accessibilityRole="button"
              accessibilityLabel={
                theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
              }
              testID="profile-theme-toggle"
              style={[
                styles.circleBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Feather
                name={theme.isDark ? 'sun' : 'moon'}
                size={17}
                color={theme.colors.textSecondary}
              />
            </Pressable>

            <Pressable
              onPress={handleOpenEdit}
              accessibilityRole="button"
              accessibilityLabel={isEditingProfile ? 'Close edit profile' : 'Edit profile'}
              testID="edit-profile-toggle"
              style={[
                styles.circleBtn,
                {
                  backgroundColor: isEditingProfile
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: isEditingProfile
                    ? theme.colors.primary
                    : theme.colors.border,
                },
              ]}
            >
              <Feather
                name={isEditingProfile ? 'x' : 'edit-2'}
                size={16}
                color={isEditingProfile ? '#FFFFFF' : theme.colors.textSecondary}
              />
            </Pressable>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isWide && styles.centered,
          {
            paddingBottom: Math.max(insets.bottom, 24) + 32,
            paddingHorizontal: 16,
            paddingTop: 18,
            gap: 16,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {saveNotice ? (
          <View
            style={[
              styles.noticeBanner,
              {
                backgroundColor: theme.colors.successSoft,
                borderColor: theme.colors.success,
              },
            ]}
          >
            <Feather name="check-circle" size={16} color={theme.colors.success} />
            <Text
              style={[
                theme.typography.captionBold,
                { color: theme.colors.success, marginLeft: 8, flex: 1 },
              ]}
            >
              {saveNotice}
            </Text>
            <Pressable
              onPress={() => setSaveNotice(null)}
              accessibilityLabel="Dismiss notice"
              hitSlop={10}
            >
              <Feather name="x" size={15} color={theme.colors.success} />
            </Pressable>
          </View>
        ) : null}

        {/* Clean Reader Identity + Inline Reading Summary Card */}
        <View
          style={[
            styles.card,
            theme.shadows.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
            },
          ]}
        >
          <View style={styles.identityRow}>
            <View
              style={[
                styles.avatarCircle,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text style={styles.avatarLetter}>{firstLetter}</Text>
            </View>

            <View style={styles.identityMeta}>
              <Text
                numberOfLines={1}
                style={[theme.typography.title, { color: theme.colors.text }]}
              >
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
                  numberOfLines={1}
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

          <Pressable
            onPress={() => router.push('/(tabs)/favourites')}
            accessibilityRole="button"
            accessibilityLabel="Open reading list"
            style={[
              styles.statsStrip,
              {
                borderTopColor: theme.colors.border,
                backgroundColor: theme.colors.surfaceElevated,
              },
            ]}
          >
            <View style={styles.statCell}>
              <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
                {totalFavourites}
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Saved
              </Text>
            </View>

            <View style={[styles.statDivider, { backgroundColor: theme.colors.border }]} />

            <View style={styles.statCell}>
              <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
                {totalNotes}
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Notes
              </Text>
            </View>

            <View style={[styles.statDivider, { backgroundColor: theme.colors.border }]} />

            <View style={styles.statCell}>
              <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
                {totalPhotos}
              </Text>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Photos
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Inline Edit Profile Drawer */}
        {isEditingProfile ? (
          <View
            style={[
              styles.editCard,
              theme.shadows.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.borderStrong,
                borderRadius: theme.radii.lg,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.heading,
                { color: theme.colors.text, marginBottom: 14 },
              ]}
            >
              Edit profile
            </Text>

            <View style={{ gap: 12 }}>
              <View style={styles.nameRow}>
                <View style={styles.flex}>
                  <Controller
                    control={control}
                    name="firstName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        compact
                        label="First name"
                        placeholder="First name"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        error={errors.firstName?.message}
                      />
                    )}
                  />
                </View>
                <View style={styles.flex}>
                  <Controller
                    control={control}
                    name="lastName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        compact
                        label="Last name"
                        placeholder="Last name"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        error={errors.lastName?.message}
                      />
                    )}
                  />
                </View>
              </View>

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    compact
                    label="Email"
                    leftIcon="mail"
                    placeholder="you@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    value={value}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    error={errors.email?.message}
                  />
                )}
              />

              <View style={styles.editBtnRow}>
                <Button
                  label="Cancel"
                  variant="outline"
                  onPress={() => setIsEditingProfile(false)}
                  style={styles.flex}
                />
                <Button
                  label="Save"
                  icon="check"
                  loading={savingProfile}
                  onPress={handleSubmit(handleSaveProfile)}
                  style={styles.flex}
                  testID="save-profile-button"
                />
              </View>
            </View>
          </View>
        ) : null}

        {/* Two Clean Side-by-Side Navigation Cards */}
        <View style={styles.shortcutRow}>
          <Pressable
            onPress={() => router.push('/(tabs)/favourites')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.shortcutCard,
              theme.shadows.subtle,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.lg,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={styles.shortcutTop}>
              <Feather name="bookmark" size={19} color={theme.colors.primary} />
              <Feather name="chevron-right" size={17} color={theme.colors.textMuted} />
            </View>
            <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
              Reading list
            </Text>
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              {totalFavourites} saved
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.shortcutCard,
              theme.shadows.subtle,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.lg,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <View style={styles.shortcutTop}>
              <Feather name="compass" size={19} color={theme.colors.primary} />
              <Feather name="chevron-right" size={17} color={theme.colors.textMuted} />
            </View>
            <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
              Discover
            </Text>
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              Browse genres
            </Text>
          </Pressable>
        </View>

        <View style={{ marginTop: 8 }}>
          <Button
            label="Sign out"
            icon="log-out"
            variant="danger"
            onPress={handleLogout}
            fullWidth
            testID="profile-logout-button"
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  centered: {
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  topBarWrap: {
    width: '100%',
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '700',
  },
  identityMeta: {
    flex: 1,
    marginLeft: 16,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: 14,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 26,
  },
  editCard: {
    borderWidth: 1,
    padding: 18,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 10,
  },
  editBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  shortcutRow: {
    flexDirection: 'row',
    gap: 12,
  },
  shortcutCard: {
    flex: 1,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  shortcutTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
});
