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
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { z } from 'zod';

import { Button, type FeatherIconName } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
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

function getReaderMilestone(savedCount: number, journalCount: number) {
  const score = savedCount + journalCount;
  if (score >= 12) {
    return {
      title: 'Literary Archivist',
      subtitle: 'Your reading journal is thriving',
      progress: 1,
      icon: 'award' as FeatherIconName,
    };
  }
  if (score >= 6) {
    return {
      title: 'Book Curator',
      subtitle: `${12 - score} more to reach Archivist`,
      progress: score / 12,
      icon: 'star' as FeatherIconName,
    };
  }
  if (score >= 2) {
    return {
      title: 'Avid Reader',
      subtitle: `${6 - score} more to reach Book Curator`,
      progress: score / 6,
      icon: 'bookmark' as FeatherIconName,
    };
  }
  return {
    title: 'Curious Explorer',
    subtitle: 'Save books & notes to level up',
    progress: Math.max(0.16, score / 2),
    icon: 'compass' as FeatherIconName,
  };
}

function FloatingStatCard({
  icon,
  label,
  value,
  tintColor,
  tintBg,
  onPress,
}: {
  icon: FeatherIconName;
  label: string;
  value: number;
  tintColor: string;
  tintBg: string;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.statWrap, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onHoverIn={() => {
          setHovered(true);
          translateY.set(withSpring(-3, { damping: 14, stiffness: 320 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          translateY.set(withSpring(0, { damping: 14, stiffness: 320 }));
        }}
        accessibilityRole="button"
        accessibilityLabel={`${value} ${label}`}
        style={[
          styles.statCard,
          hovered ? theme.shadows.glow : theme.shadows.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: hovered ? theme.colors.primaryLight : theme.colors.border,
            borderRadius: theme.radii.lg + 2,
          },
        ]}
      >
        <View style={[styles.statIconCircle, { backgroundColor: tintBg }]}>
          <Feather name={icon} size={18} color={tintColor} />
        </View>
        <Text
          style={[
            theme.typography.title,
            { color: theme.colors.text, marginTop: 8 },
          ]}
        >
          {value}
        </Text>
        <Text
          style={[
            theme.typography.micro,
            { color: theme.colors.textSecondary, marginTop: 2 },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

function BentoShortcutCard({
  icon,
  title,
  subtitle,
  badge,
  accentBg,
  accentColor,
  onPress,
}: {
  icon: FeatherIconName;
  title: string;
  subtitle: string;
  badge?: string;
  accentBg: string;
  accentColor: string;
  onPress: () => void;
}) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.bentoWrap, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onHoverIn={() => {
          setHovered(true);
          scale.set(withSpring(1.015, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(-3, { damping: 14, stiffness: 320 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          scale.set(withSpring(1, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(0, { damping: 14, stiffness: 320 }));
        }}
        onPressIn={() => {
          scale.set(withSpring(0.97, { damping: 14, stiffness: 380 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(hovered ? 1.015 : 1, { damping: 14, stiffness: 340 }));
        }}
        accessibilityRole="button"
        accessibilityLabel={title}
        style={[
          styles.bentoCard,
          hovered ? theme.shadows.glow : theme.shadows.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: hovered ? theme.colors.primaryLight : theme.colors.border,
            borderRadius: theme.radii.xl,
          },
        ]}
      >
        <View style={styles.bentoTopRow}>
          <View style={[styles.bentoIconCircle, { backgroundColor: accentBg }]}>
            <Feather name={icon} size={19} color={accentColor} />
          </View>
          <View
            style={[
              styles.bentoArrowCircle,
              {
                backgroundColor: hovered
                  ? theme.colors.primary
                  : theme.colors.surfaceElevated,
              },
            ]}
          >
            <Feather
              name="arrow-up-right"
              size={15}
              color={hovered ? '#FFFFFF' : theme.colors.textSecondary}
            />
          </View>
        </View>

        <View style={styles.bentoBottom}>
          <View style={styles.bentoTitleRow}>
            <Text
              numberOfLines={1}
              style={[
                theme.typography.subheading,
                { color: theme.colors.text, flex: 1 },
              ]}
            >
              {title}
            </Text>
            {badge ? (
              <View style={[styles.bentoBadge, { backgroundColor: accentBg }]}>
                <Text style={[theme.typography.micro, { color: accentColor }]}>
                  {badge}
                </Text>
              </View>
            ) : null}
          </View>
          <Text
            numberOfLines={1}
            style={[
              theme.typography.caption,
              { color: theme.colors.textSecondary, marginTop: 3 },
            ]}
          >
            {subtitle}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export function ProfileScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width > 740;
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteItems = useAppSelector((state) => state.favourites.items);
  const favouriteOrder = useAppSelector((state) => state.favourites.order);

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [themeHovered, setThemeHovered] = useState(false);
  const [editHovered, setEditHovered] = useState(false);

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

  const milestone = getReaderMilestone(totalFavourites, totalNotes + totalPhotos);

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
      {/* Unified pastel sky-blue wave wash matching Login, Home, and Favourites */}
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
          {
            paddingTop: Math.max(insets.top, 14) + 10,
            paddingBottom: Math.max(insets.bottom, 24) + 32,
            paddingHorizontal: theme.spacing.md,
            gap: 16,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Airy Top Bar matching Home & Favourites */}
        <View style={styles.topBar}>
          <View>
            <Text style={[theme.typography.title, { color: theme.colors.text }]}>
              Profile
            </Text>
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textSecondary, marginTop: 2 },
              ]}
            >
              Your reading hub
            </Text>
          </View>

          <View style={styles.topActions}>
            <Pressable
              onPress={handleToggleTheme}
              onHoverIn={() => setThemeHovered(true)}
              onHoverOut={() => setThemeHovered(false)}
              accessibilityRole="button"
              accessibilityLabel={
                theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
              }
              testID="profile-theme-toggle"
              style={[
                styles.circleActionBtn,
                theme.shadows.subtle,
                {
                  backgroundColor: themeHovered
                    ? theme.colors.primarySoft
                    : theme.colors.surface,
                  borderColor: themeHovered
                    ? theme.colors.primary
                    : theme.colors.border,
                },
              ]}
            >
              <Feather
                name={theme.isDark ? 'sun' : 'moon'}
                size={18}
                color={theme.colors.primary}
              />
            </Pressable>

            <Pressable
              onPress={handleOpenEdit}
              onHoverIn={() => setEditHovered(true)}
              onHoverOut={() => setEditHovered(false)}
              accessibilityRole="button"
              accessibilityLabel={isEditingProfile ? 'Close edit profile' : 'Edit profile'}
              testID="edit-profile-toggle"
              style={[
                styles.circleActionBtn,
                theme.shadows.subtle,
                {
                  backgroundColor: isEditingProfile
                    ? theme.colors.primary
                    : editHovered
                      ? theme.colors.primarySoft
                      : theme.colors.surface,
                  borderColor:
                    isEditingProfile || editHovered
                      ? theme.colors.primary
                      : theme.colors.border,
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
                accessibilityLabel="Dismiss notice"
                hitSlop={10}
              >
                <Feather name="x" size={16} color={theme.colors.success} />
              </Pressable>
            </View>
          </FadeInView>
        ) : null}

        {/* Radiant Floating Reader Card (mirrors Home's Spotlight card rhythm!) */}
        <FadeInView delay={30} style={theme.shadows.glow}>
          <LinearGradient
            colors={theme.colors.gradientHero}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.readerHeroCard, { borderRadius: theme.radii.xl }]}
          >
            <View style={styles.cardOrbTop} pointerEvents="none" />
            <View style={styles.cardOrbBottom} pointerEvents="none" />

            <View style={styles.readerRow}>
              <View style={styles.avatarHalo}>
                <View style={styles.avatarWhiteCircle}>
                  <Text style={styles.avatarLetter}>{firstLetter}</Text>
                </View>
              </View>

              <View style={styles.readerInfo}>
                <Text numberOfLines={1} style={styles.readerName}>
                  {fullName}
                </Text>
                {user?.username ? (
                  <View
                    style={[
                      styles.glassHandlePill,
                      {
                        backgroundColor: theme.colors.glassBg,
                        borderColor: theme.colors.glassBorder,
                      },
                    ]}
                  >
                    <Text style={styles.handleText}>@{user.username}</Text>
                  </View>
                ) : null}
                {user?.email ? (
                  <Text numberOfLines={1} style={styles.readerEmail}>
                    {user.email}
                  </Text>
                ) : null}
              </View>
            </View>

            {/* Integrated Luminous Reader Milestone Strip */}
            <View
              style={[
                styles.milestoneGlassBox,
                {
                  backgroundColor: theme.colors.glassBg,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
            >
              <View style={styles.milestoneTop}>
                <View style={styles.milestoneLabelGroup}>
                  <Feather name={milestone.icon} size={14} color="#FFFFFF" />
                  <Text style={styles.milestoneTitle}>{milestone.title}</Text>
                </View>
                <Text style={styles.milestoneHint}>{milestone.subtitle}</Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    { width: `${Math.round(milestone.progress * 100)}%` },
                  ]}
                />
              </View>
            </View>
          </LinearGradient>
        </FadeInView>

        {/* Inline Edit Profile Drawer */}
        {isEditingProfile ? (
          <FadeInView delay={30}>
            <View
              style={[
                styles.card,
                theme.shadows.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.primaryLight,
                  borderRadius: theme.radii.xl,
                  padding: theme.spacing.lg,
                },
              ]}
            >
              <View style={styles.editHeaderRow}>
                <View
                  style={[
                    styles.editIconBadge,
                    { backgroundColor: theme.colors.primarySoft },
                  ]}
                >
                  <Feather name="edit-2" size={16} color={theme.colors.primary} />
                </View>
                <Text
                  style={[
                    theme.typography.heading,
                    { color: theme.colors.text, marginLeft: 10 },
                  ]}
                >
                  Edit Profile
                </Text>
              </View>

              <View style={{ gap: 12, marginTop: 14 }}>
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
          </FadeInView>
        ) : null}

        {/* 3 Crisp Floating Stat Cards */}
        <FadeInView delay={70}>
          <View style={styles.statsRow}>
            <FloatingStatCard
              icon="bookmark"
              label="Saved"
              value={totalFavourites}
              tintColor="#2563EB"
              tintBg={theme.isDark ? '#12294D' : '#DBEAFE'}
              onPress={() => router.push('/(tabs)/favourites')}
            />
            <FloatingStatCard
              icon="edit-3"
              label="Notes"
              value={totalNotes}
              tintColor="#0284C7"
              tintBg={theme.isDark ? '#0D2F45' : '#E0F2FE'}
              onPress={() => router.push('/(tabs)/favourites')}
            />
            <FloatingStatCard
              icon="camera"
              label="Photos"
              value={totalPhotos}
              tintColor="#4F46E5"
              tintBg={theme.isDark ? '#1E1E4A' : '#E0E7FF'}
              onPress={() => router.push('/(tabs)/favourites')}
            />
          </View>
        </FadeInView>

        {/* Modern Side-by-Side Bento Shortcut Cards */}
        <FadeInView delay={110}>
          <View style={styles.bentoGrid}>
            <BentoShortcutCard
              icon="bookmark"
              title="Reading List"
              subtitle="Notes & saved books"
              badge={totalFavourites > 0 ? String(totalFavourites) : undefined}
              accentBg={theme.isDark ? '#12294D' : '#DBEAFE'}
              accentColor="#2563EB"
              onPress={() => router.push('/(tabs)/favourites')}
            />
            <BentoShortcutCard
              icon="compass"
              title="Explore"
              subtitle="Discover new genres"
              accentBg={theme.isDark ? '#0D2F45' : '#E0F2FE'}
              accentColor="#0284C7"
              onPress={() => router.push('/(tabs)')}
            />
          </View>
        </FadeInView>

        {/* Sign Out */}
        <FadeInView delay={150} style={{ marginTop: 4 }}>
          <Button
            label="Sign Out"
            icon="log-out"
            variant="danger"
            onPress={handleLogout}
            fullWidth
            testID="profile-logout-button"
          />
        </FadeInView>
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
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  circleActionBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  readerHeroCard: {
    padding: 20,
    overflow: 'hidden',
    position: 'relative',
    gap: 16,
  },
  cardOrbTop: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.13)',
    top: -65,
    right: -45,
  },
  cardOrbBottom: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: -45,
    left: 30,
  },
  readerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarHalo: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWhiteCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    color: '#2563EB',
    fontSize: 28,
    fontWeight: '800',
  },
  readerInfo: {
    flex: 1,
    marginLeft: 16,
    alignItems: 'flex-start',
  },
  readerName: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  glassHandlePill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 4,
  },
  handleText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  readerEmail: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 13,
    marginTop: 4,
  },
  milestoneGlassBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  milestoneTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  milestoneLabelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  milestoneTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  milestoneHint: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
    fontWeight: '500',
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statWrap: {
    flex: 1,
  },
  statCard: {
    borderWidth: 1.5,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderWidth: 1.5,
  },
  editHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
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
  bentoGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  bentoWrap: {
    flex: 1,
  },
  bentoCard: {
    borderWidth: 1.5,
    padding: 16,
    minHeight: 130,
    justifyContent: 'space-between',
  },
  bentoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bentoIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bentoBottom: {
    marginTop: 14,
  },
  bentoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bentoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
});
