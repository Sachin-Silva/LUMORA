import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { useAppTheme } from '@/theme/useAppTheme';
import type { BookCategory } from '../books.types';

function CategoryChipItem({
  category,
  selected,
  onSelect,
}: {
  category: BookCategory;
  selected: boolean;
  onSelect: () => void;
}) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      onPress={onSelect}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected
            ? theme.colors.primary
            : hovered
              ? theme.colors.surfaceElevated
              : theme.colors.surface,
          borderColor: selected
            ? theme.colors.primary
            : hovered
              ? theme.colors.borderStrong
              : theme.colors.border,
          borderRadius: theme.radii.pill,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <Text
        style={[
          theme.typography.captionBold,
          {
            color: selected
              ? theme.colors.primaryText
              : theme.colors.textSecondary,
          },
        ]}
      >
        {category.label}
      </Text>
    </Pressable>
  );
}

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
        { paddingHorizontal: theme.spacing.md, gap: 8 },
      ]}
    >
      {categories.map((category) => (
        <CategoryChipItem
          key={category.id}
          category={category}
          selected={category.id === selectedId}
          onSelect={() => onSelect(category)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
