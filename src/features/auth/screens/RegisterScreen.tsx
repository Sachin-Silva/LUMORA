import Feather from '@expo/vector-icons/Feather';
import { zodResolver } from '@hookform/resolvers/zod';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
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
import { useAppDispatch } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { useRegisterMutation } from '../auth.api';
import { registerSchema, type RegisterFormValues } from '../auth.schema';
import { setRegistrationNotice } from '../auth.slice';

export function RegisterScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 640;
  const dispatch = useAppDispatch();
  const [registerUser, { isLoading }] = useRegisterMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [signinHovered, setSigninHovered] = useState(false);

  const waveShift = useSharedValue(0);

  useEffect(() => {
    waveShift.set(
      withRepeat(
        withTiming(10, { duration: 3600, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [waveShift]);

  const waveAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: waveShift.value }],
  }));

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
          `Account created for ${created.firstName} (@${created.username}). DummyJSON simulates registration — tap Emily or Michael below to sign in.`
        )
      );
      router.replace('/login');
    } catch {
      setServerError('Registration failed. Please check your connection and try again.');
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
            <LinearGradient
              colors={theme.colors.gradientHero}
              start={{ x: 0.1, y: 0 }}
              end={{ x: 0.9, y: 1 }}
              style={styles.heroBanner}
            >
              <Animated.View style={[styles.waveBlobOne, waveAnimatedStyle]} />
              <View style={styles.waveBlobTwo} />

              <SafeAreaView edges={isDesktop ? [] : ['top']} style={styles.heroInner}>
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
                    <Text style={styles.heroSubtitle}>
                      Start your personal reading shelf on LUMORA
                    </Text>
                  </View>
                </View>
              </SafeAreaView>

              <View
                style={[
                  styles.waveCutout,
                  { backgroundColor: theme.colors.surface },
                ]}
              />
            </LinearGradient>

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

              <FadeInView delay={60} style={{ gap: theme.spacing.md }}>
                <View style={styles.nameRow}>
                  <View style={styles.flex}>
                    <Controller
                      control={control}
                      name="firstName"
                      render={({ field: { onChange, onBlur, value } }) => (
                        <Input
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

                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      leftIcon="lock"
                      placeholder="Password (min 8 chars + number)"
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
    paddingVertical: 32,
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
  heroBanner: {
    paddingTop: 18,
    paddingBottom: 56,
    overflow: 'hidden',
    position: 'relative',
  },
  waveBlobOne: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    top: -100,
    right: -60,
  },
  waveBlobTwo: {
    position: 'absolute',
    width: 200,
    height: 140,
    borderRadius: 90,
    backgroundColor: 'rgba(14, 165, 233, 0.25)',
    bottom: -15,
    left: -50,
  },
  heroInner: {
    paddingHorizontal: 20,
    paddingTop: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSubtitle: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 13,
    marginTop: 2,
  },
  waveCutout: {
    position: 'absolute',
    bottom: -1,
    left: 0,
    right: 0,
    height: 32,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
  },
  formSheet: {
    flex: 1,
    paddingTop: 8,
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
