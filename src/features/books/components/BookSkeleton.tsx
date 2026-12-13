import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';

export function BookSkeletonList({ count = 5 }: { count?: number }) {
  const theme = useAppTheme();

  return (
    <View style={{ gap: theme.spacing.sm, paddingHorizontal: theme.spacing.md }}>
      {Array.from({ length: count }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.lg,
              padding: theme.spacing.sm,
            },
          ]}
        >
          <View
            style={[
              styles.cover,
              {
                backgroundColor: theme.colors.skeleton,
                borderRadius: theme.radii.sm,
              },
            ]}
          />
          <View style={styles.lines}>
            <View
              style={[
                styles.line,
                { width: '82%', height: 18, backgroundColor: theme.colors.skeleton },
              ]}
            />
            <View
              style={[
                styles.line,
                { width: '55%', height: 14, backgroundColor: theme.colors.skeleton },
              ]}
            />
            <View
              style={[
                styles.line,
                { width: '35%', height: 22, borderRadius: 99, backgroundColor: theme.colors.skeleton },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    alignItems: 'center',
  },
  cover: {
    width: 76,
    height: 112,
  },
  lines: {
    flex: 1,
    marginLeft: 12,
    gap: 10,
  },
  line: {
    borderRadius: 6,
  },
});
