import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import { Link } from 'expo-router';
import { useState } from 'react';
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
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { CelestialOrbArt } from '@/components/CelestialOrbArt';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { LumoraLogo } from '@/components/LumoraLogo';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';
import { useLoginMutation } from '../auth.api';
import { loginSchema, type LoginFormValues } from '../auth.schema';
import { persistAuthSession, setRegistrationNotice } from '../auth.slice';

export function LoginScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 640;
  const dispatch = useAppDispatch();
  const registrationNotice = useAppSelector((state) => state.auth.registrationNotice);
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const [signupHovered, setSignupHovered] = useState(false);
  const [themeBtnHovered, setThemeBtnHovered] = useState(false);

  const checkScale = useSharedValue(1);

  const checkAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  const {
    control,
    handleSubmit,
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
        expiresInMins: rememberMe ? 1440 : 60,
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
          'Invalid username or password. Please check your details and try again.'
      );
    }
  };

  const handleToggleRemember = () => {
    checkScale.set(withSpring(0.84, { damping: 12, stiffness: 380 }));
    setTimeout(() => {
      checkScale.set(withSpring(1, { damping: 12, stiffness: 320 }));
    }, 80);
    setRememberMe((prev) => !prev);
  };

  const handleToggleTheme = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
  };

  const cardSurface = theme.isDark ? '#0B1222' : '#F8FBFF';

  const content = (
    <View
      style={[
        styles.shell,
        isDesktop && [
          styles.desktopFrame,
          theme.shadows.card,
          { borderColor: theme.colors.border },
        ],
        { backgroundColor: cardSurface },
      ]}
    >
      {/* Subtle decorative sky-blue ambient glow top-right */}
      <View
        pointerEvents="none"
        style={[
          styles.ambientGlow,
          {
            backgroundColor: theme.isDark
              ? 'rgba(56, 189, 248, 0.12)'
              : 'rgba(56, 189, 248, 0.18)',
          },
        ]}
      />

      <SafeAreaView
        edges={isDesktop ? [] : ['top', 'bottom']}
        style={[styles.inner, { paddingHorizontal: theme.spacing.xl }]}
      >
        {/* Minimal top bar: Brand mark + Light/Dark toggle */}
        <View style={styles.topRow}>
          <View style={styles.brandChip}>
            <LumoraLogo size={28} variant={theme.isDark ? 'white' : 'brand'} />
            <Text
              style={[
                theme.typography.captionBold,
                {
                  color: theme.colors.text,
                  letterSpacing: 1.4,
                  marginLeft: 8,
                },
              ]}
            >
              LUMORA
            </Text>
          </View>

          <Pressable
            onPress={handleToggleTheme}
            onHoverIn={() => setThemeBtnHovered(true)}
            onHoverOut={() => setThemeBtnHovered(false)}
            accessibilityRole="button"
            accessibilityLabel={
              theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
            }
            style={[
              styles.themeToggleBtn,
              themeBtnHovered && theme.shadows.subtle,
              {
                backgroundColor: themeBtnHovered
                  ? theme.colors.primarySoft
                  : theme.colors.surface,
                borderColor: themeBtnHovered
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
        </View>

        {/* Asymmetrical Editorial Header: Bold Left Title + Floating 3D Sky Orb */}
        <FadeInView offsetY={12} style={styles.heroRow}>
          <View style={styles.heroTextCol}>
            <Text style={[styles.heroHeadline, { color: theme.colors.text }]}>
              Welcome{'\n'}Back!
            </Text>
            <Text
              style={[
                theme.typography.body,
                {
                  color: theme.colors.textSecondary,
                  marginTop: 8,
                },
              ]}
            >
              Sign in to continue
            </Text>
          </View>

          <CelestialOrbArt size={114} isDark={theme.isDark} />
        </FadeInView>

        {/* Form Body */}
        <View style={styles.formArea}>
          {registrationNotice ? (
            <FadeInView delay={30}>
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
            <FadeInView delay={30}>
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

          <FadeInView delay={70} style={{ gap: 14 }}>
            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  leftIcon="user"
                  placeholder="Username"
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="username"
                  value={value}
                  onBlur={onBlur}
                  onChangeText={onChange}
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
                  onChangeText={onChange}
                  error={errors.password?.message}
                  testID="login-password-input"
                />
              )}
            />

            {/* Clean interactive Remember Me toggle */}
            <Pressable
              onPress={handleToggleRemember}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: rememberMe }}
              style={styles.rememberRow}
            >
              <Animated.View
                style={[
                  styles.checkbox,
                  checkAnimatedStyle,
                  {
                    backgroundColor: rememberMe
                      ? theme.colors.primary
                      : theme.colors.surface,
                    borderColor: rememberMe
                      ? theme.colors.primary
                      : theme.colors.border,
                  },
                ]}
              >
                {rememberMe ? (
                  <Feather name="check" size={13} color="#FFFFFF" />
                ) : null}
              </Animated.View>
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.textSecondary, marginLeft: 10 },
                ]}
              >
                Remember me
              </Text>
            </Pressable>

            <View style={{ marginTop: 6 }}>
              <Button
                label="Login"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                testID="login-submit-button"
              />
            </View>
          </FadeInView>
        </View>

        {/* Bottom Footer */}
        <FadeInView delay={140}>
          <View style={styles.footerRow}>
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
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
                    theme.typography.captionBold,
                    {
                      color: signupHovered
                        ? theme.colors.accent
                        : theme.colors.primary,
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
      </SafeAreaView>
    </View>
  );

  return (
    <LinearGradient
      colors={
        isDesktop
          ? theme.colors.gradientSoft
          : [cardSurface, cardSurface]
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
    position: 'relative',
    overflow: 'hidden',
  },
  desktopFrame: {
    flex: 0,
    maxWidth: 420,
    minHeight: 640,
    width: '100%',
    borderRadius: 34,
    borderWidth: 1,
  },
  ambientGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    top: -70,
    right: -65,
  },
  inner: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 22,
    paddingBottom: 26,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themeToggleBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 24,
  },
  heroTextCol: {
    flex: 1,
    paddingRight: 8,
  },
  heroHeadline: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  formArea: {
    flex: 1,
    justifyContent: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    alignSelf: 'flex-start',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  linkTouch: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
