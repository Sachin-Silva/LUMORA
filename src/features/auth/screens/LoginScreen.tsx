import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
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

  const handleToggleTheme = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
  };

  const showWelcomeBack = isReturningUser || Boolean(registrationNotice);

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
              paddingTop: isDesktop ? 32 : Math.max(insets.top, 16) + 12,
              paddingBottom: isDesktop ? 32 : Math.max(insets.bottom, 16) + 16,
              paddingHorizontal: 20,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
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
            {/* Clean Minimal Top Bar */}
            <View style={styles.topRow}>
              <View style={styles.brandRow}>
                <LumoraLogo size={34} />
                <Text
                  style={[
                    theme.typography.heading,
                    { color: theme.colors.text, marginLeft: 10 },
                  ]}
                >
                  Lumora
                </Text>
              </View>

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

            {/* Editorial Heading */}
            <View style={styles.headerBlock}>
              <Text style={[theme.typography.display, { color: theme.colors.text }]}>
                {showWelcomeBack ? 'Welcome back' : 'Welcome'}
              </Text>
              <Text
                style={[
                  theme.typography.body,
                  { color: theme.colors.textSecondary, marginTop: 6 },
                ]}
              >
                Sign in to continue
              </Text>
            </View>

            {/* Form Card on Mobile, Clean Inline on Desktop Card */}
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
              {registrationNotice ? (
                <View
                  style={[
                    styles.banner,
                    {
                      backgroundColor: theme.colors.successSoft,
                      borderColor: theme.colors.success,
                      marginBottom: 16,
                    },
                  ]}
                >
                  <Feather name="check-circle" size={16} color={theme.colors.success} />
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.success, marginLeft: 8, flex: 1 },
                    ]}
                  >
                    {registrationNotice}
                  </Text>
                  <Pressable
                    onPress={() => dispatch(setRegistrationNotice(null))}
                    accessibilityLabel="Dismiss notice"
                    hitSlop={10}
                  >
                    <Feather name="x" size={15} color={theme.colors.success} />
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
                      marginBottom: 16,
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
                  onPress={() => setRememberMe((prev) => !prev)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: rememberMe }}
                  style={styles.rememberRow}
                >
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: rememberMe
                          ? theme.colors.primary
                          : theme.colors.surface,
                        borderColor: rememberMe
                          ? theme.colors.primary
                          : theme.colors.borderStrong,
                      },
                    ]}
                  >
                    {rememberMe ? (
                      <Feather name="check" size={12} color="#FFFFFF" />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: theme.colors.textSecondary, marginLeft: 9 },
                    ]}
                  >
                    Remember me
                  </Text>
                </Pressable>

                <Button
                  label="Sign in"
                  onPress={handleSubmit(onSubmit)}
                  loading={isLoading}
                  fullWidth
                  testID="login-submit-button"
                />
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footerRow}>
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Don&apos;t have an account?{' '}
              </Text>
              <Link href="/register" asChild>
                <Pressable style={styles.linkTouch}>
                  <Text
                    style={[
                      theme.typography.captionBold,
                      { color: theme.colors.primary },
                    ]}
                  >
                    Sign up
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
    maxWidth: 420,
    alignSelf: 'center',
    gap: 24,
  },
  desktopCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBlock: {
    marginTop: 4,
  },
  mobileFormCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    alignSelf: 'flex-start',
    marginVertical: -4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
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
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
});
