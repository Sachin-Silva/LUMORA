import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BookCover } from '@/features/books/components/BookCover';
import { useAppTheme } from '@/theme/useAppTheme';
import type { FavouriteBook } from '../favourites.types';
import { AnimatedHeartButton } from './AnimatedHeartButton';

interface FavouriteBookCardProps {
  book: FavouriteBook;
  onPress: () => void;
  onRemove: () => void;
  fullFlex?: boolean;
}

export function FavouriteBookCard({
  book,
  onPress,
  onRemove,
  fullFlex = false,
}: FavouriteBookCardProps) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);

  const noteText = book.note?.text?.trim() ?? '';
  const photoUri = book.note?.photoUri ?? null;
  const hasJournal = Boolean(noteText || photoUri);

  const formattedDate = book.note?.updatedAt
    ? new Date(book.note.updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <Pressable
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      accessibilityRole="button"
      accessibilityLabel={`Open saved book ${book.title} by ${book.author}`}
      testID={`fav-card-${book.id}`}
      style={({ pressed }) => [
        styles.card,
        fullFlex && styles.flexCard,
        theme.shadows.subtle,
        {
          backgroundColor: theme.colors.surface,
          borderColor: hovered ? theme.colors.borderStrong : theme.colors.border,
          borderRadius: theme.radii.lg,
          padding: 14,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <BookCover uri={book.coverUrl} title={book.title} width={68} height={100} />

        <View style={styles.infoCol}>
          <View style={styles.headerLine}>
            <View style={styles.titleWrap}>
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
              isFavourite
              onPress={onRemove}
              size={17}
              accessibilityLabel={`Remove ${book.title} from reading list`}
              testID={`fav-remove-${book.id}`}
            />
          </View>

          <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
            {[book.firstPublishYear, book.subject].filter(Boolean).join(' · ') || 'Saved book'}
          </Text>
        </View>
      </View>

      {hasJournal ? (
        <View
          style={[
            styles.journalStrip,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderRadius: theme.radii.md,
            },
          ]}
        >
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              style={styles.photoThumb}
              contentFit="cover"
              transition={180}
            />
          ) : null}

          <View style={styles.journalBody}>
            <View style={styles.journalMetaRow}>
              <Text style={[theme.typography.micro, { color: theme.colors.primary }]}>
                {noteText && photoUri
                  ? 'Note & photo'
                  : photoUri
                    ? 'Photo attached'
                    : 'Personal note'}
              </Text>
              {formattedDate ? (
                <Text style={[theme.typography.micro, { color: theme.colors.textMuted }]}>
                  {formattedDate}
                </Text>
              ) : null}
            </View>
            {noteText ? (
              <Text
                numberOfLines={2}
                style={[theme.typography.caption, { color: theme.colors.text, marginTop: 3 }]}
              >
                {noteText}
              </Text>
            ) : null}
          </View>

          <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
        </View>
      ) : (
        <View
          style={[
            styles.addNoteRow,
            { borderTopColor: theme.colors.border },
          ]}
        >
          <Feather name="edit-3" size={13} color={theme.colors.primary} />
          <Text
            style={[
              theme.typography.captionBold,
              { color: theme.colors.primary, marginLeft: 6, flex: 1 },
            ]}
          >
            Add note or photo
          </Text>
          <Feather name="chevron-right" size={15} color={theme.colors.textMuted} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flexCard: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoCol: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
    minHeight: 100,
  },
  headerLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleWrap: {
    flex: 1,
  },
  journalStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 10,
  },
  photoThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  journalBody: {
    flex: 1,
  },
  journalMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addNoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
  },
});
