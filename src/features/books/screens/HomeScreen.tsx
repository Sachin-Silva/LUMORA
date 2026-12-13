import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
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

import { StateView } from '@/components/StateView';
import { LumoraLogo } from '@/components/LumoraLogo';
import { toggleFavourite } from '@/features/favourites/favourites.slice';
import type { BookSummary } from '@/features/favourites/favourites.types';
import { navigateToBookDetails } from '@/navigation/routes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { useGetBooksBySubjectQuery, useSearchBooksQuery } from '../books.api';
import { BOOK_CATEGORIES, type BookCategory } from '../books.types';
import { BookCard } from '../components/BookCard';
import { BookSkeletonList } from '../components/BookSkeleton';
import { CategoryChips } from '../components/CategoryChips';

export function HomeScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const numColumns = width >= 720 ? 2 : 1;
  const isWide = width > 1040;
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteItems = useAppSelector((state) => state.favourites.items);
  const favouriteCount = useAppSelector((state) => state.favourites.order.length);

  const [selectedCategory, setSelectedCategory] = useState<BookCategory>(
    BOOK_CATEGORIES[0]
  );
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      setDebouncedQuery(trimmed);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const isSearching = debouncedQuery.length >= 2;

  const subjectQuery = useGetBooksBySubjectQuery(
    { subjectKey: selectedCategory.subjectKey, label: selectedCategory.label },
    { skip: isSearching }
  );

  const searchQuery = useSearchBooksQuery(debouncedQuery, {
    skip: !isSearching,
  });

  const activeQuery = isSearching ? searchQuery : subjectQuery;
  const books: BookSummary[] = activeQuery.data ?? [];
  const isInitialLoading =
    activeQuery.isLoading || (activeQuery.isFetching && books.length === 0);
  const isRefreshing = activeQuery.isFetching && books.length > 0;
  const hasError = activeQuery.isError;

  const handleToggleFavourite = (book: BookSummary) => {
    dispatch(toggleFavourite(book));
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setDebouncedQuery('');
  };

  const displayName = user
    ? `${user.firstName} ${user.lastName}`.trim() || user.username
    : 'Reader';
  const initials = user
    ? `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase() ||
      user.username.slice(0, 2).toUpperCase()
    : 'LR';

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={theme.colors.gradientHero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroHeader}
      >
        <View style={[styles.orb, styles.orbRight]} />
        <View style={[styles.orb, styles.orbLeft]} />

        <SafeAreaView
          edges={['top']}
          style={[styles.heroContent, isWide && styles.centeredContainer]}
        >
          <View style={styles.headerTopRow}>
            <View style={styles.greetingBlock}>
              <View style={styles.brandRow}>
                <LumoraLogo size={20} variant="white" />
                <Text style={styles.brandTag}>LUMORA LIBRARY</Text>
              </View>
              <Text numberOfLines={1} style={[theme.typography.title, styles.heroTitle]}>
                Hello, {displayName}
              </Text>
            </View>

            <Pressable
              onPress={() => router.push('/(tabs)/profile')}
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              style={[
                styles.avatarBtn,
                {
                  backgroundColor: theme.colors.glassBg,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
            >
              <Text style={[theme.typography.captionBold, { color: '#FFFFFF' }]}>
                {initials}
              </Text>
            </Pressable>
          </View>

          <View style={styles.quickStatsRow}>
            <Pressable
              onPress={() => router.push('/(tabs)/favourites')}
              style={[
                styles.glassStatChip,
                {
                  backgroundColor: theme.colors.glassBg,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
            >
              <Feather name="bookmark" size={13} color="#FFFFFF" />
              <Text style={styles.glassStatText}>
                {favouriteCount} {favouriteCount === 1 ? 'book' : 'books'} saved
              </Text>
            </Pressable>
            <View
              style={[
                styles.glassStatChip,
                {
                  backgroundColor: theme.colors.glassBg,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
            >
              <Feather name="globe" size={13} color="#FFFFFF" />
              <Text style={styles.glassStatText}>Open Library Live</Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      {/* Overlapping floating Search Bar */}
      <View
        style={[
          styles.searchFloatingWrap,
          isWide && styles.centeredContainer,
          { paddingHorizontal: theme.spacing.md },
        ]}
      >
        <View
          style={[
            styles.searchBox,
            theme.shadows.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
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
            <Feather name="search" size={17} color={theme.colors.primary} />
          </View>
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder="Search books, titles, or authors..."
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

      <View style={[styles.bodyFlex, isWide && styles.centeredContainer]}>
        {!isSearching ? (
          <View style={{ marginBottom: theme.spacing.xs }}>
            <CategoryChips
              categories={BOOK_CATEGORIES}
              selectedId={selectedCategory.id}
              onSelect={setSelectedCategory}
            />
          </View>
        ) : (
          <View
            style={[
              styles.searchStatusRow,
              {
                paddingHorizontal: theme.spacing.md,
                marginBottom: theme.spacing.xs,
              },
            ]}
          >
            <Text style={[theme.typography.captionBold, { color: theme.colors.textSecondary }]}>
              Results for &ldquo;{debouncedQuery}&rdquo;
            </Text>
            <Pressable
              onPress={handleClearSearch}
              style={styles.resetLink}
              accessibilityRole="button"
            >
              <Text style={[theme.typography.captionBold, { color: theme.colors.primary }]}>
                Reset
              </Text>
            </Pressable>
          </View>
        )}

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
        ) : books.length === 0 ? (
          <StateView
            variant="empty"
            icon="search"
            title={isSearching ? 'No matching books found' : 'No books available'}
            description={
              isSearching
                ? `We couldn't find any books matching "${debouncedQuery}". Try another title or author.`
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
            data={books}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.md,
              paddingTop: theme.spacing.xxs,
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
  },
  centeredContainer: {
    maxWidth: 1040,
    width: '100%',
    alignSelf: 'center',
  },
  heroHeader: {
    paddingBottom: 42,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: 'hidden',
    position: 'relative',
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  orbRight: {
    width: 190,
    height: 190,
    top: -60,
    right: -40,
  },
  orbLeft: {
    width: 120,
    height: 120,
    bottom: -45,
    left: -30,
  },
  heroContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetingBlock: {
    flex: 1,
    marginRight: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  brandTag: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  heroTitle: {
    color: '#FFFFFF',
  },
  avatarBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  glassStatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  glassStatText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  searchFloatingWrap: {
    marginTop: -27,
    marginBottom: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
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
  bodyFlex: {
    flex: 1,
  },
  searchStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resetLink: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
});
