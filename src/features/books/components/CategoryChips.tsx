import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { FeatherIconName } from '@/components/Button';
import { useAppTheme } from '@/theme/useAppTheme';
import type { BookCategory } from '../books.types';

const CATEGORY_ICONS: Record<string, FeatherIconName> = {
  fiction: 'book-open',
  science_fiction: 'cpu',
  mystery: 'search',
  fantasy: 'feather',
  history: 'clock',
  philosophy: 'compass',
};

interface CategoryChipsProps {
  categories: BookCategory[];
  selectedId: string;
  onSelect: (category: BookCategory) => void;
}

export function CategoryChips({
  categories,
  selectedId,
  onSelect,
}: CategoryChipsProps) {
  const theme = useAppTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[
        styles.container,
        { paddingHorizontal: theme.spacing.md, gap: theme.spacing.xs },
      ]}
    >
      {categories.map((category) => {
        const selected = category.id === selectedId;
        const iconName = CATEGORY_ICONS[category.id] ?? 'book';

        return (
          <Pressable
            key={category.id}
            onPress={() => onSelect(category)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            style={({ pressed }) => [
              styles.chipWrap,
              selected && theme.shadows.subtle,
              {
                borderRadius: theme.radii.pill,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            {selected ? (
              <LinearGradient
                colors={theme.colors.gradientButton}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.chip,
                  {
                    borderRadius: theme.radii.pill,
                    borderColor: 'transparent',
                    paddingHorizontal: theme.spacing.md,
                  },
                ]}
              >
                <Feather name={iconName} size={14} color="#FFFFFF" />
                <Text
                  style={[
                    theme.typography.captionBold,
                    { color: '#FFFFFF', marginLeft: 6 },
                  ]}
                >
                  {category.label}
                </Text>
              </LinearGradient>
            ) : (
              <View
                style={[
                  styles.chip,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radii.pill,
                    paddingHorizontal: theme.spacing.md,
                  },
                ]}
              >
                <Feather name={iconName} size={14} color={theme.colors.primary} />
                <Text
                  style={[
                    theme.typography.captionBold,
                    { color: theme.colors.textSecondary, marginLeft: 6 },
                  ]}
                >
                  {category.label}
                </Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 6,
  },
  chipWrap: {
    overflow: 'hidden',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    borderWidth: 1,
  },
});
