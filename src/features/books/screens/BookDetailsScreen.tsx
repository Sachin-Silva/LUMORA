import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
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
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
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
      {/* Unified pastel sky-blue top wave wash matching Home, Favourites, and Profile */}
      <View style={styles.topBackdropWrap} pointerEvents="none">
        <Svg width="100%" height="140" viewBox="0 0 420 140" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V94 C340 128, 240 84, 152 112 C88 132, 36 120, 0 104 Z"
            fill={theme.isDark ? '#0E1C36' : '#E6F2FF'}
          />
        </Svg>
      </View>

      <View
        style={[
          styles.topBarInner,
          { paddingTop: Math.max(insets.top, 14) + 8 },
          isWide && styles.centered,
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.circleBackBtn,
            theme.shadows.subtle,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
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
          <View style={styles.circleBackBtn} />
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
          contentContainerStyle={[
            styles.scrollContent,
            isWide && styles.centered,
            { padding: theme.spacing.md, paddingBottom: theme.spacing.xxxl },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              isWide ? styles.wideLayout : styles.stackedLayout,
              { gap: theme.spacing.lg },
            ]}
          >
            <FadeInView delay={50} style={isWide ? styles.heroWide : undefined}>
              <View
                style={[
                  styles.heroCard,
                  theme.shadows.card,
                  {
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radii.xl,
                    padding: theme.spacing.lg,
                  },
                ]}
              >
                <LinearGradient
                  colors={theme.colors.gradientSoft}
                  style={[styles.coverBackdrop, { borderRadius: theme.radii.lg }]}
                >
                  <View style={theme.shadows.glow}>
                    <BookCover
                      uri={book.coverUrl}
                      title={book.title}
                      width={148}
                      height={218}
                    />
                  </View>
                </LinearGradient>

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
                      color: theme.colors.primary,
                      textAlign: 'center',
                      marginTop: 4,
                      fontWeight: '600',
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
                      <Feather name="calendar" size={14} color={theme.colors.primary} />
                      <Text
                        style={[
                          theme.typography.captionBold,
                          { color: theme.colors.text, marginLeft: 6 },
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
            </FadeInView>

            <View style={[styles.rightColumn, { gap: theme.spacing.lg }]}>
              {renderPersonalNotes ? (
                <FadeInView delay={110}>{renderPersonalNotes(favourite)}</FadeInView>
              ) : null}

              <FadeInView delay={170}>
                <View
                  style={[
                    styles.sectionCard,
                    theme.shadows.subtle,
                    {
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      borderRadius: theme.radii.xl,
                      padding: theme.spacing.lg,
                    },
                  ]}
                >
                  <View style={styles.sectionTitleRow}>
                    <View
                      style={[
                        styles.sectionIconPill,
                        { backgroundColor: theme.colors.primarySoft },
                      ]}
                    >
                      <Feather name="align-left" size={16} color={theme.colors.primary} />
                    </View>
                    <Text
                      style={[
                        theme.typography.heading,
                        { color: theme.colors.text, marginLeft: theme.spacing.sm },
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
                                backgroundColor: theme.colors.primarySoft,
                                borderRadius: theme.radii.pill,
                              },
                            ]}
                          >
                            <Text
                              style={[theme.typography.micro, { color: theme.colors.primary }]}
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
              </FadeInView>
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
    position: 'relative',
  },
  topBackdropWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  centered: {
    maxWidth: 1040,
    width: '100%',
    alignSelf: 'center',
  },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  circleBackBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
    width: 340,
  },
  coverBackdrop: {
    width: '100%',
    paddingVertical: 22,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingVertical: 7,
  },
  sectionCard: {
    borderWidth: 1,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIconPill: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subjectTag: {
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  externalLink: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    borderTopWidth: 1,
    paddingTop: 12,
  },
});
