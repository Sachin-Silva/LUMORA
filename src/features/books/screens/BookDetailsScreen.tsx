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

import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { StateView } from '@/components/StateView';
import { AnimatedHeartButton } from '@/features/favourites/components/AnimatedHeartButton';
import { toggleFavourite } from '@/features/favourites/favourites.slice';
import type { FavouriteBook } from '@/features/favourites/favourites.types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { useGetBookDetailsQuery } from '../books.api';
import { BookCover } from '../components/BookCover';

interface BookDetailsScreenProps {
  bookId: string;
  renderPersonalNotes?: (favourite: FavouriteBook | undefined) => ReactNode;
}

export function BookDetailsScreen({
  bookId,
  renderPersonalNotes,
}: BookDetailsScreenProps) {
  const theme = useAppTheme();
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
    <ScreenContainer edges={['top', 'bottom']}>
      <View
        style={[
          styles.topBar,
          {
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.xs,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.iconBtn,
            {
              backgroundColor: theme.colors.surfaceElevated,
              borderRadius: theme.radii.pill,
            },
          ]}
        >
          <Feather name="arrow-left" size={20} color={theme.colors.text} />
        </Pressable>

        <Text
          numberOfLines={1}
          style={[
            theme.typography.subheading,
            { color: theme.colors.text, flex: 1, textAlign: 'center', marginHorizontal: 8 },
          ]}
        >
          Book Details
        </Text>

        {book ? (
          <AnimatedHeartButton
            isFavourite={isFavourite}
            onPress={handleToggleFavourite}
            testID="details-heart-button"
          />
        ) : (
          <View style={styles.iconBtn} />
        )}
      </View>

      {isLoading ? (
        <StateView
          variant="loading"
          title="Fetching book details..."
          description={`Loading Open Library record (${bookId})`}
        />
      ) : isError || !book ? (
        <StateView
          variant="error"
          title="Unable to load book details"
          description="We couldn't fetch this book from Open Library right now."
          actionLabel="Try Again"
          onAction={() => refetch()}
        />
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.md,
            paddingBottom: theme.spacing.xxxl,
          }}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              isWide ? styles.wideLayout : styles.stackedLayout,
              { gap: theme.spacing.lg },
            ]}
          >
            <View
              style={[
                styles.heroCard,
                isWide && styles.heroWide,
                theme.shadows.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.lg,
                  padding: theme.spacing.lg,
                },
              ]}
            >
              <BookCover uri={book.coverUrl} title={book.title} width={144} height={212} />

              <Text
                style={[
                  theme.typography.title,
                  {
                    color: theme.colors.text,
                    textAlign: 'center',
                    marginTop: theme.spacing.md,
                  },
                ]}
              >
                {book.title}
              </Text>
              <Text
                style={[
                  theme.typography.bodyMedium,
                  {
                    color: theme.colors.textSecondary,
                    textAlign: 'center',
                    marginTop: 4,
                  },
                ]}
              >
                by {book.author}
              </Text>

              <View style={[styles.metaPills, { marginTop: theme.spacing.md }]}>
                {book.firstPublishDate || book.firstPublishYear ? (
                  <View
                    style={[
                      styles.pill,
                      {
                        backgroundColor: theme.colors.surfaceElevated,
                        borderRadius: theme.radii.pill,
                      },
                    ]}
                  >
                    <Feather name="calendar" size={14} color={theme.colors.textSecondary} />
                    <Text
                      style={[
                        theme.typography.captionBold,
                        { color: theme.colors.textSecondary, marginLeft: 6 },
                      ]}
                    >
                      {book.firstPublishDate ?? book.firstPublishYear}
                    </Text>
                  </View>
                ) : null}

                {book.ratingAverage ? (
                  <View
                    style={[
                      styles.pill,
                      {
                        backgroundColor: theme.colors.warningSoft,
                        borderRadius: theme.radii.pill,
                      },
                    ]}
                  >
                    <Feather name="star" size={14} color={theme.colors.warning} />
                    <Text
                      style={[
                        theme.typography.captionBold,
                        { color: theme.colors.warning, marginLeft: 6 },
                      ]}
                    >
                      {book.ratingAverage.toFixed(1)} ({book.ratingCount})
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={{ width: '100%', marginTop: theme.spacing.lg }}>
                <Button
                  label={isFavourite ? 'Saved in Favourites' : 'Save to Favourites'}
                  icon={isFavourite ? 'check' : 'bookmark'}
                  variant={isFavourite ? 'secondary' : 'primary'}
                  onPress={handleToggleFavourite}
                  fullWidth
                  testID="details-favourite-cta"
                />
              </View>
            </View>

            <View style={[styles.rightColumn, { gap: theme.spacing.lg }]}>
              {renderPersonalNotes ? renderPersonalNotes(favourite) : null}

              <View
                style={[
                  styles.sectionCard,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radii.lg,
                    padding: theme.spacing.lg,
                  },
                ]}
              >
                <View style={styles.sectionTitleRow}>
                  <Feather name="align-left" size={18} color={theme.colors.primary} />
                  <Text
                    style={[
                      theme.typography.heading,
                      { color: theme.colors.text, marginLeft: theme.spacing.xs },
                    ]}
                  >
                    About this book
                  </Text>
                </View>
                <Text
                  style={[
                    theme.typography.body,
                    {
                      color: theme.colors.textSecondary,
                      marginTop: theme.spacing.sm,
                    },
                  ]}
                >
                  {book.description ??
                    'No synopsis is available on Open Library for this edition yet. Save it to your reading list to record your own thoughts and reading photos.'}
                </Text>

                {book.subjects.length > 0 ? (
                  <View style={{ marginTop: theme.spacing.md }}>
                    <Text
                      style={[
                        theme.typography.captionBold,
                        { color: theme.colors.text, marginBottom: theme.spacing.xs },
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
                              backgroundColor: theme.colors.accentSoft,
                              borderRadius: theme.radii.pill,
                            },
                          ]}
                        >
                          <Text
                            style={[theme.typography.micro, { color: theme.colors.accent }]}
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
                      marginTop: theme.spacing.md,
                      borderTopColor: theme.colors.border,
                    },
                  ]}
                >
                  <Feather name="external-link" size={16} color={theme.colors.primary} />
                  <Text
                    style={[
                      theme.typography.captionBold,
                      { color: theme.colors.primary, marginLeft: 8 },
                    ]}
                  >
                    View record on Open Library
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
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
  rightColumn: {
    flex: 1,
  },
  metaPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  sectionCard: {
    borderWidth: 1,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subjectWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subjectTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  externalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderTopWidth: 1,
    paddingTop: 12,
  },
});
