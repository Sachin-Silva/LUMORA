import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, type FeatherIconName } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { logoutUser } from '@/features/auth/auth.slice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import type { ThemeMode } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';
import { confirmAction } from '@/utils/confirm';

const THEME_OPTIONS: { mode: ThemeMode; label: string; icon: FeatherIconName }[] = [
  { mode: 'light', label: 'Light', icon: 'sun' },
  { mode: 'dark', label: 'Dark', icon: 'moon' },
  { mode: 'system', label: 'System', icon: 'smartphone' },
];

export function ProfileScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isWide = width > 740;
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
    confirmAction(
      'Sign out of LUMORA?',
      'Your secure authentication token will be removed from device Keychain/Keystore.',
      'Sign Out',
      () => {
        void dispatch(logoutUser());
      }
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: theme.spacing.xxxl }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={theme.colors.gradientHero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBanner}
        >
          <View style={[styles.orb, styles.orbRight]} />
          <View style={[styles.orb, styles.orbLeft]} />

          <SafeAreaView edges={['top']} style={[styles.heroInner, isWide && styles.centered]}>
            <Text style={styles.kicker}>ACCOUNT & PREFERENCES</Text>
            <View style={styles.userRow}>
              {user?.image ? (
                <Image
                  source={{ uri: user.image }}
                  style={styles.avatar}
                  contentFit="cover"
                />
              ) : (
                <View
                  style={[
                    styles.avatar,
                    styles.avatarPlaceholder,
                    {
                      backgroundColor: theme.colors.glassBg,
                      borderColor: theme.colors.glassBorder,
                    },
                  ]}
                >
                  <Feather name="user" size={30} color="#FFFFFF" />
                </View>
              )}

              <View style={{ marginLeft: theme.spacing.md, flex: 1 }}>
                <Text style={[theme.typography.title, { color: '#FFFFFF' }]}>
                  {fullName}
                </Text>
                {user?.username ? (
                  <Text style={styles.handleText}>@{user.username}</Text>
                ) : null}
                {user?.email ? (
                  <Text style={styles.emailText}>{user.email}</Text>
                ) : null}
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View
          style={[
            styles.bodyWrap,
            isWide && styles.centered,
            { paddingHorizontal: theme.spacing.md, gap: theme.spacing.lg },
          ]}
        >
          {/* Floating Reading Stats */}
          <FadeInView delay={50}>
            <View style={styles.statsRow}>
              <StatTile icon="bookmark" label="Favourites" value={totalFavourites} />
              <StatTile icon="file-text" label="Notes" value={totalNotes} />
              <StatTile icon="camera" label="Photos" value={totalPhotos} />
            </View>
          </FadeInView>

          {/* Security Info Card */}
          <FadeInView delay={100}>
            <View
              style={[
                styles.securityCard,
                theme.shadows.subtle,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.lg,
                  padding: theme.spacing.md,
                },
              ]}
            >
              <View
                style={[
                  styles.securityIcon,
                  { backgroundColor: theme.colors.primarySoft },
                ]}
              >
                <Feather name="shield" size={18} color={theme.colors.primary} />
              </View>
              <View style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                <Text style={[theme.typography.captionBold, { color: theme.colors.text }]}>
                  Secure Session Active
                </Text>
                <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                  Auth token protected via Keychain / Keystore
                </Text>
              </View>
            </View>
          </FadeInView>

          {/* Appearance / Dark Mode Card */}
          <FadeInView delay={150}>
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
              <View style={styles.sectionHeader}>
                <View
                  style={[
                    styles.securityIcon,
                    { backgroundColor: theme.colors.primarySoft },
                  ]}
                >
                  <Feather
                    name={theme.isDark ? 'moon' : 'sun'}
                    size={18}
                    color={theme.colors.primary}
                  />
                </View>
                <View style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                  <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
                    Appearance
                  </Text>
                  <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                    Theme preference is remembered across restarts
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.segmentedTrack,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderRadius: theme.radii.md,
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
                      style={[
                        styles.segmentBtn,
                        active && theme.shadows.subtle,
                        {
                          backgroundColor: active
                            ? theme.colors.primary
                            : 'transparent',
                          borderRadius: theme.radii.sm + 2,
                        },
                      ]}
                    >
                      <Feather
                        name={opt.icon}
                        size={16}
                        color={active ? '#FFFFFF' : theme.colors.textSecondary}
                      />
                      <Text
                        style={[
                          theme.typography.captionBold,
                          {
                            color: active ? '#FFFFFF' : theme.colors.textSecondary,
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
          </FadeInView>

          {/* Sign Out */}
          <FadeInView delay={200}>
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
        theme.shadows.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.md,
        },
      ]}
    >
      <View
        style={[
          styles.statIconPill,
          { backgroundColor: theme.colors.primarySoft },
        ]}
      >
        <Feather name={icon} size={17} color={theme.colors.primary} />
      </View>
      <Text
        style={[
          theme.typography.title,
          { color: theme.colors.text, marginTop: 8 },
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
  screen: {
    flex: 1,
  },
  centered: {
    maxWidth: 740,
    width: '100%',
    alignSelf: 'center',
  },
  heroBanner: {
    paddingBottom: 60,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: 'hidden',
    position: 'relative',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  orbRight: {
    width: 190,
    height: 190,
    top: -65,
    right: -40,
  },
  orbLeft: {
    width: 130,
    height: 130,
    bottom: -45,
    left: -30,
  },
  heroInner: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  kicker: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
  },
  avatarPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  emailText: {
    color: 'rgba(255, 255, 255, 0.78)',
    fontSize: 13,
    marginTop: 2,
  },
  bodyWrap: {
    marginTop: -36,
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
  statIconPill: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  securityIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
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
  segmentBtn: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
});
