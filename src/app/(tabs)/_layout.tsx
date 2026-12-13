import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';

import { useAppSelector } from '@/store/hooks';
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
  return (
    <View
      style={[
        styles.iconPill,
        focused && { backgroundColor: theme.colors.primarySoft },
      ]}
    >
      <Feather name={name} size={size - 2} color={color} />
    </View>
  );
}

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
          height: Platform.OS === 'ios' ? 86 : 68,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 24 : 10,
          ...theme.shadows.card,
        },
        tabBarItemStyle: {
          minHeight: 48,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          marginTop: 2,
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
          tabBarBadge: favouritesCount > 0 ? favouritesCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.primary,
            color: '#FFFFFF',
            fontWeight: '700',
          },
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
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
