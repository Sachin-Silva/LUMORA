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
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, type FeatherIconName } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { Input } from '@/components/Input';
import { LumoraLogo } from '@/components/LumoraLogo';
import { WaveHeader } from '@/components/WaveHeader';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';
import { useLoginMutation } from '../auth.api';
import { loginSchema, type LoginFormValues } from '../auth.schema';
import { persistAuthSession, setRegistrationNotice } from '../auth.slice';

function QuickAccessTile({
  icon,
  label,
  active,
  onPress,
  accessibilityLabel,
}: {
  icon: FeatherIconName;
  label: string;
  active?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.quickTileWrap, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onHoverIn={() => {
          setHovered(true);
          scale.set(withSpring(1.05, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(-3, { damping: 14, stiffness: 320 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          scale.set(withSpring(1, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(0, { damping: 14, stiffness: 320 }));
        }}
        onPressIn={() => {
          scale.set(withSpring(0.93, { damping: 14, stiffness: 380 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(hovered ? 1.05 : 1, { damping: 14, stiffness: 340 }));
        }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.quickTile,
          hovered || active ? theme.shadows.card : theme.shadows.subtle,
          {
            backgroundColor: active
              ? theme.colors.primarySoft
              : theme.colors.surface,
            borderColor:
              hovered || active ? theme.colors.primary : theme.colors.border,
            borderRadius: theme.radii.md + 2,
          },
        ]}
      >
        <Feather
          name={icon}
          size={20}
          color={hovered || active ? theme.colors.primary : theme.colors.accent}
        />
        <Text
          style={[
            theme.typography.micro,
            {
              color:
                hovered || active
                  ? theme.colors.primary
                  : theme.colors.textSecondary,
              marginTop: 4,
            },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function LoginScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 640;
  const dispatch = useAppDispatch();
  const registrationNotice = useAppSelector((state) => state.auth.registrationNotice);
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);
  const [activeDemo, setActiveDemo] = useState<'emilys' | 'michaelw' | null>(null);
  const [demoLinkHovered, setDemoLinkHovered] = useState(false);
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

  const fillDemoAccount = (account: 'emilys' | 'michaelw') => {
    setServerError(null);
    setActiveDemo(account);
    if (account === 'emilys') {
      setValue('username', 'emilys', { shouldValidate: true });
      setValue('password', 'emilyspass', { shouldValidate: true });
    } else {
      setValue('username', 'michaelw', { shouldValidate: true });
      setValue('password', 'michaelwpass', { shouldValidate: true });
    }
  };

  const handleToggleTheme = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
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
      {/* Sleek Smooth Bezier Wave Hero with Bespoke Vector Logo */}
      <WaveHeader minHeight={248}>
        <SafeAreaView edges={isDesktop ? [] : ['top']} style={styles.heroInner}>
          <FadeInView offsetY={10} style={styles.heroCenter}>
            <Animated.View style={logoAnimatedStyle}>
              <LumoraLogo size={64} variant="white" />
            </Animated.View>

            <Text style={styles.welcomeTitle}>Welcome</Text>
            <Text style={styles.welcomeSubtitle}>Sign in to continue</Text>
          </FadeInView>
        </SafeAreaView>
      </WaveHeader>

      {/* Clean Minimalist White Form Sheet */}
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

        <FadeInView delay={70} style={{ gap: 14 }}>
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                leftIcon="user"
                placeholder="Username"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="username"
                value={value}
                onBlur={onBlur}
                onChangeText={(txt) => {
                  setActiveDemo(null);
                  onChange(txt);
                }}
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
                leftIcon="lock"
                placeholder="Password"
                isPassword
                autoCapitalize="none"
                textContentType="password"
                value={value}
                onBlur={onBlur}
                onChangeText={(txt) => {
                  setActiveDemo(null);
                  onChange(txt);
                }}
                error={errors.password?.message}
                testID="login-password-input"
              />
            )}
          />

          <View style={styles.rightLinkRow}>
            <Pressable
              onPress={() => fillDemoAccount('emilys')}
              onHoverIn={() => setDemoLinkHovered(true)}
              onHoverOut={() => setDemoLinkHovered(false)}
              accessibilityRole="button"
              accessibilityLabel="Fill demo credentials"
              style={styles.inlineLinkBtn}
            >
              <Text
                style={[
                  theme.typography.captionBold,
                  {
                    color: demoLinkHovered
                      ? theme.colors.accent
                      : theme.colors.primary,
                    textDecorationLine: demoLinkHovered ? 'underline' : 'none',
                  },
                ]}
              >
                Use Demo Account?
              </Text>
            </Pressable>
          </View>

          <Button
            label="Login"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            fullWidth
            testID="login-submit-button"
          />
        </FadeInView>

        {/* Divider + 3 Interactive Quick-Access Cards */}
        <FadeInView delay={140} style={{ marginTop: theme.spacing.xl }}>
          <View style={styles.dividerRow}>
            <View
              style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
            />
            <Text
              style={[
                theme.typography.caption,
                {
                  color: theme.colors.textMuted,
                  marginHorizontal: theme.spacing.sm,
                },
              ]}
            >
              or continue with
            </Text>
            <View
              style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
            />
          </View>

          <View style={[styles.quickRow, { marginTop: theme.spacing.md }]}>
            <QuickAccessTile
              icon="user-check"
              label="Emily"
              active={activeDemo === 'emilys'}
              onPress={() => fillDemoAccount('emilys')}
              accessibilityLabel="Fill Emily demo account"
            />
            <QuickAccessTile
              icon="users"
              label="Michael"
              active={activeDemo === 'michaelw'}
              onPress={() => fillDemoAccount('michaelw')}
              accessibilityLabel="Fill Michael demo account"
            />
            <QuickAccessTile
              icon={theme.isDark ? 'sun' : 'moon'}
              label={theme.isDark ? 'Light' : 'Dark'}
              onPress={handleToggleTheme}
              accessibilityLabel="Toggle light or dark theme"
            />
          </View>
        </FadeInView>

        {/* Sign Up Footer */}
        <FadeInView delay={200}>
          <View style={[styles.footerRow, { marginTop: theme.spacing.xl }]}>
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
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
                    theme.typography.captionBold,
                    {
                      color: signupHovered
                        ? theme.colors.accent
                        : theme.colors.primary,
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
    maxWidth: 420,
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
    paddingTop: 10,
    paddingBottom: 28,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  rightLinkRow: {
    alignItems: 'flex-end',
    marginTop: -6,
  },
  inlineLinkBtn: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 14,
  },
  quickTileWrap: {
    flex: 1,
  },
  quickTile: {
    minHeight: 66,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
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
