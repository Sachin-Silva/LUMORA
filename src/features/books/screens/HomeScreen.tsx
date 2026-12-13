import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { FadeInView } from '@/components/FadeInView';
import { LumoraLogo } from '@/components/LumoraLogo';
import { StateView } from '@/components/StateView';
import { toggleFavourite } from '@/features/favourites/favourites.slice';
import type { BookSummary } from '@/features/favourites/favourites.types';
import { navigateToBookDetails } from '@/navigation/routes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
import { useAppTheme } from '@/theme/useAppTheme';
import { useGetBooksBySubjectQuery, useSearchBooksQuery } from '../books.api';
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
  const { width } = useWindowDimensions();
  const numColumns = width >= 760 ? 2 : 1;
  const isWide = width > 1060;
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteItems = useAppSelector((state) => state.favourites.items);
  const favouriteCount = useAppSelector((state) => state.favourites.order.length);

  const [selectedCategory, setSelectedCategory] = useState<BookCategory>(
    BOOK_CATEGORIES[0]
  );
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [themeHovered, setThemeHovered] = useState(false);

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
    { subjectKey: selectedCategory.subjectKey, label: selectedCategory.label },
    { skip: isSearching }
  );

  const searchQuery = useSearchBooksQuery(debouncedQuery, {
    skip: !isSearching,
  });

  const activeQuery = isSearching ? searchQuery : subjectQuery;
  const allBooks: BookSummary[] = useMemo(
    () => activeQuery.data ?? [],
    [activeQuery.data]
  );

  // Hick's Law Spotlight: surface #1 pick in browse mode, list the rest cleanly below
  const featuredBook = !isSearching && allBooks.length > 0 ? allBooks[0] : null;
  const listBooks = useMemo(
    () => (featuredBook ? allBooks.slice(1) : allBooks),
    [allBooks, featuredBook]
  );

  const isInitialLoading =
    activeQuery.isLoading || (activeQuery.isFetching && allBooks.length === 0);
  const isRefreshing = activeQuery.isFetching && allBooks.length > 0;
  const hasError = activeQuery.isError;

  const handleToggleFavourite = (book: BookSummary) => {
    dispatch(toggleFavourite(book));
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedQuery('');
  };

  const handleToggleTheme = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
  };

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Reader';
  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() ||
      user.username.slice(0, 2).toUpperCase()
    : 'LR';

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
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {/* Sculpted Sky-Blue Top Wave Backdrop matching Login/Sign Up */}
      <View style={styles.topBackdropWrap} pointerEvents="none">
        <Svg width="100%" height="210" viewBox="0 0 420 210" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V138 C340 184, 240 124, 152 162 C88 188, 36 172, 0 150 Z"
            fill={theme.isDark ? '#102242' : '#DCEEFF'}
          />
          <Path
            d="M170 0 H420 V98 C355 132, 280 98, 214 118 C184 126, 170 94, 170 0 Z"
            fill={theme.isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(56, 189, 248, 0.22)'}
          />
        </Svg>
      </View>

      <SafeAreaView
        edges={['top']}
        style={[styles.topSafe, isWide && styles.centeredContainer]}
      >
        {/* Clean Editorial Top Row: Brand + Time-Aware Greeting + Theme & Profile Controls */}
        <View style={[styles.headerRow, { paddingHorizontal: theme.spacing.md }]}>
          <View style={styles.greetingCol}>
            <View style={styles.brandRow}>
              <LumoraLogo size={20} variant={theme.isDark ? 'white' : 'brand'} />
              <Text
                style={[
                  theme.typography.micro,
                  {
                    color: theme.colors.primary,
                    letterSpacing: 1.2,
                    marginLeft: 6,
                  },
                ]}
              >
                {greeting.toUpperCase()}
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

          <View style={styles.headerActions}>
            {/* Fitts's Law: 48dp touch targets for Saved shortcut, Theme toggle, and Profile */}
            <Pressable
              onPress={() => router.push('/(tabs)/favourites')}
              accessibilityRole="button"
              accessibilityLabel={`Open Reading List, ${favouriteCount} saved books`}
              style={[
                styles.savedPillBtn,
                theme.shadows.subtle,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Feather name="bookmark" size={16} color={theme.colors.primary} />
              <Text
                style={[
                  theme.typography.captionBold,
                  { color: theme.colors.text, marginLeft: 5 },
                ]}
              >
                {favouriteCount}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleToggleTheme}
              onHoverIn={() => setThemeHovered(true)}
              onHoverOut={() => setThemeHovered(false)}
              accessibilityRole="button"
              accessibilityLabel={
                theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
              }
              style={[
                styles.circleActionBtn,
                theme.shadows.subtle,
                {
                  backgroundColor: themeHovered
                    ? theme.colors.primarySoft
                    : theme.colors.surface,
                  borderColor: themeHovered
                    ? theme.colors.primary
                    : theme.colors.border,
                },
              ]}
            >
              <Feather
                name={theme.isDark ? 'sun' : 'moon'}
                size={18}
                color={theme.colors.primary}
              />
            </Pressable>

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
              <Text style={[theme.typography.captionBold, { color: '#FFFFFF' }]}>
                {initials}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Elevated Search Bar (Fitts's Law: generous 54dp height + clear focus glow) */}
        <View
          style={{
            paddingHorizontal: theme.spacing.md,
            marginTop: theme.spacing.sm,
            marginBottom: theme.spacing.xs,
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
          <View
            style={[
              styles.searchFilterBar,
              { paddingHorizontal: theme.spacing.md },
            ]}
          >
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              Showing Open Library search matches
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
        )}
      </SafeAreaView>

      {/* Main Content Feed */}
      <View style={[styles.bodyFlex, isWide && styles.centeredContainer]}>
        {isInitialLoading ? (
          <BookSkeletonList />
        ) : hasError ? (
          <StateView
            variant="error"
            title="Could not load books"
            description="Open Library didn't respond. Check your internet connection and try again."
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
                onRefresh={() => {
                  void activeQuery.refetch();
                }}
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
      </View>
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
    height: 210,
  },
  centeredContainer: {
    maxWidth: 1060,
    width: '100%',
    alignSelf: 'center',
  },
  topSafe: {
    width: '100%',
    paddingTop: 8,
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  savedPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
    paddingHorizontal: 12,
    borderRadius: 15,
    borderWidth: 1,
  },
  circleActionBtn: {
    width: 46,
    height: 46,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 46,
    height: 46,
    borderRadius: 15,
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
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  bodyFlex: {
    flex: 1,
  },
});
