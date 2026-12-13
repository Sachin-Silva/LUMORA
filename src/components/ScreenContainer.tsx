import type { ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useAppTheme } from '@/theme/useAppTheme';

interface ScreenContainerProps {
  children: ReactNode;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  maxWidth?: number;
}

export function ScreenContainer({
  children,
  edges = ['top'],
  style,
  maxWidth = 1040,
}: ScreenContainerProps) {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const isWide = width > maxWidth;

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.safe, { backgroundColor: theme.colors.background }]}
    >
      <View
        style={[
          styles.inner,
          isWide && { maxWidth, alignSelf: 'center', width: '100%' },
          style,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  inner: {
    flex: 1,
  },
});
