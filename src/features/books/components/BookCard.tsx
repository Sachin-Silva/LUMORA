import Feather from '@expo/vector-icons/Feather';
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
  const hasNoteText = Boolean(note?.text?.trim());
  const hasPhoto = Boolean(note?.photoUri);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${book.title} by ${book.author}`}
      testID={`book-card-${book.id}`}
      style={({ pressed }) => [
        styles.card,
        fullFlex && styles.flexCard,
        theme.shadows.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: theme.spacing.sm,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <BookCover uri={book.coverUrl} title={book.title} width={76} height={112} />

      <View style={[styles.meta, { marginLeft: theme.spacing.sm }]}>
        <View style={styles.topRow}>
          <View style={styles.titleBlock}>
            <Text
              numberOfLines={2}
              style={[theme.typography.subheading, { color: theme.colors.text }]}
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
            size={18}
            accessibilityLabel={
              isFavourite
                ? `Remove ${book.title} from favourites`
                : `Add ${book.title} to favourites`
            }
            testID={`fav-toggle-${book.id}`}
          />
        </View>

        <View style={[styles.badgeRow, { marginTop: theme.spacing.xs }]}>
          {book.firstPublishYear ? (
            <View
              style={[
                styles.chip,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderRadius: theme.radii.pill,
                },
              ]}
            >
              <Feather name="calendar" size={11} color={theme.colors.textSecondary} />
              <Text
                style={[
                  theme.typography.micro,
                  { color: theme.colors.textSecondary, marginLeft: 4 },
                ]}
              >
                {book.firstPublishYear}
              </Text>
            </View>
          ) : null}

          {book.subject ? (
            <View
              style={[
                styles.chip,
                {
                  backgroundColor: theme.colors.accentSoft,
                  borderRadius: theme.radii.pill,
                  maxWidth: 150,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[theme.typography.micro, { color: theme.colors.accent }]}
              >
                {book.subject}
              </Text>
            </View>
          ) : null}
        </View>

        {hasNoteText || hasPhoto ? (
          <View
            style={[
              styles.notePreview,
              {
                backgroundColor: theme.colors.primarySoft,
                borderRadius: theme.radii.sm,
                marginTop: theme.spacing.xs,
                paddingHorizontal: 8,
                paddingVertical: 5,
              },
            ]}
          >
            <Feather
              name={hasPhoto ? 'camera' : 'file-text'}
              size={12}
              color={theme.colors.primary}
            />
            <Text
              numberOfLines={1}
              style={[
                theme.typography.caption,
                { color: theme.colors.primary, marginLeft: 6, flex: 1 },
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
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  flexCard: {
    flex: 1,
  },
  meta: {
    flex: 1,
    justifyContent: 'space-between',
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
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  notePreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
