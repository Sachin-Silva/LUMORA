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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { LumoraHeroArt } from '@/components/LumoraHeroArt';
import { useAppDispatch } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';
import { useRegisterMutation } from '../auth.api';
import { saveRegisteredAccount } from '../auth.localRegistry';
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
          {strengthLabel}
        </Text>
        <View style={styles.ruleHints}>
          <RuleDot met={hasMinLen} label="8+" />
          <RuleDot met={hasLetter} label="A-z" />
          <RuleDot met={hasNumber} label="0-9" />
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
  const insets = useSafeAreaInsets();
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

      await saveRegisteredAccount({
        id: created.id,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      dispatch(
        setRegistrationNotice(
          `Account created for ${values.firstName.trim()} (@${values.username.trim()}). Sign in to continue.`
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
        <Svg width="100%" height="150" viewBox="0 0 420 150" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V96 C345 134, 250 86, 162 118 C92 142, 38 128, 0 108 Z"
            fill={theme.isDark ? '#102242' : '#DCEEFF'}
          />
          <Path
            d="M160 0 H420 V74 C355 104, 275 76, 208 92 C174 100, 160 72, 160 0 Z"
            fill={theme.isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(56, 189, 248, 0.22)'}
          />
        </Svg>
      </View>

      <View
        style={[
          styles.inner,
          {
            paddingHorizontal: theme.spacing.lg,
            paddingTop: isDesktop ? 16 : Math.max(insets.top, 14) + 8,
            paddingBottom: isDesktop ? 18 : Math.max(insets.bottom, 12) + 8,
          },
        ]}
      >
        {/* Compact Top Header: Back + Centered Logo on Top + Light/Dark Switch */}
        <FadeInView offsetY={8} style={styles.topSection}>
          <View style={styles.topHeaderRow}>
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

            <LumoraHeroArt size={64} isDark={theme.isDark} />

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

          <View style={styles.titleBlock}>
            <Text style={[styles.headerTitle, { color: theme.colors.text }]}>
              Create Account
            </Text>
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textSecondary, marginTop: 2 },
              ]}
            >
              Start your reading journey
            </Text>
          </View>
        </FadeInView>

        {/* Compact Elevated White Form Card — fits cleanly without scrolling */}
        <FadeInView delay={60}>
          <View
            style={[
              styles.formCard,
              theme.shadows.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.xl,
                padding: theme.spacing.lg,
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
                    padding: theme.spacing.xs + 2,
                    marginBottom: theme.spacing.sm,
                  },
                ]}
              >
                <Feather name="alert-triangle" size={16} color={theme.colors.danger} />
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

            <View style={{ gap: 11 }}>
              <View style={styles.nameRow}>
                <View style={styles.flex}>
                  <Controller
                    control={control}
                    name="firstName"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        compact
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
                    compact
                    leftIcon="at-sign"
                    placeholder="Username"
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
                    compact
                    leftIcon="mail"
                    placeholder="Email address"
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
                      compact
                      leftIcon="lock"
                      placeholder="Password (8+ chars & number)"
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
                    compact
                    leftIcon="shield"
                    placeholder="Confirm password"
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
        <FadeInView delay={120}>
          <View style={styles.footerRow}>
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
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
                    theme.typography.captionBold,
                    {
                      color: signinHovered
                        ? theme.colors.accent
                        : theme.colors.primary,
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
      </View>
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
          bounces={false}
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
    paddingVertical: 20,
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
    maxWidth: 450,
    width: '100%',
    borderRadius: 32,
    borderWidth: 1,
  },
  topBackdropWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 150,
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 14,
    paddingBottom: 16,
    gap: 14,
  },
  topSection: {
    alignItems: 'center',
    gap: 4,
  },
  topHeaderRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleBlock: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 23,
    lineHeight: 28,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  iconActionBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
    gap: 10,
  },
  strengthWrap: {
    marginTop: 6,
    gap: 4,
  },
  strengthBars: {
    flexDirection: 'row',
    gap: 5,
  },
  strengthBar: {
    flex: 1,
    height: 3.5,
    borderRadius: 99,
  },
  strengthMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ruleHints: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
