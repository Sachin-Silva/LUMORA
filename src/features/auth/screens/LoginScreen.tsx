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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { LumoraHeroArt } from '@/components/LumoraHeroArt';
import { LumoraLogo } from '@/components/LumoraLogo';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';
import { useLoginMutation } from '../auth.api';
import { authenticateRegisteredAccount } from '../auth.localRegistry';
import { loginSchema, type LoginFormValues } from '../auth.schema';
import { persistAuthSession, setRegistrationNotice } from '../auth.slice';

export function LoginScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 640;
  const dispatch = useAppDispatch();
  const registrationNotice = useAppSelector((state) => state.auth.registrationNotice);
  const isReturningUser = useAppSelector((state) => state.auth.isReturningUser);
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
      // DummyJSON POST /users/add simulates registration without persisting
      // new users server-side — verify against locally registered accounts.
      const localSession = await authenticateRegisteredAccount(
        values.username,
        values.password
      );
      if (localSession) {
        await dispatch(persistAuthSession(localSession)).unwrap();
        return;
      }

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

  const canvasBg = theme.isDark ? '#070D19' : '#EEF5FF';
  const showWelcomeBack = isReturningUser || Boolean(registrationNotice);

  const content = (
    <View
      style={[
        styles.shell,
        isDesktop && [
          styles.desktopFrame,
          theme.shadows.card,
          { borderColor: theme.colors.border },
        ],
        { backgroundColor: canvasBg },
      ]}
    >
      {/* Soft sculpted sky-blue wave wash in top background */}
      <View style={styles.topBackdropWrap} pointerEvents="none">
        <Svg width="100%" height="230" viewBox="0 0 420 230" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V142 C345 198, 250 132, 162 174 C92 208, 38 190, 0 165 Z"
            fill={theme.isDark ? '#102242' : '#DCEEFF'}
          />
          <Path
            d="M150 0 H420 V112 C355 152, 275 112, 208 136 C172 149, 152 108, 150 0 Z"
            fill={theme.isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(56, 189, 248, 0.22)'}
          />
        </Svg>
      </View>

      <View
        style={[
          styles.inner,
          {
            paddingHorizontal: theme.spacing.lg,
            paddingTop: isDesktop ? 22 : Math.max(insets.top, 16) + 12,
            paddingBottom: isDesktop ? 28 : Math.max(insets.bottom, 16) + 12,
          },
        ]}
      >
        {/* Minimal top bar: Brand mark + Light/Dark switch */}
        <View style={styles.topRow}>
          <View style={styles.brandChip}>
            <LumoraLogo size={26} variant={theme.isDark ? 'white' : 'brand'} />
            <Text
              style={[
                theme.typography.captionBold,
                {
                  color: theme.colors.text,
                  letterSpacing: 1.5,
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
              theme.shadows.subtle,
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

        {/* Editorial Header: Contextual Welcome + Dimensional LUMORA Book Symbol */}
        <FadeInView offsetY={12} style={styles.heroRow}>
          <View style={styles.heroTextCol}>
            <Text style={[styles.heroHeadline, { color: theme.colors.text }]}>
              {showWelcomeBack ? 'Welcome\nBack!' : 'Welcome'}
            </Text>
            <Text
              style={[
                theme.typography.body,
                {
                  color: theme.colors.textSecondary,
                  marginTop: 6,
                },
              ]}
            >
              Sign in to continue
            </Text>
          </View>

          <LumoraHeroArt size={106} isDark={theme.isDark} />
        </FadeInView>

        {/* Crisp Elevated White Form Card (keeps layout balanced & filled without clutter) */}
        <FadeInView delay={70}>
          <View
            style={[
              styles.formCard,
              theme.shadows.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.xl,
                padding: theme.spacing.xl,
              },
            ]}
          >
            {registrationNotice ? (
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
            ) : null}

            {serverError ? (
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
            ) : null}

            <View style={{ gap: 16 }}>
              <Controller
                control={control}
                name="username"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Username"
                    leftIcon="user"
                    placeholder="Enter your username"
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
                    label="Password"
                    leftIcon="lock"
                    placeholder="Enter your password"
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

              <Button
                label="Login"
                icon="arrow-right"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                testID="login-submit-button"
              />
            </View>
          </View>
        </FadeInView>

        {/* Bottom Footer */}
        <FadeInView delay={140}>
          <View style={styles.footerRow}>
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
          : [canvasBg, canvasBg]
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
    paddingVertical: 28,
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
    maxWidth: 430,
    width: '100%',
    borderRadius: 34,
    borderWidth: 1,
  },
  topBackdropWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 230,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 20,
    paddingBottom: 28,
    gap: 20,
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
    paddingHorizontal: 4,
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
  formCard: {
    borderWidth: 1,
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
    marginTop: -4,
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
  },
  linkTouch: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
