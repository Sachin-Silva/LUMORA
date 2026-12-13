import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export const unstable_settings = {
  initialRouteName: 'login',
};

export default function AuthLayout() {
  const isNative = Platform.OS !== 'web';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        ...(isNative
          ? {
              animation: 'slide_from_right',
              animationDuration: 260,
              gestureEnabled: true,
              fullScreenGestureEnabled: true,
            }
          : {}),
      }}
    >
      <Stack.Screen
        name="login"
        options={isNative ? { animation: 'fade' } : undefined}
      />
      <Stack.Screen
        name="register"
        options={isNative ? { animation: 'slide_from_right' } : undefined}
      />
    </Stack>
  );
}
