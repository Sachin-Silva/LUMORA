import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AnimatedHeartButton } from '@/features/favourites/components/AnimatedHeartButton';
import type {
  BookSummary,
  PersonalNoteAttachment,
} from '@/features/favourites/favourites.types';
import { useAppTheme } from '@/theme/useAppTheme';
import { BookCover } from './BookCover';

interface BookCardProps {
  book: BookSummary;
  isFavourite: boolean;
  note?: PersonalNoteAttachment;
  onPress: () => void;
  onToggleFavourite: () => void;
  fullFlex?: boolean;
}

export function BookCard({
  book,
  isFavourite,
  note,
  onPress,
  onToggleFavourite,
  fullFlex = false,
}: BookCardProps) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);
  const hasNoteText = Boolean(note?.text?.trim());
  const hasPhoto = Boolean(note?.photoUri);

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${book.title} by ${book.author}`}
      testID={`book-card-${book.id}`}
      style={({ pressed }) => [
        styles.card,
        fullFlex && styles.flexCard,
        theme.shadows.subtle,
        {
          backgroundColor: theme.colors.surface,
          borderColor: hovered ? theme.colors.borderStrong : theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: 12,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <BookCover uri={book.coverUrl} title={book.title} width={72} height={106} />

      <View style={styles.meta}>
        <View style={styles.topRow}>
          <View style={styles.titleBlock}>
            <Text
              numberOfLines={2}
              style={[
                theme.typography.subheading,
                { color: hovered ? theme.colors.primary : theme.colors.text },
              ]}
            >
              {book.title}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                theme.typography.caption,
                { color: theme.colors.textSecondary, marginTop: 2 },
              ]}
            >
              {book.author}
            </Text>
          </View>

          <AnimatedHeartButton
            isFavourite={isFavourite}
            onPress={onToggleFavourite}
            size={17}
            accessibilityLabel={
              isFavourite
                ? `Remove ${book.title} from favourites`
                : `Add ${book.title} to favourites`
            }
            testID={`fav-toggle-${book.id}`}
          />
        </View>

        <View style={styles.metaRow}>
          {book.firstPublishYear ? (
            <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
              {book.firstPublishYear}
            </Text>
          ) : null}
          {book.firstPublishYear && book.subject ? (
            <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
              {' · '}
            </Text>
          ) : null}
          {book.subject ? (
            <Text
              numberOfLines={1}
              style={[
                theme.typography.caption,
                { color: theme.colors.primary, flexShrink: 1 },
              ]}
            >
              {book.subject}
            </Text>
          ) : null}
        </View>

        {hasNoteText || hasPhoto ? (
          <View
            style={[
              styles.noteLine,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderRadius: theme.radii.sm,
              },
            ]}
          >
            <Feather
              name={hasPhoto ? 'camera' : 'file-text'}
              size={12}
              color={theme.colors.textSecondary}
            />
            <Text
              numberOfLines={1}
              style={[
                theme.typography.caption,
                { color: theme.colors.textSecondary, marginLeft: 6, flex: 1 },
              ]}
            >
              {hasNoteText ? note?.text : 'Photo attached'}
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flexCard: {
    flex: 1,
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  meta: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
    minHeight: 106,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleBlock: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  noteLine: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 8,
  },
});
