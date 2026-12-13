import Feather from '@expo/vector-icons/Feather';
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

import { ScreenContainer } from '@/components/ScreenContainer';
import { StateView } from '@/components/StateView';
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
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const favouriteItems = useAppSelector((state) => state.favourites.items);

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
  const isInitialLoading = activeQuery.isLoading || (activeQuery.isFetching && books.length === 0);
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
    <ScreenContainer edges={['top']}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: theme.spacing.md,
            paddingTop: theme.spacing.sm,
            paddingBottom: theme.spacing.xs,
          },
        ]}
      >
        <View style={styles.greetingBlock}>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            Welcome back,
          </Text>
          <Text
            numberOfLines={1}
            style={[theme.typography.title, { color: theme.colors.text }]}
          >
            {displayName}
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/(tabs)/profile')}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          style={[
            styles.avatarBtn,
            {
              backgroundColor: theme.colors.primarySoft,
              borderColor: theme.colors.primary,
            },
          ]}
        >
          <Text style={[theme.typography.captionBold, { color: theme.colors.primary }]}>
            {initials}
          </Text>
        </Pressable>
      </View>

      <View
        style={[
          styles.searchContainer,
          {
            paddingHorizontal: theme.spacing.md,
            marginBottom: theme.spacing.xs,
          },
        ]}
      >
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
              minHeight: theme.touchTarget.minSize,
              paddingHorizontal: theme.spacing.sm,
            },
          ]}
        >
          <Feather name="search" size={18} color={theme.colors.textMuted} />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            placeholder="Search Open Library books or authors..."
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
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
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
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetingBlock: {
    flex: 1,
    marginRight: 12,
  },
  avatarBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    width: '100%',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    paddingVertical: 10,
  },
  clearBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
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
