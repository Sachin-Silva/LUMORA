import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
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

import { FadeInView } from '@/components/FadeInView';
import { LumoraLogo } from '@/components/LumoraLogo';
import { StateView } from '@/components/StateView';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { toggleFavourite } from '@/features/favourites/favourites.slice';
import type { BookSummary } from '@/features/favourites/favourites.types';
import { navigateToBookDetails } from '@/navigation/routes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import {
  booksApi,
  useGetBooksBySubjectQuery,
  useSearchBooksQuery,
} from '../books.api';
import { BOOK_CATEGORIES, type BookCategory } from '../books.types';
import { BookCard } from '../components/BookCard';
import { BookSkeletonList } from '../components/BookSkeleton';
import { CategoryChips } from '../components/CategoryChips';
import { FeaturedBookBanner } from '../components/FeaturedBookBanner';

function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomeScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const numColumns = width >= 760 ? 2 : 1;
  const isWide = width > 1060;
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteItems = useAppSelector((state) => state.favourites.items);

  const [selectedCategory, setSelectedCategory] = useState<BookCategory>(
    BOOK_CATEGORIES[0]
  );
  const [offsetsByCategory, setOffsetsByCategory] = useState<Record<string, number>>({});
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const currentOffset = offsetsByCategory[selectedCategory.id] ?? 0;
  const listRef = useRef<FlatList<BookSummary>>(null);
  const prefetchSubject = booksApi.usePrefetch('getBooksBySubject');
  const prefetchedGenresRef = useRef(false);

  // Smooth fade-glide whenever new books appear after switching genre, refreshing, or searching
  const feedOpacity = useSharedValue(1);
  const feedTranslateY = useSharedValue(0);
  const refreshSpin = useSharedValue(0);
  const lastRenderedFeedRef = useRef<string | null>(null);

  const feedKey = `${selectedCategory.id}-${currentOffset}-${debouncedQuery}`;

  const feedAnimatedStyle = useAnimatedStyle(() => ({
    opacity: feedOpacity.value,
    transform: [{ translateY: feedTranslateY.value }],
  }));

  const refreshIconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${refreshSpin.value}deg` }],
  }));

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, 380);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const isSearching = debouncedQuery.length >= 2;
  const isDebouncing =
    searchInput.trim().length >= 2 && searchInput.trim() !== debouncedQuery;

  const subjectQuery = useGetBooksBySubjectQuery(
    {
      subjectKey: selectedCategory.subjectKey,
      label: selectedCategory.label,
      offset: currentOffset,
    },
    { skip: isSearching }
  );

  const searchQuery = useSearchBooksQuery(debouncedQuery, {
    skip: !isSearching,
  });

  const activeQuery = isSearching ? searchQuery : subjectQuery;
  // Use currentData so switching genres or tapping New Picks never leaves stale books on screen
  const allBooks: BookSummary[] = useMemo(
    () => activeQuery.currentData ?? [],
    [activeQuery.currentData]
  );

  // Hick's Law Spotlight: surface #1 pick in browse mode, list the rest cleanly below
  const featuredBook = !isSearching && allBooks.length > 0 ? allBooks[0] : null;
  const listBooks = useMemo(
    () => (featuredBook ? allBooks.slice(1) : allBooks),
    [allBooks, featuredBook]
  );

  const isInitialLoading =
    activeQuery.isLoading ||
    (activeQuery.isFetching && activeQuery.currentData === undefined);
  const isRefreshing =
    activeQuery.isFetching && activeQuery.currentData !== undefined;
  const hasError = activeQuery.isError && activeQuery.currentData === undefined;

  // Animate smoothly when a new shelf/search finishes rendering
  useEffect(() => {
    if (isInitialLoading || allBooks.length === 0) return;
    if (lastRenderedFeedRef.current === null) {
      lastRenderedFeedRef.current = feedKey;
      return;
    }
    if (lastRenderedFeedRef.current === feedKey) return;
    lastRenderedFeedRef.current = feedKey;

    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    const ease = { duration: 200, easing: Easing.out(Easing.cubic) };
    feedOpacity.set(0.35);
    feedTranslateY.set(8);
    feedOpacity.set(withTiming(1, ease));
    feedTranslateY.set(withTiming(0, ease));
  }, [allBooks.length, feedKey, feedOpacity, feedTranslateY, isInitialLoading]);

  // Background prefetch next "New Picks" batch for the active genre so New Picks feels instant
  useEffect(() => {
    if (isSearching || isInitialLoading || allBooks.length === 0) return;
    const nextOffset = currentOffset + 24 >= 144 ? 0 : currentOffset + 24;
    const timer = setTimeout(() => {
      prefetchSubject({
        subjectKey: selectedCategory.subjectKey,
        label: selectedCategory.label,
        offset: nextOffset,
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [
    allBooks.length,
    currentOffset,
    isInitialLoading,
    isSearching,
    prefetchSubject,
    selectedCategory.label,
    selectedCategory.subjectKey,
  ]);

  // Background prefetch sibling genres once the initial shelf loads so genre taps feel instant
  useEffect(() => {
    if (prefetchedGenresRef.current || isInitialLoading || allBooks.length === 0) {
      return;
    }
    prefetchedGenresRef.current = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    BOOK_CATEGORIES.forEach((cat, index) => {
      if (cat.id === selectedCategory.id) return;
      const timer = setTimeout(() => {
        prefetchSubject({
          subjectKey: cat.subjectKey,
          label: cat.label,
          offset: 0,
        });
      }, 450 + index * 320);
      timers.push(timer);
    });
    return () => {
      timers.forEach((t) => clearTimeout(t));
    };
  }, [allBooks.length, isInitialLoading, prefetchSubject, selectedCategory.id]);

  const handleToggleFavourite = (book: BookSummary) => {
    dispatch(toggleFavourite(book));
  };

  const handleRefreshDiscover = () => {
    refreshSpin.set(0);
    refreshSpin.set(
      withTiming(360, { duration: 420, easing: Easing.out(Easing.cubic) })
    );

    if (isSearching) {
      void activeQuery.refetch();
      return;
    }
    // Advance Open Library offset by 24 books on each refresh (cycling through 144 books per genre)
    setOffsetsByCategory((prev) => {
      const current = prev[selectedCategory.id] ?? 0;
      const next = current + 24 >= 144 ? 0 : current + 24;
      return { ...prev, [selectedCategory.id]: next };
    });
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedQuery('');
  };

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Reader';
  const firstLetter = user
    ? (user.firstName?.trim()?.[0] || user.username.trim()?.[0] || 'L').toUpperCase()
    : 'L';

  const greeting = getTimeOfDayGreeting();

  const listHeader = (
    <View style={{ gap: theme.spacing.md, marginBottom: theme.spacing.sm }}>
      {/* Spotlight Hero Pick (only when browsing categories) */}
      {featuredBook ? (
        <FadeInView delay={40}>
          <FeaturedBookBanner
            book={featuredBook}
            isFavourite={Boolean(favouriteItems[featuredBook.id])}
            onPress={() => navigateToBookDetails(featuredBook.id)}
            onToggleFavourite={() => handleToggleFavourite(featuredBook)}
          />
        </FadeInView>
      ) : null}

      {/* Nielsen #1 Visibility of System Status: clear section title + live count */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.sectionTitleGroup}>
          <Feather
            name={isSearching ? 'search' : 'book-open'}
            size={16}
            color={theme.colors.primary}
          />
          <Text
            style={[
              theme.typography.heading,
              { color: theme.colors.text, marginLeft: 8 },
            ]}
          >
            {isSearching
              ? `Results for "${debouncedQuery}"`
              : `Popular in ${selectedCategory.label}`}
          </Text>
        </View>

        <View style={styles.sectionRightGroup}>
          {!isSearching ? (
            <Pressable
              onPress={handleRefreshDiscover}
              accessibilityRole="button"
              accessibilityLabel="Load fresh books"
              style={({ pressed }) => [
                styles.shuffleBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Animated.View style={refreshIconStyle}>
                <Feather name="refresh-cw" size={13} color={theme.colors.primary} />
              </Animated.View>
              <Text
                style={[
                  theme.typography.micro,
                  { color: theme.colors.primary, marginLeft: 5 },
                ]}
              >
                New Picks
              </Text>
            </Pressable>
          ) : null}

          <View
            style={[
              styles.countBadge,
              { backgroundColor: theme.colors.primarySoft },
            ]}
          >
            <Text style={[theme.typography.micro, { color: theme.colors.primary }]}>
              {allBooks.length} {allBooks.length === 1 ? 'book' : 'books'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {/* Subtle airy sky-blue top wave wash */}
      <View style={styles.topBackdropWrap} pointerEvents="none">
        <Svg width="100%" height="156" viewBox="0 0 420 156" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V106 C340 144, 240 94, 152 126 C88 148, 36 134, 0 116 Z"
            fill={theme.isDark ? '#0E1C36' : '#E6F2FF'}
          />
        </Svg>
      </View>

      <View
        style={[
          styles.topSafe,
          { paddingTop: Math.max(insets.top, 14) + 10 },
          isWide && styles.centeredContainer,
        ]}
      >
        {/* Airy, uncluttered top header: Greeting + Name + Single Avatar */}
        <View style={[styles.headerRow, { paddingHorizontal: theme.spacing.md }]}>
          <View style={styles.greetingCol}>
            <View style={styles.brandRow}>
              <LumoraLogo size={18} variant={theme.isDark ? 'white' : 'brand'} />
              <Text
                style={[
                  theme.typography.caption,
                  {
                    color: theme.colors.textSecondary,
                    marginLeft: 6,
                    fontWeight: '500',
                  },
                ]}
              >
                {greeting}
              </Text>
            </View>
            <Text
              numberOfLines={1}
              style={[
                theme.typography.title,
                { color: theme.colors.text, marginTop: 2 },
              ]}
            >
              {displayName}
            </Text>
          </View>

          <View style={styles.topRightActions}>
            <ThemeToggleButton size={46} />

            <Pressable
              onPress={() => router.push('/(tabs)/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              style={[
                styles.avatarBtn,
                theme.shadows.subtle,
                {
                  backgroundColor: theme.colors.primary,
                },
              ]}
            >
              <Text style={[theme.typography.subheading, { color: '#FFFFFF', fontWeight: '800' }]}>
                {firstLetter}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Airy Elevated Search Bar */}
        <View
          style={{
            paddingHorizontal: theme.spacing.md,
            marginTop: theme.spacing.md,
            marginBottom: theme.spacing.sm,
          }}
        >
          <View
            style={[
              styles.searchBox,
              searchFocused ? theme.shadows.glow : theme.shadows.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: searchFocused
                  ? theme.colors.primary
                  : theme.colors.border,
                borderRadius: theme.radii.lg,
                minHeight: 54,
                paddingHorizontal: theme.spacing.sm + 2,
              },
            ]}
          >
            <View
              style={[
                styles.searchIconBadge,
                { backgroundColor: theme.colors.primarySoft },
              ]}
            >
              {isDebouncing || (isSearching && activeQuery.isFetching) ? (
                <ActivityIndicator size="small" color={theme.colors.primary} />
              ) : (
                <Feather name="search" size={17} color={theme.colors.primary} />
              )}
            </View>
            <TextInput
              value={searchInput}
              onChangeText={setSearchInput}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search titles, authors, or topics..."
              placeholderTextColor={theme.colors.textMuted}
              returnKeyType="search"
              autoCorrect={false}
              style={[
                theme.typography.body,
                styles.searchInput,
                { color: theme.colors.text },
              ]}
              testID="home-search-input"
            />
            {searchInput.length > 0 ? (
              <Pressable
                onPress={handleClearSearch}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                style={styles.clearBtn}
                hitSlop={8}
              >
                <Feather name="x-circle" size={18} color={theme.colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Hick's Law: Focused genre pills when browsing; clean reset bar when searching */}
        {!isSearching ? (
          <View style={{ marginBottom: theme.spacing.xxs }}>
            <CategoryChips
              categories={BOOK_CATEGORIES}
              selectedId={selectedCategory.id}
              onSelect={setSelectedCategory}
            />
          </View>
        ) : (
          <FadeInView offsetY={4} duration={180}>
            <View
              style={[
                styles.searchFilterBar,
                { paddingHorizontal: theme.spacing.md },
              ]}
            >
              <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
                Search results
              </Text>
              <Pressable
                onPress={handleClearSearch}
                accessibilityRole="button"
                style={[
                  styles.clearPill,
                  { backgroundColor: theme.colors.primarySoft },
                ]}
              >
                <Feather name="x" size={13} color={theme.colors.primary} />
                <Text
                  style={[
                    theme.typography.captionBold,
                    { color: theme.colors.primary, marginLeft: 4 },
                  ]}
                >
                  Clear
                </Text>
              </Pressable>
            </View>
          </FadeInView>
        )}
      </View>

      {/* Main Content Feed */}
      <Animated.View
        style={[styles.bodyFlex, isWide && styles.centeredContainer, feedAnimatedStyle]}
      >
        {isInitialLoading ? (
          <BookSkeletonList />
        ) : hasError ? (
          <StateView
            variant="error"
            title="Could not load books"
            description="Check your internet connection and try again."
            actionLabel="Retry"
            onAction={() => activeQuery.refetch()}
          />
        ) : allBooks.length === 0 ? (
          <StateView
            variant="empty"
            icon="search"
            title={isSearching ? 'No matching books found' : 'No books available'}
            description={
              isSearching
                ? `We couldn't find any books matching "${debouncedQuery}". Try a different title or author.`
                : 'Pull down or tap below to browse another shelf.'
            }
            actionLabel={isSearching ? 'Clear Search' : 'Refresh'}
            onAction={isSearching ? handleClearSearch : () => activeQuery.refetch()}
          />
        ) : (
          <FlatList
            ref={listRef}
            key={`home-cols-${numColumns}`}
            numColumns={numColumns}
            columnWrapperStyle={numColumns > 1 ? { gap: theme.spacing.sm } : undefined}
            data={listBooks}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={listHeader}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.md,
              paddingTop: theme.spacing.xs,
              paddingBottom: theme.spacing.xxl,
              gap: theme.spacing.sm,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefreshDiscover}
                tintColor={theme.colors.primary}
                colors={[theme.colors.primary]}
              />
            }
            renderItem={({ item }) => {
              const fav = favouriteItems[item.id];
              return (
                <BookCard
                  book={item}
                  isFavourite={Boolean(fav)}
                  note={fav?.note}
                  fullFlex={numColumns > 1}
                  onPress={() => navigateToBookDetails(item.id)}
                  onToggleFavourite={() => handleToggleFavourite(item)}
                />
              );
            }}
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
    height: 156,
  },
  centeredContainer: {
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
  greetingCol: {
    flex: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  themeBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  searchIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    paddingVertical: 10,
  },
  clearBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchFilterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  clearPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    minHeight: 36,
    borderRadius: 999,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  sectionRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shuffleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  bodyFlex: {
    flex: 1,
  },
});
