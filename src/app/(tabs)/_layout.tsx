import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { useEffect } from 'react';
import { Platform, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/theme/useAppTheme';

function TabIconBadge({
  name,
  color,
  focused,
  size,
}: {
  name: 'compass' | 'bookmark' | 'user';
  color: string;
  focused: boolean;
  size: number;
}) {
  const theme = useAppTheme();
  const scale = useSharedValue(focused ? 1 : 0.94);
  const translateY = useSharedValue(focused ? -1 : 0);

  useEffect(() => {
    if (focused) {
      scale.set(
        withSequence(
          withSpring(1.12, { damping: 10, stiffness: 320 }),
          withSpring(1, { damping: 14, stiffness: 280 })
        )
      );
      translateY.set(withSpring(-1.5, { damping: 14, stiffness: 300 }));
    } else {
      scale.set(withSpring(0.94, { damping: 14, stiffness: 280 }));
      translateY.set(withSpring(0, { damping: 14, stiffness: 280 }));
    }
  }, [focused, scale, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        styles.iconPill,
        animatedStyle,
        focused && {
          backgroundColor: theme.colors.primarySoft,
        },
      ]}
    >
      <Feather name={name} size={size - 3} color={color} />
    </Animated.View>
  );
}

export default function TabsLayout() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomInset = Platform.OS === 'ios' ? Math.max(insets.bottom, 16) : 10;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: Platform.OS === 'web' ? 'none' : 'shift',
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: 62 + bottomInset,
          paddingTop: 8,
          paddingBottom: bottomInset,
          ...theme.shadows.card,
        },
        tabBarItemStyle: {
          minHeight: 48,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.2,
          marginTop: 3,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconBadge
              name="compass"
              size={size}
              focused={focused}
              color={typeof color === 'string' ? color : theme.colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Favourites',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconBadge
              name="bookmark"
              size={size}
              focused={focused}
              color={typeof color === 'string' ? color : theme.colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <TabIconBadge
              name="user"
              size={size}
              focused={focused}
              color={typeof color === 'string' ? color : theme.colors.textMuted}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
