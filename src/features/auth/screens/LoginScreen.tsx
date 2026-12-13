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
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { useLoginMutation } from '../auth.api';
import { loginSchema, type LoginFormValues } from '../auth.schema';
import { persistAuthSession, setRegistrationNotice } from '../auth.slice';

export function LoginScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isWide = width > 520;
  const dispatch = useAppDispatch();
  const registrationNotice = useAppSelector((state) => state.auth.registrationNotice);
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);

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

  const fillDemoAccount = () => {
    setServerError(null);
    setValue('username', 'emilys', { shouldValidate: true });
    setValue('password', 'emilyspass', { shouldValidate: true });
  };

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <LinearGradient
            colors={theme.colors.gradientHero}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroBanner}
          >
            {/* Ambient decorative glass orbs */}
            <View style={[styles.orb, styles.orbTopRight]} />
            <View style={[styles.orb, styles.orbBottomLeft]} />

            <SafeAreaView edges={['top']} style={styles.heroInner}>
              <FadeInView offsetY={12} style={styles.brandBlock}>
                <View
                  style={[
                    styles.logoBadge,
                    {
                      backgroundColor: theme.colors.glassBg,
                      borderColor: theme.colors.glassBorder,
                    },
                  ]}
                >
                  <Feather name="book-open" size={30} color="#FFFFFF" />
                </View>
                <Text style={[theme.typography.display, styles.brandTitle]}>
                  LUMORA
                </Text>
                <Text style={[theme.typography.body, styles.brandSubtitle]}>
                  Discover timeless books, curate your reading list, and capture personal notes.
                </Text>
              </FadeInView>
            </SafeAreaView>
          </LinearGradient>

          <View
            style={[
              styles.bodyContainer,
              isWide && styles.wideBody,
              { paddingHorizontal: theme.spacing.lg },
            ]}
          >
            {registrationNotice ? (
              <FadeInView delay={60}>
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

            <FadeInView delay={100}>
              <View
                style={[
                  styles.card,
                  theme.shadows.card,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radii.xl,
                    padding: theme.spacing.xl,
                  },
                ]}
              >
                <View style={styles.cardHeader}>
                  <Text style={[theme.typography.title, { color: theme.colors.text }]}>
                    Welcome back
                  </Text>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.textSecondary, marginTop: 2 },
                    ]}
                  >
                    Sign in to sync your reading shelf & notes
                  </Text>
                </View>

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

                <View style={{ gap: theme.spacing.md }}>
                  <Controller
                    control={control}
                    name="username"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        label="Username"
                        leftIcon="user"
                        placeholder="e.g. emilys"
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

                  <View style={{ marginTop: 4 }}>
                    <Button
                      label="Sign In"
                      icon="log-in"
                      onPress={handleSubmit(onSubmit)}
                      loading={isLoading}
                      fullWidth
                      testID="login-submit-button"
                    />
                  </View>
                </View>

                <Pressable
                  onPress={fillDemoAccount}
                  accessibilityRole="button"
                  accessibilityLabel="Fill DummyJSON demo credentials"
                  style={({ pressed }) => [
                    styles.demoHint,
                    {
                      backgroundColor: theme.colors.primarySoft,
                      borderColor: theme.colors.border,
                      borderRadius: theme.radii.md,
                      marginTop: theme.spacing.lg,
                      padding: theme.spacing.sm,
                      minHeight: theme.touchTarget.minSize,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.demoIconCircle,
                      { backgroundColor: theme.colors.surface },
                    ]}
                  >
                    <Feather name="key" size={15} color={theme.colors.primary} />
                  </View>
                  <View style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                    <Text style={[theme.typography.captionBold, { color: theme.colors.text }]}>
                      Quick Demo Account
                    </Text>
                    <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                      Tap to fill emilys / emilyspass
                    </Text>
                  </View>
                  <Feather name="arrow-up-right" size={18} color={theme.colors.primary} />
                </Pressable>
              </View>
            </FadeInView>

            <FadeInView delay={180}>
              <View style={[styles.footerRow, { marginTop: theme.spacing.lg }]}>
                <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
                  New to LUMORA?{' '}
                </Text>
                <Link href="/register" asChild>
                  <Pressable style={styles.linkTouch}>
                    <Text
                      style={[
                        theme.typography.bodyMedium,
                        { color: theme.colors.primary, fontWeight: '700' },
                      ]}
                    >
                      Create account
                    </Text>
                  </Pressable>
                </Link>
              </View>
            </FadeInView>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 36,
  },
  heroBanner: {
    paddingBottom: 68,
    paddingTop: 20,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    overflow: 'hidden',
    position: 'relative',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  orbTopRight: {
    width: 210,
    height: 210,
    top: -70,
    right: -50,
  },
  orbBottomLeft: {
    width: 150,
    height: 150,
    bottom: -55,
    left: -35,
  },
  heroInner: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  brandBlock: {
    alignItems: 'center',
    maxWidth: 360,
  },
  logoBadge: {
    width: 68,
    height: 68,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    color: '#FFFFFF',
    marginTop: 14,
    letterSpacing: 1.5,
  },
  brandSubtitle: {
    color: 'rgba(255, 255, 255, 0.88)',
    textAlign: 'center',
    marginTop: 6,
  },
  bodyContainer: {
    marginTop: -42,
    width: '100%',
  },
  wideBody: {
    maxWidth: 480,
    alignSelf: 'center',
  },
  card: {
    borderWidth: 1,
  },
  cardHeader: {
    marginBottom: 18,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  demoHint: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  demoIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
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
