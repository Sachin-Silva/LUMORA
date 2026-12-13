import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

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
  const scale = useSharedValue(1);
  const iconName = CATEGORY_ICONS[category.id] ?? 'book';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={onSelect}
        onHoverIn={() => {
          setHovered(true);
          scale.set(withSpring(1.04, { damping: 14, stiffness: 340 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          scale.set(withSpring(1, { damping: 14, stiffness: 340 }));
        }}
        onPressIn={() => {
          scale.set(withSpring(0.95, { damping: 14, stiffness: 380 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(hovered ? 1.04 : 1, { damping: 14, stiffness: 340 }));
        }}
        accessibilityRole="tab"
        accessibilityState={{ selected }}
        style={[
          styles.chipWrap,
          (selected || hovered) && theme.shadows.subtle,
          { borderRadius: theme.radii.pill },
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
                backgroundColor: hovered
                  ? theme.colors.primarySoft
                  : theme.colors.surface,
                borderColor: hovered ? theme.colors.primary : theme.colors.border,
                borderRadius: theme.radii.pill,
                paddingHorizontal: theme.spacing.md,
              },
            ]}
          >
            <Feather name={iconName} size={14} color={theme.colors.primary} />
            <Text
              style={[
                theme.typography.captionBold,
                {
                  color: hovered ? theme.colors.primary : theme.colors.textSecondary,
                  marginLeft: 6,
                },
              ]}
            >
              {category.label}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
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
        { paddingHorizontal: theme.spacing.md, gap: theme.spacing.xs },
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
    paddingVertical: 6,
  },
  chipWrap: {
    overflow: 'hidden',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    borderWidth: 1.5,
  },
});
