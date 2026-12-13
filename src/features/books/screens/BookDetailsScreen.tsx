import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { StateView } from '@/components/StateView';
import { AnimatedHeartButton } from '@/features/favourites/components/AnimatedHeartButton';
import { toggleFavourite } from '@/features/favourites/favourites.slice';
import type { FavouriteBook } from '@/features/favourites/favourites.types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { useGetBookDetailsQuery } from '../books.api';
import { BookCover } from '../components/BookCover';
import { BookDetailsSkeleton } from '../components/BookSkeleton';

interface BookDetailsScreenProps {
  bookId: string;
  renderPersonalNotes?: (favourite: FavouriteBook | undefined) => ReactNode;
}

export function BookDetailsScreen({
  bookId,
  renderPersonalNotes,
}: BookDetailsScreenProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const dispatch = useAppDispatch();
  const favourite = useAppSelector((state) => state.favourites.items[bookId]);
  const isFavourite = Boolean(favourite);

  const { data: book, isLoading, isError, refetch } = useGetBookDetailsQuery(bookId, {
    skip: !bookId,
  });

  const handleToggleFavourite = () => {
    if (!book) {
      return;
    }
    dispatch(
      toggleFavourite({
        id: book.id,
        title: book.title,
        author: book.author,
        coverUrl: book.coverUrl,
        firstPublishYear: book.firstPublishYear,
        subject: book.subject,
      })
    );
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: Math.max(insets.top, 12) + 6,
            borderBottomColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
          },
        ]}
      >
        <View style={[styles.topBarInner, isWide && styles.centered]}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={[
              styles.circleBtn,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <Feather name="arrow-left" size={19} color={theme.colors.text} />
          </Pressable>

          <Text
            numberOfLines={1}
            style={[
              theme.typography.subheading,
              { color: theme.colors.text, flex: 1, textAlign: 'center', marginHorizontal: 8 },
            ]}
          >
            Book details
          </Text>

          {book ? (
            <AnimatedHeartButton
              isFavourite={isFavourite}
              onPress={handleToggleFavourite}
              testID="details-heart-button"
            />
          ) : (
            <View style={styles.circleBtn} />
          )}
        </View>
      </View>

      {isLoading ? (
        <BookDetailsSkeleton isWide={isWide} />
      ) : isError || !book ? (
        <StateView
          variant="error"
          title="Unable to load book"
          description="Check your connection and try again."
          actionLabel="Try again"
          onAction={() => refetch()}
        />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isWide && styles.centered,
            {
              padding: theme.spacing.md,
              paddingBottom: Math.max(insets.bottom, 20) + 24,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              isWide ? styles.wideLayout : styles.stackedLayout,
              { gap: 16 },
            ]}
          >
            {/* Clean Editorial Book Summary Card */}
            <View
              style={[
                styles.heroCard,
                isWide && styles.heroWide,
                theme.shadows.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.lg,
                  padding: 20,
                },
              ]}
            >
              <View
                style={[
                  styles.coverStage,
                  {
                    backgroundColor: theme.colors.surfaceElevated,
                    borderRadius: theme.radii.md,
                  },
                ]}
              >
                <View style={theme.shadows.card}>
                  <BookCover
                    uri={book.coverUrl}
                    title={book.title}
                    width={142}
                    height={210}
                  />
                </View>
              </View>

              <Text
                style={[
                  theme.typography.title,
                  {
                    color: theme.colors.text,
                    textAlign: 'center',
                    marginTop: 18,
                  },
                ]}
              >
                {book.title}
              </Text>
              <Text
                style={[
                  theme.typography.body,
                  {
                    color: theme.colors.textSecondary,
                    textAlign: 'center',
                    marginTop: 4,
                  },
                ]}
              >
                {book.author}
              </Text>

              {(book.firstPublishDate || book.firstPublishYear || book.ratingAverage) ? (
                <View style={styles.metaRow}>
                  {book.firstPublishDate || book.firstPublishYear ? (
                    <View style={styles.metaItem}>
                      <Feather name="calendar" size={14} color={theme.colors.textMuted} />
                      <Text
                        style={[
                          theme.typography.caption,
                          { color: theme.colors.textSecondary, marginLeft: 5 },
                        ]}
                      >
                        {book.firstPublishDate ?? book.firstPublishYear}
                      </Text>
                    </View>
                  ) : null}

                  {book.ratingAverage ? (
                    <View style={styles.metaItem}>
                      <Feather name="star" size={14} color={theme.colors.warning} />
                      <Text
                        style={[
                          theme.typography.captionBold,
                          { color: theme.colors.text, marginLeft: 5 },
                        ]}
                      >
                        {book.ratingAverage.toFixed(1)}
                      </Text>
                      <Text
                        style={[
                          theme.typography.caption,
                          { color: theme.colors.textMuted, marginLeft: 3 },
                        ]}
                      >
                        ({book.ratingCount})
                      </Text>
                    </View>
                  ) : null}
                </View>
              ) : null}

              <View style={{ width: '100%', marginTop: 18 }}>
                <Button
                  label={isFavourite ? 'Saved in reading list' : 'Save to reading list'}
                  icon={isFavourite ? 'check' : 'bookmark'}
                  variant={isFavourite ? 'secondary' : 'primary'}
                  onPress={handleToggleFavourite}
                  fullWidth
                  testID="details-favourite-cta"
                />
              </View>
            </View>

            {/* Right Column: Personal Notes + Synopsis */}
            <View style={[styles.rightColumn, { gap: 16 }]}>
              {renderPersonalNotes ? renderPersonalNotes(favourite) : null}

              <View
                style={[
                  styles.sectionCard,
                  theme.shadows.subtle,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radii.lg,
                    padding: 20,
                  },
                ]}
              >
                <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
                  About this book
                </Text>
                <Text
                  style={[
                    theme.typography.body,
                    {
                      color: theme.colors.textSecondary,
                      marginTop: 10,
                    },
                  ]}
                >
                  {book.description ??
                    'No synopsis is available for this edition yet. Save it to your reading list to record your own thoughts and reading photos.'}
                </Text>

                {book.subjects.length > 0 ? (
                  <View style={{ marginTop: 16 }}>
                    <Text
                      style={[
                        theme.typography.captionBold,
                        { color: theme.colors.text, marginBottom: 8 },
                      ]}
                    >
                      Subjects
                    </Text>
                    <View style={styles.subjectWrap}>
                      {book.subjects.map((subject) => (
                        <View
                          key={subject}
                          style={[
                            styles.subjectTag,
                            {
                              backgroundColor: theme.colors.surfaceElevated,
                              borderColor: theme.colors.border,
                              borderRadius: theme.radii.sm,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              theme.typography.caption,
                              { color: theme.colors.textSecondary },
                            ]}
                          >
                            {subject}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : null}

                <Pressable
                  onPress={() => Linking.openURL(book.openLibraryUrl)}
                  accessibilityRole="link"
                  style={[
                    styles.externalLink,
                    {
                      marginTop: 16,
                      borderTopColor: theme.colors.border,
                    },
                  ]}
                >
                  <Feather name="external-link" size={15} color={theme.colors.primary} />
                  <Text
                    style={[
                      theme.typography.captionBold,
                      { color: theme.colors.primary, marginLeft: 8 },
                    ]}
                  >
                    View on Open Library
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  centered: {
    maxWidth: 1040,
    width: '100%',
    alignSelf: 'center',
  },
  topBar: {
    borderBottomWidth: 1,
  },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  circleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
  },
  wideLayout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stackedLayout: {
    flexDirection: 'column',
  },
  heroCard: {
    alignItems: 'center',
    borderWidth: 1,
  },
  heroWide: {
    width: 330,
  },
  coverStage: {
    width: '100%',
    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightColumn: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionCard: {
    borderWidth: 1,
  },
  subjectWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subjectTag: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  externalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    borderTopWidth: 1,
    paddingTop: 12,
  },
});
