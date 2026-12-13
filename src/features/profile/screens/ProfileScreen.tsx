import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { z } from 'zod';

import { Button, type FeatherIconName } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { LumoraLogo } from '@/components/LumoraLogo';
import { logoutUser, updateUserProfile } from '@/features/auth/auth.slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import type { ThemeMode } from '@/theme/tokens';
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

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: FeatherIconName }[] = [
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
  { mode: 'system', label: 'System', icon: 'smartphone' },
];

function ActionRow({
  icon,
  title,
  subtitle,
  onPress,
  showDivider = false,
}: {
  icon: FeatherIconName;
  title: string;
  subtitle: string;
  onPress?: () => void;
  showDivider?: boolean;
}) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      onHoverIn={() => {
        if (onPress) setHovered(true);
      }}
      onHoverOut={() => setHovered(false)}
      accessibilityRole={onPress ? 'button' : 'text'}
      style={[
        styles.actionRow,
        showDivider && {
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
        hovered && { backgroundColor: theme.colors.surfaceElevated },
      ]}
    >
      <View
        style={[
          styles.actionIconBox,
          { backgroundColor: theme.colors.primarySoft },
        ]}
      >
        <Feather name={icon} size={17} color={theme.colors.primary} />
      </View>
      <View style={styles.actionTextCol}>
        <Text
          style={[
            theme.typography.bodyMedium,
            { color: theme.colors.text, fontWeight: '600' },
          ]}
        >
          {title}
        </Text>
        <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
          {subtitle}
        </Text>
      </View>
      {onPress ? (
        <Feather
          name="chevron-right"
          size={18}
          color={hovered ? theme.colors.primary : theme.colors.textMuted}
        />
      ) : null}
    </Pressable>
  );
}

