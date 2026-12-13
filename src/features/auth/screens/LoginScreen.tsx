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
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { LumoraLogo } from '@/components/LumoraLogo';
import { WaveHeader } from '@/components/WaveHeader';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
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
  const [forgotInfoVisible, setForgotInfoVisible] = useState(false);
  const [forgotHovered, setForgotHovered] = useState(false);
  const [signupHovered, setSignupHovered] = useState(false);

  const logoFloat = useSharedValue(0);

  useEffect(() => {
    logoFloat.set(
      withRepeat(
        withTiming(-5, { duration: 2400, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [logoFloat]);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: logoFloat.value }],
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
    setForgotInfoVisible(false);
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
          'Invalid username or password. Please check your credentials and try again.'
      );
    }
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
      <WaveHeader minHeight={254}>
        <SafeAreaView edges={isDesktop ? [] : ['top']} style={styles.heroInner}>
          <FadeInView offsetY={10} style={styles.heroCenter}>
            <Animated.View style={logoAnimatedStyle}>
              <LumoraLogo size={66} variant="white" />
            </Animated.View>

            <Text style={styles.welcomeTitle}>Welcome Back</Text>
            <Text style={styles.welcomeSubtitle}>Sign in to continue to LUMORA</Text>
          </FadeInView>
        </SafeAreaView>
      </WaveHeader>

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

        {forgotInfoVisible ? (
          <FadeInView delay={30}>
            <View
              style={[
                styles.banner,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.md,
                  padding: theme.spacing.sm,
                  marginBottom: theme.spacing.md,
                },
              ]}
            >
              <Feather name="info" size={17} color={theme.colors.primary} />
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.textSecondary, marginLeft: theme.spacing.xs, flex: 1 },
                ]}
              >
                Please check your registered email or contact support to reset your account password.
              </Text>
              <Pressable
                onPress={() => setForgotInfoVisible(false)}
                accessibilityLabel="Close password help"
                hitSlop={10}
              >
                <Feather name="x" size={16} color={theme.colors.textMuted} />
              </Pressable>
            </View>
          </FadeInView>
        ) : null}

        <FadeInView delay={70} style={{ gap: 16 }}>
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

          <View style={styles.rightLinkRow}>
            <Pressable
              onPress={() => setForgotInfoVisible((prev) => !prev)}
              onHoverIn={() => setForgotHovered(true)}
              onHoverOut={() => setForgotHovered(false)}
              accessibilityRole="button"
              accessibilityLabel="Forgot password"
              style={styles.inlineLinkBtn}
            >
              <Text
                style={[
                  theme.typography.captionBold,
                  {
                    color: forgotHovered
                      ? theme.colors.accent
                      : theme.colors.primary,
                    textDecorationLine: forgotHovered ? 'underline' : 'none',
                  },
                ]}
              >
                Forgot Password?
              </Text>
            </Pressable>
          </View>

          <Button
            label="Sign In"
            icon="log-in"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            fullWidth
            testID="login-submit-button"
          />
        </FadeInView>

        <FadeInView delay={140}>
          <View
            style={[
              styles.securityFoot,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderRadius: theme.radii.md,
                marginTop: theme.spacing.xl,
                paddingVertical: 10,
                paddingHorizontal: 14,
              },
            ]}
          >
            <Feather name="shield" size={15} color={theme.colors.primary} />
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textSecondary, marginLeft: 8 },
              ]}
            >
              Encrypted session stored in device Keychain / Keystore
            </Text>
          </View>
        </FadeInView>

        <FadeInView delay={190}>
          <View style={[styles.footerRow, { marginTop: theme.spacing.lg }]}>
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
    paddingVertical: 28,
    paddingHorizontal: 16,
  },
  shell: {
    flex: 1,
    width: '100%',
  },
  desktopFrame: {
    flex: 0,
    maxWidth: 430,
    width: '100%',
    borderRadius: 34,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroInner: {
    paddingTop: 34,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  heroCenter: {
    alignItems: 'center',
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginTop: 12,
  },
  welcomeSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 15,
    fontWeight: '400',
    marginTop: 4,
  },
  formSheet: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 30,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  rightLinkRow: {
    alignItems: 'flex-end',
    marginTop: -8,
  },
  inlineLinkBtn: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  securityFoot: {
    flexDirection: 'row',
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
