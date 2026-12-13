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
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { LumoraHeroArt } from '@/components/LumoraHeroArt';
import { LumoraLogo } from '@/components/LumoraLogo';
import { useAppDispatch } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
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
  const [backHovered, setBackHovered] = useState(false);
  const [themeBtnHovered, setThemeBtnHovered] = useState(false);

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
          `Account created for ${created.firstName} (@${created.username}). Sign in to continue.`
        )
      );
      router.replace('/login');
    } catch {
      setServerError('Unable to create your account right now. Please try again.');
    }
  };

  const handleToggleTheme = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
  };

  const canvasBg = theme.isDark ? '#070D19' : '#EEF5FF';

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
      {/* Matching sculpted sky-blue top wave wash */}
      <View style={styles.topBackdropWrap} pointerEvents="none">
        <Svg width="100%" height="220" viewBox="0 0 420 220" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V136 C345 190, 250 126, 162 168 C92 200, 38 184, 0 158 Z"
            fill={theme.isDark ? '#102242' : '#DCEEFF'}
          />
          <Path
            d="M150 0 H420 V106 C355 146, 275 108, 208 130 C172 142, 152 104, 150 0 Z"
            fill={theme.isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(56, 189, 248, 0.22)'}
          />
        </Svg>
      </View>

      <SafeAreaView
        edges={isDesktop ? [] : ['top', 'bottom']}
        style={[styles.inner, { paddingHorizontal: theme.spacing.lg }]}
      >
        {/* Top Bar: Back + Brand + Light/Dark Switch */}
        <View style={styles.topRow}>
          <View style={styles.leftTopGroup}>
            <Pressable
              onPress={() => router.back()}
              onHoverIn={() => setBackHovered(true)}
              onHoverOut={() => setBackHovered(false)}
              accessibilityRole="button"
              accessibilityLabel="Back to login"
              style={[
                styles.iconActionBtn,
                theme.shadows.subtle,
                {
                  backgroundColor: backHovered
                    ? theme.colors.primarySoft
                    : theme.colors.surface,
                  borderColor: backHovered
                    ? theme.colors.primary
                    : theme.colors.border,
                },
              ]}
            >
              <Feather name="arrow-left" size={18} color={theme.colors.text} />
            </Pressable>

            <View style={styles.brandChip}>
              <LumoraLogo size={24} variant={theme.isDark ? 'white' : 'brand'} />
              <Text
                style={[
                  theme.typography.captionBold,
                  {
                    color: theme.colors.text,
                    letterSpacing: 1.4,
                    marginLeft: 7,
                  },
                ]}
              >
                LUMORA
              </Text>
            </View>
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
              styles.iconActionBtn,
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

        {/* Matching Editorial Header + Dimensional LUMORA Book Symbol */}
        <FadeInView offsetY={12} style={styles.heroRow}>
          <View style={styles.heroTextCol}>
            <Text style={[styles.heroHeadline, { color: theme.colors.text }]}>
              Create{'\n'}Account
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
              Start your reading journey
            </Text>
          </View>

          <LumoraHeroArt size={96} isDark={theme.isDark} />
        </FadeInView>

        {/* Matching Elevated White Form Card */}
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

            <View style={{ gap: 15 }}>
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
            </View>
          </View>
        </FadeInView>

        {/* Bottom Footer */}
        <FadeInView delay={140}>
          <View style={styles.footerRow}>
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
        </FadeInView>
      </SafeAreaView>
    </View>
  );

  return (
    <LinearGradient
      colors={isDesktop ? theme.colors.gradientSoft : [canvasBg, canvasBg]}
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
    maxWidth: 460,
    width: '100%',
    borderRadius: 34,
    borderWidth: 1,
  },
  topBackdropWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 20,
    paddingBottom: 28,
    gap: 18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftTopGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconActionBtn: {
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
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  formCard: {
    borderWidth: 1,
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
