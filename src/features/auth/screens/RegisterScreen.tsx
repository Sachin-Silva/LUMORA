import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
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
import { LumoraLogo } from '@/components/LumoraLogo';
import { WaveHeader } from '@/components/WaveHeader';
import { useAppDispatch } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { useRegisterMutation } from '../auth.api';
import { registerSchema, type RegisterFormValues } from '../auth.schema';
import { setRegistrationNotice } from '../auth.slice';

function PasswordStrengthMeter({ password }: { password: string }) {
  const theme = useAppTheme();

  if (!password) {
    return null;
  }

  const hasMinLen = password.length >= 8;
  const hasLetter = /[A-Za-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasBonus = password.length >= 12 || /[^A-Za-z0-9]/.test(password);

  const score = [hasMinLen, hasLetter, hasNumber, hasBonus].filter(Boolean).length;
  const strengthLabel =
    score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';
  const strengthColor =
    score <= 1
      ? theme.colors.danger
      : score === 2
        ? theme.colors.warning
        : score === 3
          ? theme.colors.primary
          : theme.colors.success;

  return (
    <View style={styles.strengthWrap}>
      <View style={styles.strengthBars}>
        {[1, 2, 3, 4].map((step) => (
          <View
            key={step}
            style={[
              styles.strengthBar,
              {
                backgroundColor:
                  step <= score ? strengthColor : theme.colors.border,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.strengthMeta}>
        <Text style={[theme.typography.micro, { color: strengthColor }]}>
          Strength: {strengthLabel}
        </Text>
        <View style={styles.ruleHints}>
          <RuleDot met={hasMinLen} label="8+ chars" />
          <RuleDot met={hasLetter} label="Letter" />
          <RuleDot met={hasNumber} label="Number" />
        </View>
      </View>
    </View>
  );
}

function RuleDot({ met, label }: { met: boolean; label: string }) {
  const theme = useAppTheme();
  return (
    <View style={styles.ruleItem}>
      <Feather
        name={met ? 'check-circle' : 'circle'}
        size={11}
        color={met ? theme.colors.success : theme.colors.textMuted}
      />
      <Text
        style={[
          theme.typography.micro,
          {
            color: met ? theme.colors.success : theme.colors.textMuted,
            marginLeft: 3,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export function RegisterScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 640;
  const dispatch = useAppDispatch();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [signinHovered, setSigninHovered] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const watchedPassword = useWatch({ control, name: 'password' });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const created = await registerUser({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      }).unwrap();

      dispatch(
        setRegistrationNotice(
          `Welcome, ${created.firstName}! Your account (@${created.username}) has been created. Sign in below to continue.`
        )
      );
      router.replace('/login');
    } catch {
      setServerError('Unable to create your account right now. Please try again.');
    }
  };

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
            <WaveHeader minHeight={216}>
              <SafeAreaView edges={isDesktop ? [] : ['top']} style={styles.heroInner}>
                <View style={styles.topRow}>
                  <Pressable
                    onPress={() => router.back()}
                    accessibilityRole="button"
                    accessibilityLabel="Back to login"
                    style={styles.backBtn}
                  >
                    <Feather name="arrow-left" size={22} color="#FFFFFF" />
                  </Pressable>
                  <LumoraLogo size={40} variant="white" />
                  <View style={styles.backBtn} />
                </View>

                <View style={styles.heroTextBlock}>
                  <Text style={styles.heroTitle}>Create Account</Text>
                  <Text style={styles.heroSubtitle}>
                    Start your personal reading shelf on LUMORA
                  </Text>
                </View>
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

              <FadeInView delay={60} style={{ gap: 15 }}>
                <View style={styles.nameRow}>
                  <View style={styles.flex}>
                    <Controller
                      control={control}
                      name="firstName"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <Input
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
                  name="username"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Username"
                      leftIcon="at-sign"
                      placeholder="Choose a username"
                      autoCapitalize="none"
                      autoCorrect={false}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.username?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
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

                <View>
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        label="Password"
                        leftIcon="lock"
                        placeholder="Create a strong password"
                        isPassword
                        autoCapitalize="none"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        error={errors.password?.message}
                      />
                    )}
                  />
                  <PasswordStrengthMeter password={watchedPassword} />
                </View>

                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Confirm Password"
                      leftIcon="shield"
                      placeholder="Re-enter your password"
                      isPassword
                      autoCapitalize="none"
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      error={errors.confirmPassword?.message}
                    />
                  )}
                />

                <View style={{ marginTop: 4 }}>
                  <Button
                    label="Create Account"
                    icon="user-plus"
                    onPress={handleSubmit(onSubmit)}
                    loading={isLoading}
                    fullWidth
                  />
                </View>
              </FadeInView>

              <View style={[styles.footerRow, { marginTop: theme.spacing.lg }]}>
                <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
                  Already have an account?{' '}
                </Text>
                <Link href="/login" asChild>
                  <Pressable
                    onHoverIn={() => setSigninHovered(true)}
                    onHoverOut={() => setSigninHovered(false)}
                    style={styles.linkTouch}
                  >
                    <Text
                      style={[
                        theme.typography.bodyMedium,
                        {
                          color: signinHovered
                            ? theme.colors.accent
                            : theme.colors.primary,
                          fontWeight: '700',
                          textDecorationLine: signinHovered ? 'underline' : 'none',
                        },
                      ]}
                    >
                      Sign in
                    </Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </View>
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
    maxWidth: 460,
    width: '100%',
    borderRadius: 34,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroInner: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTextBlock: {
    alignItems: 'center',
    marginTop: 6,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    marginTop: 4,
  },
  formSheet: {
    flex: 1,
    paddingTop: 10,
    paddingBottom: 28,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  strengthWrap: {
    marginTop: 8,
    gap: 6,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 6,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 99,
  },
  strengthMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  ruleHints: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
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
