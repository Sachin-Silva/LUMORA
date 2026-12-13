import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Button } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { LumoraHeroArt } from '@/components/LumoraHeroArt';
import { StateView } from '@/components/StateView';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { navigateToBookDetails } from '@/navigation/routes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { confirmAction } from '@/utils/confirm';
import { FavouriteBookCard } from '../components/FavouriteBookCard';
import { removeFavourite } from '../favourites.slice';
import type { FavouriteBook } from '../favourites.types';

type ReadingListFilter = 'all' | 'notes' | 'photos';

export function FavouritesScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const numColumns = width >= 760 ? 2 : 1;
  const isWide = width > 1060;
  const dispatch = useAppDispatch();
  const { items, order } = useAppSelector((state) => state.favourites);

  const [activeFilter, setActiveFilter] = useState<ReadingListFilter>('all');
  const [trackWidth, setTrackWidth] = useState(0);

  const filterIndex = activeFilter === 'all' ? 0 : activeFilter === 'notes' ? 1 : 2;
  const indicatorX = useSharedValue(0);
  const listOpacity = useSharedValue(1);
  const listTranslateY = useSharedValue(0);
  const isFirstFilterRef = useRef(true);

  const segmentWidth = trackWidth > 8 ? (trackWidth - 8) / 3 : 0;

  useEffect(() => {
    if (segmentWidth > 0) {
      indicatorX.set(
        withTiming(filterIndex * segmentWidth, {
          duration: 220,
          easing: Easing.out(Easing.cubic),
        })
      );
    }
  }, [filterIndex, indicatorX, segmentWidth]);

  useEffect(() => {
    if (isFirstFilterRef.current) {
      isFirstFilterRef.current = false;
      return;
    }
    const ease = { duration: 200, easing: Easing.out(Easing.cubic) };
    listOpacity.set(0.35);
    listTranslateY.set(6);
    listOpacity.set(withTiming(1, ease));
    listTranslateY.set(withTiming(0, ease));
  }, [activeFilter, listOpacity, listTranslateY]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: indicatorX.value }],
  }));

  const listAnimatedStyle = useAnimatedStyle(() => ({
    opacity: listOpacity.value,
    transform: [{ translateY: listTranslateY.value }],
  }));

  const favourites: FavouriteBook[] = useMemo(
    () =>
      order
        .map((id) => items[id])
        .filter((item): item is FavouriteBook => Boolean(item)),
    [items, order]
  );

  const notesCount = useMemo(
    () => favourites.filter((b) => Boolean(b.note?.text?.trim())).length,
    [favourites]
  );

  const photosCount = useMemo(
    () => favourites.filter((b) => Boolean(b.note?.photoUri)).length,
    [favourites]
  );

  const filteredBooks = useMemo(() => {
    if (activeFilter === 'notes') {
      return favourites.filter((b) => Boolean(b.note?.text?.trim()));
    }
    if (activeFilter === 'photos') {
      return favourites.filter((b) => Boolean(b.note?.photoUri));
    }
    return favourites;
  }, [activeFilter, favourites]);

  // Nielsen #5 Error Prevention: confirm removal if the book has a personal note or photo
  const handleRemoveBook = (book: FavouriteBook) => {
    const hasPersonalData = Boolean(
      book.note?.text?.trim() || book.note?.photoUri
    );
    if (hasPersonalData) {
      confirmAction(
        'Remove from Reading List?',
        `"${book.title}" has a personal note or photo attached. Removing it will also delete those attachments.`,
        'Remove',
        () => {
          dispatch(removeFavourite(book.id));
        }
      );
      return;
    }
    dispatch(removeFavourite(book.id));
  };

  const filters: {
    id: ReadingListFilter;
    label: string;
    count: number;
  }[] = [
      { id: 'all', label: 'All', count: favourites.length },
      { id: 'notes', label: 'Notes', count: notesCount },
      { id: 'photos', label: 'Photos', count: photosCount },
    ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {/* Light, calm pastel sky-blue top wave wash */}
      <View style={styles.topBackdropWrap} pointerEvents="none">
        <Svg width="100%" height="122" viewBox="0 0 420 122" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V84 C340 112, 240 74, 152 98 C88 114, 36 104, 0 90 Z"
            fill={theme.isDark ? '#0E1C36' : '#E6F2FF'}
          />
        </Svg>
      </View>

      <View
        style={[
          styles.topSafe,
          { paddingTop: Math.max(insets.top, 14) + 10 },
          isWide && styles.centered,
        ]}
      >
        {/* Minimal, airy top header */}
        <View style={[styles.headerRow, { paddingHorizontal: theme.spacing.md }]}>
          <View style={styles.headerTextCol}>
            <Text style={[theme.typography.title, { color: theme.colors.text }]}>
              Reading List
            </Text>
            <Text
              style={[
                theme.typography.caption,
                { color: theme.colors.textSecondary, marginTop: 2 },
              ]}
            >
              {favourites.length === 0
                ? 'No books saved yet'
                : `${favourites.length} ${favourites.length === 1 ? 'book' : 'books'} saved`}
            </Text>
          </View>

          <ThemeToggleButton size={44} />
        </View>

        {/* Single-row sliding segmented filter bar */}
        {favourites.length > 0 ? (
          <View style={{ paddingHorizontal: theme.spacing.md, marginTop: 14 }}>
            <View
              onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
              style={[
                styles.segmentedTrack,
                theme.shadows.subtle,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.lg,
                },
              ]}
            >
              {segmentWidth > 0 ? (
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.slidingIndicator,
                    { width: segmentWidth },
                    indicatorStyle,
                  ]}
                >
                  <LinearGradient
                    colors={theme.colors.gradientButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.slidingIndicatorFill}
                  />
                </Animated.View>
              ) : null}

              {filters.map((filter) => {
                const selected = activeFilter === filter.id;
                return (
                  <Pressable
                    key={filter.id}
                    onPress={() => setActiveFilter(filter.id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    style={styles.segmentWrap}
                  >
                    <View style={styles.segmentItem}>
                      <Text
                        style={
                          selected
                            ? styles.segmentTextActive
                            : [
                                theme.typography.captionBold,
                                { color: theme.colors.textSecondary },
                              ]
                        }
                      >
                        {filter.label} ({filter.count})
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
      </View>

      {/* Main List or Empty State */}
      <Animated.View style={[styles.bodyFlex, isWide && styles.centered, listAnimatedStyle]}>
        {favourites.length === 0 ? (
          <FadeInView delay={60} style={styles.emptyWrap}>
            <View
              style={[
                styles.emptyCard,
                theme.shadows.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radii.xl,
                  padding: theme.spacing.xl,
                },
              ]}
            >
              <LumoraHeroArt size={96} isDark={theme.isDark} />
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
                Your shelf is waiting
              </Text>
              <Text
                style={[
                  theme.typography.body,
                  {
                    color: theme.colors.textSecondary,
                    textAlign: 'center',
                    marginTop: theme.spacing.xs,
                    maxWidth: 300,
                  },
                ]}
              >
                Tap the heart on any book in Discover to save it here, then attach personal reading notes and photos.
              </Text>
              <View style={{ width: '100%', marginTop: theme.spacing.lg }}>
                <Button
                  label="Discover Books"
                  icon="compass"
                  onPress={() => router.push('/(tabs)')}
                  fullWidth
                />
              </View>
            </View>
          </FadeInView>
        ) : filteredBooks.length === 0 ? (
          <StateView
            variant="empty"
            icon={activeFilter === 'photos' ? 'camera' : 'file-text'}
            title={
              activeFilter === 'photos'
                ? 'No books with photos yet'
                : 'No books with notes yet'
            }
            description="Open any saved book to attach your personal thoughts or snap a reading photo."
            actionLabel="Show All Saved"
            onAction={() => setActiveFilter('all')}
          />
        ) : (
          <FlatList
            key={`fav-cols-${numColumns}`}
            numColumns={numColumns}
            columnWrapperStyle={numColumns > 1 ? { gap: theme.spacing.sm } : undefined}
            data={filteredBooks}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.md,
              paddingTop: theme.spacing.md,
              paddingBottom: theme.spacing.xxl,
              gap: theme.spacing.sm,
            }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <FavouriteBookCard
                book={item}
                fullFlex={numColumns > 1}
                onPress={() => navigateToBookDetails(item.id)}
                onRemove={() => handleRemoveBook(item)}
              />
            )}
          />
        )}
      </Animated.View>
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
    height: 122,
  },
  centered: {
    maxWidth: 1060,
    width: '100%',
    alignSelf: 'center',
  },
  topSafe: {
    width: '100%',
    paddingTop: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderWidth: 1,
    padding: 4,
    position: 'relative',
  },
  slidingIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 14,
    overflow: 'hidden',
  },
  slidingIndicatorFill: {
    flex: 1,
    borderRadius: 14,
  },
  segmentWrap: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
    zIndex: 1,
  },
  segmentItem: {
    minHeight: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTextActive: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  bodyFlex: {
    flex: 1,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  emptyCard: {
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    alignItems: 'center',
  },
});
