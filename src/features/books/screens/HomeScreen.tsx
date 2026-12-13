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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const numColumns = width >= 760 ? 2 : 1;
  const isWide = width > 1040;
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteItems = useAppSelector((state) => state.favourites.items);

  const [selectedCategory, setSelectedCategory] = useState<BookCategory>(
    BOOK_CATEGORIES[0]
  );
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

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
  const firstLetter = user
    ? (user.firstName?.trim()?.[0] || user.username.trim()?.[0] || 'L').toUpperCase()
    : 'L';
  const greeting = getTimeOfDayGreeting();

  const listHeader = (
    <View style={{ gap: 16, marginBottom: 12 }}>
      {featuredBook ? (
        <FeaturedBookBanner
          book={featuredBook}
          isFavourite={Boolean(favouriteItems[featuredBook.id])}
          onPress={() => navigateToBookDetails(featuredBook.id)}
          onToggleFavourite={() => handleToggleFavourite(featuredBook)}
        />
      ) : null}

      <View style={styles.sectionHeaderRow}>
        <Text style={[theme.typography.heading, { color: theme.colors.text }]}>
          {isSearching
            ? `Results for "${debouncedQuery}"`
            : selectedCategory.label}
        </Text>
        <Text style={[theme.typography.caption, { color: theme.colors.textMuted }]}>
          {allBooks.length} {allBooks.length === 1 ? 'book' : 'books'}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.headerArea,
          {
            paddingTop: Math.max(insets.top, 14) + 8,
            borderBottomColor: theme.colors.border,
            backgroundColor: theme.colors.background,
          },
          isWide && styles.centered,
        ]}
      >
        {/* Crisp Editorial Top Row */}
        <View style={[styles.headerRow, { paddingHorizontal: theme.spacing.md }]}>
          <View style={styles.greetingCol}>
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              {greeting}
            </Text>
            <Text
              numberOfLines={1}
              style={[theme.typography.title, { color: theme.colors.text, marginTop: 1 }]}
            >
              {displayName}
            </Text>
          </View>

          <View style={styles.topRightActions}>
            <Pressable
              onPress={handleToggleTheme}
              accessibilityRole="button"
              accessibilityLabel={
                theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
              }
              style={[
                styles.themeBtn,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Feather
                name={theme.isDark ? 'sun' : 'moon'}
                size={17}
                color={theme.colors.textSecondary}
              />
            </Pressable>

            <Pressable
              onPress={() => router.push('/(tabs)/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              style={[
                styles.avatarBtn,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text style={[theme.typography.subheading, { color: '#FFFFFF' }]}>
                {firstLetter}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Clean Minimal Search Bar */}
        <View
          style={{
            paddingHorizontal: theme.spacing.md,
            marginTop: 14,
            marginBottom: 10,
          }}
        >
          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: theme.colors.surface,
                borderColor: searchFocused
                  ? theme.colors.primary
                  : theme.colors.border,
                borderRadius: theme.radii.md,
              },
            ]}
          >
            {isDebouncing || (isSearching && activeQuery.isFetching) ? (
              <ActivityIndicator size="small" color={theme.colors.primary} />
            ) : (
              <Feather name="search" size={17} color={theme.colors.textMuted} />
            )}
            <TextInput
              value={searchInput}
              onChangeText={setSearchInput}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search books or authors"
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
                <Feather name="x" size={17} color={theme.colors.textMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {!isSearching ? (
          <View style={{ paddingBottom: 6 }}>
            <CategoryChips
              categories={BOOK_CATEGORIES}
              selectedId={selectedCategory.id}
              onSelect={setSelectedCategory}
            />
          </View>
        ) : (
          <View style={[styles.searchFilterBar, { paddingHorizontal: theme.spacing.md }]}>
            <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
              Search results
            </Text>
            <Pressable
              onPress={handleClearSearch}
              accessibilityRole="button"
              style={styles.clearTextBtn}
            >
              <Text style={[theme.typography.captionBold, { color: theme.colors.primary }]}>
                Clear
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      <View style={[styles.bodyFlex, isWide && styles.centered]}>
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
                ? `We couldn't find any books matching "${debouncedQuery}".`
                : 'Pull down to refresh.'
            }
            actionLabel={isSearching ? 'Clear search' : 'Refresh'}
            onAction={isSearching ? handleClearSearch : () => activeQuery.refetch()}
          />
        ) : (
          <FlatList
            key={`home-cols-${numColumns}`}
            numColumns={numColumns}
            columnWrapperStyle={numColumns > 1 ? { gap: 12 } : undefined}
            data={listBooks}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={listHeader}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.md,
              paddingTop: 12,
              paddingBottom: 32,
              gap: 10,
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
  },
  centered: {
    maxWidth: 1040,
    width: '100%',
    alignSelf: 'center',
  },
  headerArea: {
    width: '100%',
    borderBottomWidth: 1,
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
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  themeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    minHeight: 48,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    paddingVertical: 10,
  },
  clearBtn: {
    minWidth: 40,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchFilterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
  },
  clearTextBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  bodyFlex: {
    flex: 1,
  },
});
