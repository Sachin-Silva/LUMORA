import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AnimatedHeartButton } from '@/features/favourites/components/AnimatedHeartButton';
import type { BookSummary } from '@/features/favourites/favourites.types';
import { useAppTheme } from '@/theme/useAppTheme';
import { BookCover } from './BookCover';

interface FeaturedBookBannerProps {
  book: BookSummary;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
}

/**
 * Calm editorial spotlight card showcasing the top pick of the active genre.
 */
export function FeaturedBookBanner({
  book,
  isFavourite,
  onPress,
  onToggleFavourite,
}: FeaturedBookBannerProps) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      accessibilityRole="button"
      accessibilityLabel={`Featured book: ${book.title} by ${book.author}`}
      style={({ pressed }) => [
        styles.card,
        theme.shadows.card,
        {
          backgroundColor: theme.colors.primarySoft,
          borderColor: hovered ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radii.lg,
          opacity: pressed ? 0.94 : 1,
        },
      ]}
    >
      <View style={[styles.coverWrap, theme.shadows.card]}>
        <BookCover
          uri={book.coverUrl}
          title={book.title}
          width={86}
          height={128}
        />
      </View>

      <View style={styles.infoCol}>
        <View style={styles.topRow}>
          <Text
            style={[
              theme.typography.micro,
              { color: theme.colors.primary, letterSpacing: 0.9 },
            ]}
          >
            FEATURED PICK
          </Text>

          <AnimatedHeartButton
            isFavourite={isFavourite}
            onPress={onToggleFavourite}
            size={17}
            accessibilityLabel={
              isFavourite
                ? `Remove ${book.title} from favourites`
                : `Save ${book.title} to favourites`
            }
          />
        </View>

        <Text
          numberOfLines={2}
          style={[theme.typography.heading, { color: theme.colors.text }]}
        >
          {book.title}
        </Text>
        <Text
          numberOfLines={1}
          style={[theme.typography.caption, { color: theme.colors.textSecondary }]}
        >
          {book.author}
          {book.firstPublishYear ? ` · ${book.firstPublishYear}` : ''}
        </Text>

        <View style={styles.ctaRow}>
          <Text style={[theme.typography.captionBold, { color: theme.colors.primary }]}>
            View details
          </Text>
          <Feather
            name="arrow-right"
            size={14}
            color={theme.colors.primary}
            style={{ marginLeft: 4 }}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 16,
  },
  coverWrap: {
    borderRadius: 8,
  },
  infoCol: {
    flex: 1,
    marginLeft: 16,
    gap: 5,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
});
