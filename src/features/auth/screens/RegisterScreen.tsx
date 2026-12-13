import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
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
import { useAppDispatch } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { useRegisterMutation } from '../auth.api';
import { registerSchema, type RegisterFormValues } from '../auth.schema';
import { setRegistrationNotice } from '../auth.slice';

export function RegisterScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isWide = width > 520;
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
          `Account created for ${created.firstName} (@${created.username}). DummyJSON simulates registration — sign in below with the demo account (emilys / emilyspass).`
        )
      );
      router.replace('/login');
    } catch {
      setServerError('Registration failed. Please check your connection and try again.');
    }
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
            <View style={[styles.orb, styles.orbTopRight]} />
            <SafeAreaView edges={['top']} style={[styles.heroInner, isWide && styles.wideBody]}>
              <View style={styles.headerRow}>
                <Pressable
                  onPress={() => router.back()}
                  accessibilityRole="button"
                  accessibilityLabel="Back to login"
                  style={[
                    styles.backBtn,
                    {
                      backgroundColor: theme.colors.glassBg,
                      borderColor: theme.colors.glassBorder,
                    },
                  ]}
                >
                  <Feather name="arrow-left" size={20} color="#FFFFFF" />
                </Pressable>
                <View style={{ marginLeft: theme.spacing.sm, flex: 1 }}>
                  <Text style={[theme.typography.title, { color: '#FFFFFF' }]}>
                    Create Account
                  </Text>
                  <Text
                    style={[
                      theme.typography.caption,
                      { color: 'rgba(255, 255, 255, 0.88)', marginTop: 2 },
                    ]}
                  >
                    Join LUMORA to discover books and save reading notes
                  </Text>
                </View>
              </View>
            </SafeAreaView>
          </LinearGradient>

          <View
            style={[
              styles.bodyContainer,
              isWide && styles.wideBody,
              { paddingHorizontal: theme.spacing.lg },
            ]}
          >
            <FadeInView delay={80}>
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
                  <View style={styles.nameRow}>
                    <View style={styles.flex}>
                      <Controller
                        control={control}
                        name="firstName"
                        render={({ field: { onChange, onBlur, value } }) => (
                          <Input
                            label="First Name"
                            placeholder="Emily"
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
                            placeholder="Johnson"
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
                        placeholder="reader_name"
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
                        label="Email"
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

                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <Input
                        label="Password"
                        leftIcon="lock"
                        placeholder="Min 8 chars, letters & numbers"
                        isPassword
                        autoCapitalize="none"
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        error={errors.password?.message}
                      />
                    )}
                  />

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

            <View style={[styles.footerRow, { marginTop: theme.spacing.lg }]}>
              <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
                Already have an account?{' '}
              </Text>
              <Link href="/login" asChild>
                <Pressable style={styles.linkTouch}>
                  <Text
                    style={[
                      theme.typography.bodyMedium,
                      { color: theme.colors.primary, fontWeight: '700' },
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
    paddingBottom: 36,
  },
  heroBanner: {
    paddingBottom: 56,
    paddingTop: 12,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: 'hidden',
    position: 'relative',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  orbTopRight: {
    width: 190,
    height: 190,
    top: -60,
    right: -40,
  },
  heroInner: {
    paddingHorizontal: 20,
    paddingTop: 10,
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyContainer: {
    marginTop: -34,
    width: '100%',
  },
  wideBody: {
    maxWidth: 500,
    alignSelf: 'center',
  },
  card: {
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
