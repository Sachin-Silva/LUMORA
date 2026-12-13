import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';

import { useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export default function TabsLayout() {
  const theme = useAppTheme();
  const favouritesCount = useAppSelector((state) => state.favourites.order.length);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 84 : 64,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
        },
        tabBarItemStyle: {
          minHeight: 48,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="compass"
              size={size}
              color={typeof color === 'string' ? color : theme.colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Favourites',
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.primary,
            color: theme.colors.primaryText,
          },
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="bookmark"
              size={size}
              color={typeof color === 'string' ? color : theme.colors.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Feather
              name="user"
              size={size}
              color={typeof color === 'string' ? color : theme.colors.textMuted}
            />
          ),
        }}
      />
    </Tabs>
  );
}
