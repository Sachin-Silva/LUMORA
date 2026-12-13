import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, type FeatherIconName } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';
import { useLoginMutation } from '../auth.api';
import { loginSchema, type LoginFormValues } from '../auth.schema';
import { persistAuthSession, setRegistrationNotice } from '../auth.slice';

function QuickAccessTile({
  icon,
  label,
  active,
  onPress,
  accessibilityLabel,
}: {
  icon: FeatherIconName;
  label: string;
  active?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.quickTileWrap, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onHoverIn={() => {
          setHovered(true);
          scale.set(withSpring(1.05, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(-3, { damping: 14, stiffness: 320 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          scale.set(withSpring(1, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(0, { damping: 14, stiffness: 320 }));
        }}
        onPressIn={() => {
          scale.set(withSpring(0.93, { damping: 14, stiffness: 380 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(hovered ? 1.05 : 1, { damping: 14, stiffness: 340 }));
        }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.quickTile,
          hovered || active ? theme.shadows.card : theme.shadows.subtle,
          {
            backgroundColor: active
              ? theme.colors.primarySoft
              : theme.colors.surface,
            borderColor:
              hovered || active ? theme.colors.primary : theme.colors.border,
            borderRadius: theme.radii.md + 2,
          },
        ]}
      >
        <Feather
          name={icon}
          size={21}
          color={hovered || active ? theme.colors.primary : theme.colors.accent}
        />
        <Text
          style={[
            theme.typography.micro,
            {
              color:
                hovered || active
                  ? theme.colors.primary
                  : theme.colors.textSecondary,
              marginTop: 4,
            },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function LoginScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 640;
  const dispatch = useAppDispatch();
  const registrationNotice = useAppSelector((state) => state.auth.registrationNotice);
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [activeDemo, setActiveDemo] = useState<'emilys' | 'michaelw' | null>(null);
  const [demoLinkHovered, setDemoLinkHovered] = useState(false);
  const [signupHovered, setSignupHovered] = useState(false);

  // Smooth continuous floating animation for the hero emblem & background waves
  const logoFloat = useSharedValue(0);
  const waveShift = useSharedValue(0);

  useEffect(() => {
    logoFloat.set(
      withRepeat(
        withTiming(-6, { duration: 2200, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
    waveShift.set(
      withRepeat(
        withTiming(10, { duration: 3600, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [logoFloat, waveShift]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: logoFloat.value }],
  }));

  const waveAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: waveShift.value }],
  }));

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const response = await login({
        username: values.username.trim(),
        password: values.password,
      }).unwrap();

      await dispatch(
        persistAuthSession({
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          user: {
            id: response.id,
            username: response.username,
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            image: response.image,
          },
        })
      ).unwrap();
    } catch (err: unknown) {
      const maybeData =
        typeof err === 'object' && err !== null && 'data' in err
          ? (err as { data?: { message?: string } }).data
          : undefined;
      setServerError(
        maybeData?.message ??
          'Unable to sign in. Please check your credentials and connection.'
      );
    }
  };

  const fillDemoAccount = (account: 'emilys' | 'michaelw') => {
    setServerError(null);
    setActiveDemo(account);
    if (account === 'emilys') {
      setValue('username', 'emilys', { shouldValidate: true });
      setValue('password', 'emilyspass', { shouldValidate: true });
    } else {
      setValue('username', 'michaelw', { shouldValidate: true });
      setValue('password', 'michaelwpass', { shouldValidate: true });
    }
  };

  const handleToggleTheme = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
  };

  const content = (
    <View
      style={[
        styles.shell,
        isDesktop && [
          styles.desktopFrame,
          theme.shadows.card,
          { borderColor: theme.colors.border },
        ],
        { backgroundColor: theme.colors.surface },
      ]}
    >
      {/* Wavy Radiant Sky-Blue Hero Header */}
      <LinearGradient
        colors={theme.colors.gradientHero}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={styles.heroBanner}
      >
        <Animated.View style={[styles.waveBlobOne, waveAnimatedStyle]} />
        <View style={styles.waveBlobTwo} />
        <View style={styles.waveBlobThree} />

        <SafeAreaView edges={isDesktop ? [] : ['top']} style={styles.heroInner}>
          <View style={styles.heroTopBar}>
            <View
              style={[
                styles.brandPill,
                {
                  backgroundColor: theme.colors.glassBg,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
            >
              <Feather name="book-open" size={13} color="#FFFFFF" />
              <Text style={styles.brandPillText}>LUMORA</Text>
            </View>
          </View>

          <FadeInView offsetY={12} style={styles.heroCenter}>
            <Animated.View
              style={[
                styles.logoCircle,
                logoAnimatedStyle,
                {
                  backgroundColor: theme.colors.glassBg,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
            >
              <Feather name="feather" size={32} color="#FFFFFF" />
            </Animated.View>

            <Text style={[theme.typography.display, styles.welcomeTitle]}>
              Welcome
            </Text>
            <Text style={[theme.typography.body, styles.welcomeSubtitle]}>
              Sign in to continue
            </Text>
          </FadeInView>
        </SafeAreaView>

        {/* Smooth Curved Wave Transition into White Sheet */}
        <View
          style={[
            styles.waveCutout,
            { backgroundColor: theme.colors.surface },
          ]}
        />
      </LinearGradient>

      {/* Clean Airy White Form Area */}
      <View
        style={[
          styles.formSheet,
          {
            backgroundColor: theme.colors.surface,
            paddingHorizontal: theme.spacing.xl,
          },
        ]}
      >
        {registrationNotice ? (
          <FadeInView delay={40}>
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: theme.colors.successSoft,
                  borderColor: theme.colors.success,
                  borderRadius: theme.radii.md,
                  padding: theme.spacing.sm,
                  marginBottom: theme.spacing.md,
                },
              ]}
            >
              <Feather name="check-circle" size={18} color={theme.colors.success} />
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.success, marginLeft: theme.spacing.xs, flex: 1 },
                ]}
              >
                {registrationNotice}
              </Text>
              <Pressable
                onPress={() => dispatch(setRegistrationNotice(null))}
                accessibilityLabel="Dismiss notice"
                hitSlop={10}
              >
                <Feather name="x" size={16} color={theme.colors.success} />
              </Pressable>
            </View>
          </FadeInView>
        ) : null}

        {serverError ? (
          <FadeInView delay={40}>
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: theme.colors.dangerSoft,
                  borderColor: theme.colors.danger,
                  borderRadius: theme.radii.md,
                  padding: theme.spacing.sm,
                  marginBottom: theme.spacing.md,
                },
              ]}
            >
              <Feather name="alert-triangle" size={18} color={theme.colors.danger} />
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.danger, marginLeft: theme.spacing.xs, flex: 1 },
                ]}
              >
                {serverError}
              </Text>
            </View>
          </FadeInView>
        ) : null}

        <FadeInView delay={80} style={{ gap: theme.spacing.md }}>
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                leftIcon="user"
                placeholder="Username (e.g. emilys)"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="username"
                value={value}
                onBlur={onBlur}
                onChangeText={(txt) => {
                  setActiveDemo(null);
                  onChange(txt);
                }}
                error={errors.username?.message}
                testID="login-username-input"
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                leftIcon="lock"
                placeholder="Password"
                isPassword
                autoCapitalize="none"
                textContentType="password"
                value={value}
                onBlur={onBlur}
                onChangeText={(txt) => {
                  setActiveDemo(null);
                  onChange(txt);
                }}
                error={errors.password?.message}
                testID="login-password-input"
              />
            )}
          />

          <View style={styles.rightLinkRow}>
            <Pressable
              onPress={() => fillDemoAccount('emilys')}
              onHoverIn={() => setDemoLinkHovered(true)}
              onHoverOut={() => setDemoLinkHovered(false)}
              accessibilityRole="button"
              accessibilityLabel="Fill demo credentials"
              style={styles.inlineLinkBtn}
            >
              <Text
                style={[
                  theme.typography.captionBold,
                  {
                    color: demoLinkHovered
                      ? theme.colors.accent
                      : theme.colors.primary,
                    textDecorationLine: demoLinkHovered ? 'underline' : 'none',
                  },
                ]}
              >
                Use Demo Account?
              </Text>
            </Pressable>
          </View>

          <Button
            label="Login"
            icon="arrow-right"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            fullWidth
            testID="login-submit-button"
          />
        </FadeInView>

        {/* Divider + 3 Interactive Quick-Access Cards */}
        <FadeInView delay={150} style={{ marginTop: theme.spacing.xl }}>
          <View style={styles.dividerRow}>
            <View
              style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
            />
            <Text
              style={[
                theme.typography.caption,
                {
                  color: theme.colors.textMuted,
                  marginHorizontal: theme.spacing.sm,
                },
              ]}
            >
              or quick fill
            </Text>
            <View
              style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
            />
          </View>

          <View style={[styles.quickRow, { marginTop: theme.spacing.md }]}>
            <QuickAccessTile
              icon="user-check"
              label="Emily"
              active={activeDemo === 'emilys'}
              onPress={() => fillDemoAccount('emilys')}
              accessibilityLabel="Fill Emily demo account"
            />
            <QuickAccessTile
              icon="users"
              label="Michael"
              active={activeDemo === 'michaelw'}
              onPress={() => fillDemoAccount('michaelw')}
              accessibilityLabel="Fill Michael demo account"
            />
            <QuickAccessTile
              icon={theme.isDark ? 'sun' : 'moon'}
              label={theme.isDark ? 'Light' : 'Dark'}
              onPress={handleToggleTheme}
              accessibilityLabel="Toggle light or dark theme"
            />
          </View>
        </FadeInView>

        {/* Sign Up Footer */}
        <FadeInView delay={210}>
          <View style={[styles.footerRow, { marginTop: theme.spacing.xl }]}>
            <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
              Don&apos;t have an account?{' '}
            </Text>
            <Link href="/register" asChild>
              <Pressable
                onHoverIn={() => setSignupHovered(true)}
                onHoverOut={() => setSignupHovered(false)}
                style={styles.linkTouch}
              >
                <Text
                  style={[
                    theme.typography.bodyMedium,
                    {
                      color: signupHovered
                        ? theme.colors.accent
                        : theme.colors.primary,
                      fontWeight: '700',
                      textDecorationLine: signupHovered ? 'underline' : 'none',
                    },
                  ]}
                >
                  Sign up
                </Text>
              </Pressable>
            </Link>
          </View>
        </FadeInView>
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={
        isDesktop
          ? theme.colors.gradientSoft
          : [theme.colors.surface, theme.colors.surface]
      }
      style={styles.flex}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.desktopScrollContent,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {content}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  desktopScrollContent: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  shell: {
    flex: 1,
    width: '100%',
  },
  desktopFrame: {
    flex: 0,
    maxWidth: 440,
    width: '100%',
    borderRadius: 34,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroBanner: {
    paddingTop: 18,
    paddingBottom: 62,
    overflow: 'hidden',
    position: 'relative',
  },
  waveBlobOne: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    top: -110,
    right: -70,
  },
  waveBlobTwo: {
    position: 'absolute',
    width: 240,
    height: 180,
    borderRadius: 110,
    backgroundColor: 'rgba(14, 165, 233, 0.28)',
    bottom: -20,
    left: -60,
    transform: [{ rotate: '-12deg' }],
  },
  waveBlobThree: {
    position: 'absolute',
    width: 220,
    height: 150,
    borderRadius: 100,
    backgroundColor: 'rgba(29, 78, 216, 0.25)',
    bottom: -10,
    right: -50,
    transform: [{ rotate: '14deg' }],
  },
  heroInner: {
    paddingHorizontal: 22,
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  brandPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  heroCenter: {
    alignItems: 'center',
  },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 26,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcomeTitle: {
    color: '#FFFFFF',
    marginTop: 16,
  },
  welcomeSubtitle: {
    color: 'rgba(255, 255, 255, 0.88)',
    marginTop: 4,
  },
  waveCutout: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 36,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
  },
  formSheet: {
    flex: 1,
    paddingTop: 8,
    paddingBottom: 30,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  rightLinkRow: {
    alignItems: 'flex-end',
    marginTop: -6,
  },
  inlineLinkBtn: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  quickTileWrap: {
    flex: 1,
  },
  quickTile: {
    minHeight: 68,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkTouch: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
