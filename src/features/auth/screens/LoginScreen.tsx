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
import { useAppTheme } from '@/theme/useAppTheme';
import { useLoginMutation } from '../auth.api';
import { loginSchema, type LoginFormValues } from '../auth.schema';
import { persistAuthSession, setRegistrationNotice } from '../auth.slice';

const HIGHLIGHTS: { icon: FeatherIconName; title: string; subtitle: string }[] = [
  { icon: 'compass', title: 'Discover', subtitle: 'Explore curated genres' },
  { icon: 'bookmark', title: 'Collect', subtitle: 'Build your reading list' },
  { icon: 'camera', title: 'Journal', subtitle: 'Add notes & photos' },
];

function FeatureHighlightTile({
  icon,
  title,
  subtitle,
}: {
  icon: FeatherIconName;
  title: string;
  subtitle: string;
}) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.highlightWrap, animatedStyle]}>
      <Pressable
        onHoverIn={() => {
          setHovered(true);
          translateY.set(withSpring(-3, { damping: 14, stiffness: 320 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          translateY.set(withSpring(0, { damping: 14, stiffness: 320 }));
        }}
        accessible={false}
        style={[
          styles.highlightCard,
          hovered && theme.shadows.subtle,
          {
            backgroundColor: hovered
              ? theme.colors.primarySoft
              : theme.colors.surfaceElevated,
            borderColor: hovered ? theme.colors.primaryLight : theme.colors.border,
            borderRadius: theme.radii.md + 2,
          },
        ]}
      >
        <View
          style={[
            styles.highlightIconCircle,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <Feather name={icon} size={17} color={theme.colors.primary} />
        </View>
        <Text
          style={[
            theme.typography.captionBold,
            { color: theme.colors.text, marginTop: 8, textAlign: 'center' },
          ]}
        >
          {title}
        </Text>
        <Text
          numberOfLines={2}
          style={[
            theme.typography.micro,
            {
              color: theme.colors.textSecondary,
              marginTop: 2,
              textAlign: 'center',
              fontWeight: '400',
            },
          ]}
        >
          {subtitle}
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
          'Invalid username or password. Please check your details and try again.'
      );
    }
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
      <WaveHeader minHeight={262}>
        <SafeAreaView edges={isDesktop ? [] : ['top']} style={styles.heroInner}>
          <FadeInView offsetY={10} style={styles.heroCenter}>
            <Animated.View style={logoAnimatedStyle}>
              <LumoraLogo size={68} variant="white" />
            </Animated.View>

            <Text style={styles.welcomeTitle}>Welcome</Text>
            <Text style={styles.welcomeSubtitle}>Sign in to continue</Text>
          </FadeInView>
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
        <View>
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

          <FadeInView delay={70} style={{ gap: 16 }}>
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

            <View style={{ marginTop: 6 }}>
              <Button
                label="Sign In"
                icon="arrow-right"
                onPress={handleSubmit(onSubmit)}
                loading={isLoading}
                fullWidth
                testID="login-submit-button"
              />
            </View>
          </FadeInView>

          {/* Pleasant, welcoming feature highlight strip */}
          <FadeInView delay={140} style={{ marginTop: theme.spacing.xl }}>
            <View style={styles.sectionDivider}>
              <View
                style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
              />
              <Text
                style={[
                  theme.typography.micro,
                  {
                    color: theme.colors.textMuted,
                    marginHorizontal: theme.spacing.sm,
                    letterSpacing: 0.8,
                  },
                ]}
              >
                YOUR READING COMPANION
              </Text>
              <View
                style={[styles.dividerLine, { backgroundColor: theme.colors.border }]}
              />
            </View>

            <View style={[styles.highlightsRow, { marginTop: theme.spacing.md }]}>
              {HIGHLIGHTS.map((item) => (
                <FeatureHighlightTile
                  key={item.title}
                  icon={item.icon}
                  title={item.title}
                  subtitle={item.subtitle}
                />
              ))}
            </View>
          </FadeInView>
        </View>

        <FadeInView delay={190}>
          <View style={[styles.footerRow, { marginTop: theme.spacing.xl }]}>
            <Text style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
              New here?{' '}
            </Text>
            <Link href="/register" asChild>
              <Pressable
                onHoverIn={() => setSignupHovered(true)}
                onHoverOut={() => setSignupHovered(false)}
                style={styles.linkTouch}
              >
                <Text
                  style={[
                    theme.typography.bodyMedium,
                    {
                      color: signupHovered
                        ? theme.colors.accent
                        : theme.colors.primary,
                      fontWeight: '700',
                      textDecorationLine: signupHovered ? 'underline' : 'none',
                    },
                  ]}
                >
                  Create an account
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
    maxWidth: 430,
    width: '100%',
    borderRadius: 34,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroInner: {
    paddingTop: 36,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  heroCenter: {
    alignItems: 'center',
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginTop: 12,
  },
  welcomeSubtitle: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 15,
    fontWeight: '400',
    marginTop: 4,
  },
  formSheet: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 28,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  sectionDivider: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  highlightsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  highlightWrap: {
    flex: 1,
  },
  highlightCard: {
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
  },
  highlightIconCircle: {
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
