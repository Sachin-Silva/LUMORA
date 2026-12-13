import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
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

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { LumoraLogo } from '@/components/LumoraLogo';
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
      <Text style={[theme.typography.micro, { color: strengthColor }]}>
        {strengthLabel}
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

  return (
    <View style={[styles.flex, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.desktopScroll,
            {
              paddingTop: isDesktop ? 24 : Math.max(insets.top, 14) + 8,
              paddingBottom: isDesktop ? 24 : Math.max(insets.bottom, 12) + 12,
              paddingHorizontal: 20,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View
            style={[
              styles.container,
              isDesktop && [
                styles.desktopCard,
                theme.shadows.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ],
            ]}
          >
            {/* Compact Top Row: Back + Logo + Theme */}
            <View style={styles.topRow}>
              <Pressable
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel="Back to login"
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Feather name="arrow-left" size={18} color={theme.colors.text} />
              </Pressable>

              <LumoraLogo size={38} />

              <Pressable
                onPress={handleToggleTheme}
                accessibilityRole="button"
                accessibilityLabel={
                  theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
                }
                style={[
                  styles.iconBtn,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ]}
              >
                <Feather
                  name={theme.isDark ? 'sun' : 'moon'}
                  size={17}
                  color={theme.colors.textSecondary}
                />
              </Pressable>
            </View>

            <View style={styles.titleBlock}>
              <Text style={[theme.typography.title, { color: theme.colors.text }]}>
                Create account
              </Text>
              <Text
                style={[
                  theme.typography.caption,
                  { color: theme.colors.textSecondary, marginTop: 2 },
                ]}
              >
                Start your reading list
              </Text>
            </View>

            <View
              style={[
                !isDesktop && [
                  styles.mobileFormCard,
                  theme.shadows.card,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                  },
                ],
              ]}
            >
              {serverError ? (
                <View
                  style={[
                    styles.banner,
                    {
                      backgroundColor: theme.colors.dangerSoft,
                      borderColor: theme.colors.danger,
                      marginBottom: 12,
                    },
                  ]}
                >
                  <Feather name="alert-circle" size={16} color={theme.colors.danger} />
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.danger, marginLeft: 8, flex: 1 },
                    ]}
                  >
                    {serverError}
                  </Text>
                </View>
              ) : null}

              <View style={{ gap: 10 }}>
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
                    label="Create account"
                    onPress={handleSubmit(onSubmit)}
                    loading={isLoading}
                    fullWidth
                  />
                </View>
              </View>
            </View>

            <View style={styles.footerRow}>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Already have an account?{' '}
              </Text>
              <Link href="/login" asChild>
                <Pressable style={styles.linkTouch}>
                  <Text
                    style={[
                      theme.typography.captionBold,
                      { color: theme.colors.primary },
                    ]}
                  >
                    Sign in
                  </Text>
                </Pressable>
              </Link>
            </View>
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
    justifyContent: 'center',
  },
  desktopScroll: {
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    gap: 14,
  },
  desktopCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 28,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  mobileFormCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 10,
  },
  strengthWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  strengthBars: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 3,
    borderRadius: 99,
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
