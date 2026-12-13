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
      subtitle: 'Your reading journal is thriving!',
      progress: 1,
      icon: 'award' as FeatherIconName,
    };
  }
  if (score >= 6) {
    return {
      title: 'Book Curator',
      subtitle: `${12 - score} more saved books or notes to reach Archivist`,
      progress: score / 12,
      icon: 'star' as FeatherIconName,
    };
  }
  if (score >= 2) {
    return {
      title: 'Avid Reader',
      subtitle: `${6 - score} more books or notes to reach Book Curator`,
      progress: score / 6,
      icon: 'bookmark' as FeatherIconName,
    };
  }
  return {
    title: 'Curious Explorer',
    subtitle: 'Save books and add reading notes to grow your shelf',
    progress: Math.max(0.14, score / 2),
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
      <ScrollView
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 24) + 32 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Radiant Sky-Blue Gradient Hero Banner with Smooth Wave Cutout */}
        <LinearGradient
          colors={theme.colors.gradientHero}
          start={{ x: 0.05, y: 0 }}
          end={{ x: 0.95, y: 1 }}
          style={styles.heroBanner}
        >
          <View style={styles.orbTopRight} pointerEvents="none" />
          <View style={styles.orbBottomLeft} pointerEvents="none" />

          <View
            style={[
              styles.heroInner,
              { paddingTop: Math.max(insets.top, 16) + 12 },
              isWide && styles.centered,
            ]}
          >
            {/* Top Bar inside Hero: Title + Quick Dark/Light & Edit Icons */}
            <View style={styles.heroTopBar}>
              <Text style={styles.heroBarTitle}>Profile</Text>

              <View style={styles.heroBarActions}>
                <Pressable
                  onPress={handleToggleTheme}
                  accessibilityRole="button"
                  accessibilityLabel={
                    theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
                  }
                  testID="profile-theme-toggle"
                  style={[
                    styles.glassIconBtn,
                    {
                      backgroundColor: theme.colors.glassBg,
                      borderColor: theme.colors.glassBorder,
                    },
                  ]}
                >
                  <Feather
                    name={theme.isDark ? 'sun' : 'moon'}
                    size={18}
                    color="#FFFFFF"
                  />
                </Pressable>

                <Pressable
                  onPress={handleOpenEdit}
                  accessibilityRole="button"
                  accessibilityLabel={isEditingProfile ? 'Close edit profile' : 'Edit profile'}
                  testID="edit-profile-toggle"
                  style={[
                    styles.glassIconBtn,
                    {
                      backgroundColor: isEditingProfile
                        ? '#FFFFFF'
                        : theme.colors.glassBg,
                      borderColor: theme.colors.glassBorder,
                    },
                  ]}
                >
                  <Feather
                    name={isEditingProfile ? 'x' : 'edit-2'}
                    size={17}
                    color={isEditingProfile ? theme.colors.primary : '#FFFFFF'}
                  />
                </Pressable>
              </View>
            </View>

            {/* Centered Single First-Letter Avatar + Name & Handle */}
            <FadeInView offsetY={10} style={styles.avatarCenter}>
              <View style={styles.avatarHalo}>
                <View style={styles.avatarWhiteCircle}>
                  <Text style={styles.avatarLetter}>{firstLetter}</Text>
                </View>
              </View>

              <Text style={styles.heroName}>{fullName}</Text>

              <View style={styles.handleRow}>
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
                  <Text numberOfLines={1} style={styles.emailText}>
                    {user.email}
                  </Text>
                ) : null}
              </View>
            </FadeInView>
          </View>

          {/* Soft Organic Curved Wave Bottom */}
          <View style={styles.heroWaveWrap} pointerEvents="none">
            <Svg width="100%" height="44" viewBox="0 0 375 44" preserveAspectRatio="none">
              <Path
                d="M0 18 C 90 42, 285 42, 375 18 L 375 44 L 0 44 Z"
                fill={theme.colors.background}
              />
            </Svg>
          </View>
        </LinearGradient>

        {/* Main Content Body */}
        <View
          style={[
            styles.bodyWrap,
            isWide && styles.centered,
            { paddingHorizontal: theme.spacing.md, gap: 16 },
          ]}
        >
          {/* Floating Vibrant 3-Metric Row Overlapping Wave */}
          <FadeInView delay={40}>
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

          {/* Inline Edit Profile Card (toggled smoothly) */}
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
                      styles.menuIconBox,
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

          {/* Warm Reader Milestone Card */}
          <FadeInView delay={90}>
            <View
              style={[
                styles.card,
                theme.shadows.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.xl,
                  padding: theme.spacing.lg,
                },
              ]}
            >
              <View style={styles.milestoneRow}>
                <LinearGradient
                  colors={theme.colors.gradientButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.milestoneBadge}
                >
                  <Feather name={milestone.icon} size={20} color="#FFFFFF" />
                </LinearGradient>
                <View style={{ marginLeft: 14, flex: 1 }}>
                  <Text
                    style={[
                      theme.typography.micro,
                      { color: theme.colors.primary, letterSpacing: 0.8 },
                    ]}
                  >
                    READER STATUS
                  </Text>
                  <Text
                    style={[
                      theme.typography.heading,
                      { color: theme.colors.text, marginTop: 1 },
                    ]}
                  >
                    {milestone.title}
                  </Text>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.textSecondary, marginTop: 2 },
                    ]}
                  >
                    {milestone.subtitle}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: theme.colors.surfaceElevated },
                ]}
              >
                <LinearGradient
                  colors={theme.colors.gradientButton}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.progressFill,
                    { width: `${Math.round(milestone.progress * 100)}%` },
                  ]}
                />
              </View>
            </View>
          </FadeInView>

          {/* Modern Side-by-Side Bento Shortcut Cards */}
          <FadeInView delay={140}>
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
          <FadeInView delay={180} style={{ marginTop: 4 }}>
            <Button
              label="Sign Out"
              icon="log-out"
              variant="danger"
              onPress={handleLogout}
              fullWidth
              testID="profile-logout-button"
            />
          </FadeInView>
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
    maxWidth: 740,
    width: '100%',
    alignSelf: 'center',
  },
  heroBanner: {
    paddingBottom: 72,
    overflow: 'hidden',
    position: 'relative',
  },
  orbTopRight: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    top: -80,
    right: -50,
  },
  orbBottomLeft: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    bottom: 10,
    left: -45,
  },
  heroInner: {
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBarTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  heroBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  glassIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCenter: {
    alignItems: 'center',
    marginTop: 14,
  },
  avatarHalo: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWhiteCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 6,
  },
  avatarLetter: {
    color: '#2563EB',
    fontSize: 34,
    fontWeight: '800',
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.4,
    marginTop: 12,
  },
  handleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  glassHandlePill: {
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  handleText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  emailText: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 13,
  },
  heroWaveWrap: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 44,
  },
  bodyWrap: {
    marginTop: -44,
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
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  card: {
    borderWidth: 1,
  },
  editHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  milestoneBadge: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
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
    minHeight: 132,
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
  menuIconBox: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