export function ProfileScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isWide = width > 740;
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const themeMode = useAppSelector((state) => state.theme.mode);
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
    : 'LUMORA Reader';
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
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async (values: EditProfileValues) => {
    setSavingProfile(true);
    try {
      await dispatch(updateUserProfile(values)).unwrap();
      setIsEditingProfile(false);
      setSaveNotice('Profile updated successfully');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleThemeChange = (mode: ThemeMode) => {
    void dispatch(setPersistedThemeMode(mode));
  };

  const handleLogout = () => {
    confirmAction(
      'Sign out of LUMORA?',
      'You will be returned to the login screen. Your saved reading list stays intact.',
      'Sign Out',
      () => {
        void dispatch(logoutUser());
      }
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {/* Matching calm pastel sky-blue wave wash */}
      <View style={styles.topBackdropWrap} pointerEvents="none">
        <Svg width="100%" height="156" viewBox="0 0 420 156" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V106 C340 144, 240 94, 152 126 C88 148, 36 134, 0 116 Z"
            fill={theme.isDark ? '#0E1C36' : '#E6F2FF'}
          />
        </Svg>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isWide && styles.centered,
          { paddingBottom: theme.spacing.xxxl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <SafeAreaView edges={['top']} style={{ paddingHorizontal: theme.spacing.md, gap: 18 }}>
          {/* Minimal Airy Top Bar */}
          <View style={styles.topBar}>
            <Text style={[theme.typography.title, { color: theme.colors.text }]}>
              Profile
            </Text>
            <LumoraLogo size={26} variant={theme.isDark ? 'white' : 'brand'} />
          </View>

          {saveNotice ? (
            <FadeInView delay={20}>
              <View
                style={[
                  styles.noticeBanner,
                  {
                    backgroundColor: theme.colors.successSoft,
                    borderColor: theme.colors.success,
                    borderRadius: theme.radii.md,
                  },
                ]}
              >
                <Feather name="check-circle" size={17} color={theme.colors.success} />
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
                  accessibilityLabel="Dismiss update notice"
                  hitSlop={10}
                >
                  <Feather name="x" size={16} color={theme.colors.success} />
                </Pressable>
              </View>
            </FadeInView>
          ) : null}

          {/* Unified Reader Identity + Reading Metrics Card */}
          <FadeInView delay={30}>
            <View
              style={[
                styles.identityCard,
                theme.shadows.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.xl,
                },
              ]}
            >
              <View style={styles.identityTop}>
                {/* Crisp Single First-Letter Gradient Avatar */}
                <LinearGradient
                  colors={theme.colors.gradientButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.avatarCircle, theme.shadows.glow]}
                >
                  <Text style={styles.avatarLetter}>{firstLetter}</Text>
                </LinearGradient>

                <View style={styles.identityInfo}>
                  <Text
                    numberOfLines={1}
                    style={[theme.typography.title, { color: theme.colors.text }]}
                  >
                    {fullName}
                  </Text>
                  {user?.username ? (
                    <View
                      style={[
                        styles.handlePill,
                        { backgroundColor: theme.colors.primarySoft },
                      ]}
                    >
                      <Text
                        style={[
                          theme.typography.micro,
                          { color: theme.colors.primary },
                        ]}
                      >
                        @{user.username}
                      </Text>
                    </View>
                  ) : null}
                  {user?.email ? (
                    <Text
                      numberOfLines={1}
                      style={[
                        theme.typography.caption,
                        { color: theme.colors.textSecondary, marginTop: 4 },
                      ]}
                    >
                      {user.email}
                    </Text>
                  ) : null}
                </View>

                <Pressable
                  onPress={() =>
                    isEditingProfile ? setIsEditingProfile(false) : handleOpenEdit()
                  }
                  accessibilityRole="button"
                  accessibilityLabel={isEditingProfile ? 'Close edit profile' : 'Edit profile'}
                  testID="edit-profile-toggle"
                  style={[
                    styles.editIconBtn,
                    {
                      backgroundColor: isEditingProfile
                        ? theme.colors.primary
                        : theme.colors.primarySoft,
                    },
                  ]}
                >
                  <Feather
                    name={isEditingProfile ? 'x' : 'edit-2'}
                    size={17}
                    color={isEditingProfile ? '#FFFFFF' : theme.colors.primary}
                  />
                </Pressable>
              </View>

              {/* Inline Edit Profile Form */}
              {isEditingProfile ? (
                <View
                  style={[
                    styles.editSection,
                    {
                      borderTopColor: theme.colors.border,
                      backgroundColor: theme.colors.background,
                    },
                  ]}
                >
                  <Text
                    style={[
                      theme.typography.subheading,
                      { color: theme.colors.text, marginBottom: 12 },
                    ]}
                  >
                    Edit Profile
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
                              label="First Name"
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
                              label="Last Name"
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
                          label="Email Address"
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
                        label="Save Changes"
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

              {/* Integrated 3-Metric Strip */}
              <Pressable
                onPress={() => router.push('/(tabs)/favourites')}
                accessibilityRole="button"
                accessibilityLabel="View reading list summary"
                style={[
                  styles.metricsStrip,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderTopColor: theme.colors.border,
                  },
                ]}
              >
                <MetricColumn icon="bookmark" label="Saved" value={totalFavourites} />
                <View
                  style={[styles.metricDivider, { backgroundColor: theme.colors.border }]}
                />
                <MetricColumn icon="file-text" label="Notes" value={totalNotes} />
                <View
                  style={[styles.metricDivider, { backgroundColor: theme.colors.border }]}
                />
                <MetricColumn icon="camera" label="Photos" value={totalPhotos} />
              </Pressable>
            </View>
          </FadeInView>

          {/* Appearance / Persisted Dark Mode Switcher */}
          <FadeInView delay={90}>
            <View
              style={[
                styles.sectionCard,
                theme.shadows.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.xl,
                  padding: theme.spacing.lg,
                },
              ]}
            >
              <View style={styles.sectionHeader}>
                <View
                  style={[
                    styles.actionIconBox,
                    { backgroundColor: theme.colors.primarySoft },
                  ]}
                >
                  <Feather
                    name={theme.isDark ? 'moon' : 'sun'}
                    size={17}
                    color={theme.colors.primary}
                  />
                </View>
                <View style={{ marginLeft: 12, flex: 1 }}>
                  <Text style={[theme.typography.subheading, { color: theme.colors.text }]}>
                    Appearance
                  </Text>
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                    Choose Light, Dark, or match your device
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.segmentedTrack,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderRadius: theme.radii.md + 2,
                    marginTop: theme.spacing.md,
                  },
                ]}
              >
                {THEME_OPTIONS.map((opt) => {
                  const active = themeMode === opt.mode;
                  return (
                    <Pressable
                      key={opt.mode}
                      onPress={() => handleThemeChange(opt.mode)}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: active }}
                      testID={`theme-option-${opt.mode}`}
                      style={styles.segmentWrap}
                    >
                      {active ? (
                        <LinearGradient
                          colors={theme.colors.gradientButton}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={[styles.segmentBtn, theme.shadows.subtle]}
                        >
                          <Feather name={opt.icon} size={15} color="#FFFFFF" />
                          <Text style={styles.segmentLabelActive}>{opt.label}</Text>
                        </LinearGradient>
                      ) : (
                        <View style={styles.segmentBtn}>
                          <Feather
                            name={opt.icon}
                            size={15}
                            color={theme.colors.textSecondary}
                          />
                          <Text
                            style={[
                              theme.typography.captionBold,
                              { color: theme.colors.textSecondary, marginLeft: 6 },
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </FadeInView>

          {/* Clean Quick Shortcuts & Account Actions Card */}
          <FadeInView delay={140}>
            <View
              style={[
                styles.actionsCard,
                theme.shadows.subtle,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.xl,
                },
              ]}
            >
              <ActionRow
                icon="edit-2"
                title="Edit Profile"
                subtitle="Update your display name and email"
                onPress={handleOpenEdit}
                showDivider
              />
              <ActionRow
                icon="bookmark"
                title="My Reading List"
                subtitle={`${totalFavourites} saved · ${totalNotes} notes · ${totalPhotos} photos`}
                onPress={() => router.push('/(tabs)/favourites')}
                showDivider
              />
              <ActionRow
                icon="compass"
                title="Discover Books"
                subtitle="Browse Open Library genres & search"
                onPress={() => router.push('/(tabs)')}
                showDivider
              />
              <ActionRow
                icon="book-open"
                title="About LUMORA"
                subtitle="Version 1.0.0 · Powered by Open Library"
              />
            </View>
          </FadeInView>

          {/* Sign Out */}
          <FadeInView delay={190}>
            <Button
              label="Sign Out"
              icon="log-out"
              variant="danger"
              onPress={handleLogout}
              fullWidth
              testID="profile-logout-button"
            />
          </FadeInView>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

function MetricColumn({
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
    <View style={styles.metricCol}>
      <View style={styles.metricValueRow}>
        <Feather name={icon} size={14} color={theme.colors.primary} />
        <Text
          style={[
            theme.typography.heading,
            { color: theme.colors.text, marginLeft: 6 },
          ]}
        >
          {value}
        </Text>
      </View>
      <Text
        style={[
          theme.typography.micro,
          { color: theme.colors.textSecondary, marginTop: 2 },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    position: 'relative',
  },
  topBackdropWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 156,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 14,
  },
  centered: {
    maxWidth: 740,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  identityCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  identityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
  },
  identityInfo: {
    flex: 1,
    marginLeft: 16,
    marginRight: 8,
    alignItems: 'flex-start',
  },
  handlePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 4,
  },
  editIconBtn: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editSection: {
    borderTopWidth: 1,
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
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: 14,
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 26,
  },
  sectionCard: {
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  segmentedTrack: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
  },
  segmentWrap: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  segmentBtn: {
    minHeight: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  segmentLabelActive: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  actionsCard: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 62,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  actionIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextCol: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
});
