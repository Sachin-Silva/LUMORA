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
} from 'react-native';

import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { useLoginMutation } from '../auth.api';
import { loginSchema, type LoginFormValues } from '../auth.schema';
import { persistAuthSession, setRegistrationNotice } from '../auth.slice';

export function LoginScreen() {
  const theme = useAppTheme();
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
    <ScreenContainer edges={['top', 'bottom']} maxWidth={480}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { padding: theme.spacing.xl },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandBlock}>
            <View
              style={[
                styles.logoBadge,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radii.lg,
                },
              ]}
            >
              <Feather name="book-open" size={30} color={theme.colors.primary} />
            </View>
            <Text
              style={[
                theme.typography.display,
                { color: theme.colors.text, marginTop: theme.spacing.md },
              ]}
            >
              LUMORA
            </Text>
            <Text
              style={[
                theme.typography.body,
                {
                  color: theme.colors.textSecondary,
                  marginTop: theme.spacing.xxs,
                  textAlign: 'center',
                },
              ]}
            >
              Discover timeless books, curate your reading list, and capture personal reading notes.
            </Text>
          </View>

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

          <View
            style={[
              styles.card,
              theme.shadows.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.lg,
                padding: theme.spacing.lg,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.title,
                { color: theme.colors.text, marginBottom: theme.spacing.md },
              ]}
            >
              Welcome back
            </Text>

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

              <Button
                label="Sign In"
                icon="log-in"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                testID="login-submit-button"
              />
            </View>

            <Pressable
              onPress={fillDemoAccount}
              accessibilityRole="button"
              accessibilityLabel="Fill DummyJSON demo credentials"
              style={[
                styles.demoHint,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderRadius: theme.radii.md,
                  marginTop: theme.spacing.md,
                  padding: theme.spacing.sm,
                  minHeight: theme.touchTarget.minSize,
                },
              ]}
            >
              <Feather name="key" size={16} color={theme.colors.accent} />
              <View style={{ marginLeft: theme.spacing.xs, flex: 1 }}>
                <Text style={[theme.typography.captionBold, { color: theme.colors.text }]}>
                  Tap to fill DummyJSON test account
                </Text>
                <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                  emilys / emilyspass
                </Text>
              </View>
              <Feather name="arrow-up-right" size={16} color={theme.colors.accent} />
            </Pressable>
          </View>

          <View style={[styles.footerRow, { marginTop: theme.spacing.lg }]}>
            <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
              New to LUMORA?{' '}
            </Text>
            <Link href="/register" asChild>
              <Pressable style={styles.linkTouch}>
                <Text style={[theme.typography.bodyMedium, { color: theme.colors.primary, fontWeight: '700' }]}>
                  Create account
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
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
  brandBlock: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    borderWidth: 1,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  demoHint: {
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
