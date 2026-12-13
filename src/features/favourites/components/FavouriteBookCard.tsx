import Feather from '@expo/vector-icons/Feather';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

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

/**
 * Rich reading-list card featuring an inline preview of any attached
 * personal reading note and photo thumbnail (Digit 9 twist).
 */
export function FavouriteBookCard({
  book,
  onPress,
  onRemove,
  fullFlex = false,
}: FavouriteBookCardProps) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const noteText = book.note?.text?.trim() ?? '';
  const photoUri = book.note?.photoUri ?? null;
  const hasJournal = Boolean(noteText || photoUri);

  const formattedDate = book.note?.updatedAt
    ? new Date(book.note.updatedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : null;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, fullFlex && styles.flexCard]}>
      <Pressable
        onPress={onPress}
        onHoverIn={() => {
          setHovered(true);
          scale.set(withSpring(1.01, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(-3, { damping: 14, stiffness: 320 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          scale.set(withSpring(1, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(0, { damping: 14, stiffness: 320 }));
        }}
        onPressIn={() => {
          scale.set(withSpring(0.985, { damping: 14, stiffness: 380 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(hovered ? 1.01 : 1, { damping: 14, stiffness: 340 }));
        }}
        accessibilityRole="button"
        accessibilityLabel={`Open saved book ${book.title} by ${book.author}`}
        testID={`fav-card-${book.id}`}
        style={[
          styles.card,
          hovered ? theme.shadows.glow : theme.shadows.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: hovered ? theme.colors.primaryLight : theme.colors.border,
            borderRadius: theme.radii.xl,
            padding: theme.spacing.md,
          },
        ]}
      >
        {/* Top Row: Cover + Book Info + Heart Remove */}
        <View style={styles.topRow}>
          <View style={[styles.coverWrap, theme.shadows.subtle]}>
            <BookCover uri={book.coverUrl} title={book.title} width={74} height={110} />
          </View>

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
                    { color: theme.colors.textSecondary, marginTop: 3 },
                  ]}
                >
                  {book.author}
                </Text>
              </View>

              <AnimatedHeartButton
                isFavourite
                onPress={onRemove}
                size={18}
                accessibilityLabel={`Remove ${book.title} from reading list`}
                testID={`fav-remove-${book.id}`}
              />
            </View>

            <View style={styles.metaPills}>
              {book.firstPublishYear ? (
                <View
                  style={[
                    styles.pill,
                    { backgroundColor: theme.colors.surfaceElevated },
                  ]}
                >
                  <Feather name="calendar" size={11} color={theme.colors.accent} />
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
                    styles.pill,
                    { backgroundColor: theme.colors.primarySoft, maxWidth: 140 },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[theme.typography.micro, { color: theme.colors.primary }]}
                  >
                    {book.subject}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        {/* Bottom Personal Journal Preview Strip (Twist Showcase) */}
        {hasJournal ? (
          <View
            style={[
              styles.journalStrip,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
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
            ) : (
              <View
                style={[
                  styles.noteIconTile,
                  { backgroundColor: theme.colors.primarySoft },
                ]}
              >
                <Feather name="file-text" size={17} color={theme.colors.primary} />
              </View>
            )}

            <View style={styles.journalBody}>
              <View style={styles.journalLabelRow}>
                <View style={styles.journalBadges}>
                  {noteText ? (
                    <View style={styles.tinyBadge}>
                      <Feather name="edit-3" size={10} color={theme.colors.primary} />
                      <Text
                        style={[
                          theme.typography.micro,
                          { color: theme.colors.primary, marginLeft: 3 },
                        ]}
                      >
                        Note
                      </Text>
                    </View>
                  ) : null}
                  {photoUri ? (
                    <View style={styles.tinyBadge}>
                      <Feather name="camera" size={10} color={theme.colors.accent} />
                      <Text
                        style={[
                          theme.typography.micro,
                          { color: theme.colors.accent, marginLeft: 3 },
                        ]}
                      >
                        Photo
                      </Text>
                    </View>
                  ) : null}
                </View>
                {formattedDate ? (
                  <Text style={[theme.typography.micro, { color: theme.colors.textMuted }]}>
                    {formattedDate}
                  </Text>
                ) : null}
              </View>

              <Text
                numberOfLines={2}
                style={[
                  theme.typography.caption,
                  { color: theme.colors.text, marginTop: 3 },
                ]}
              >
                {noteText || 'Personal reading photo attached — tap to view or add a note.'}
              </Text>
            </View>

            <Feather name="chevron-right" size={16} color={theme.colors.primary} />
          </View>
        ) : (
          <View
            style={[
              styles.addNotePrompt,
              {
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.background,
                borderRadius: theme.radii.md,
              },
            ]}
          >
            <Feather name="plus-circle" size={15} color={theme.colors.primary} />
            <Text
              style={[
                theme.typography.captionBold,
                { color: theme.colors.primary, marginLeft: 8, flex: 1 },
              ]}
            >
              Add a personal note or photo
            </Text>
            <Feather name="arrow-right" size={14} color={theme.colors.primary} />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flexCard: {
    flex: 1,
  },
  card: {
    borderWidth: 1.5,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  coverWrap: {
    borderRadius: 10,
  },
  infoCol: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'space-between',
    gap: 10,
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
  metaPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  journalStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 10,
    gap: 10,
  },
  photoThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
  noteIconTile: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  journalBody: {
    flex: 1,
  },
  journalLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  journalBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tinyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addNotePrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
