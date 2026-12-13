import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StateView } from '@/components/StateView';
import { navigateToBookDetails } from '@/navigation/routes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setPersistedThemeMode } from '@/theme/theme.slice';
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
  const isWide = width > 1040;
  const dispatch = useAppDispatch();
  const { items, order } = useAppSelector((state) => state.favourites);

  const [activeFilter, setActiveFilter] = useState<ReadingListFilter>('all');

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

  const handleToggleTheme = () => {
    void dispatch(setPersistedThemeMode(theme.isDark ? 'light' : 'dark'));
  };

  const handleRemoveBook = (book: FavouriteBook) => {
    const hasPersonalData = Boolean(
      book.note?.text?.trim() || book.note?.photoUri
    );
    if (hasPersonalData) {
      confirmAction(
        'Remove from reading list?',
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
      <View
        style={[
          styles.headerArea,
          {
            paddingTop: Math.max(insets.top, 14) + 8,
            borderBottomColor: theme.colors.border,
          },
          isWide && styles.centered,
        ]}
      >
        <View style={[styles.headerRow, { paddingHorizontal: theme.spacing.md }]}>
          <View style={styles.headerTextCol}>
            <Text style={[theme.typography.title, { color: theme.colors.text }]}>
              Reading list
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
        </View>

        {favourites.length > 0 ? (
          <View
            style={{
              paddingHorizontal: theme.spacing.md,
              marginTop: 14,
              paddingBottom: 12,
            }}
          >
            <View
              style={[
                styles.segmentedTrack,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderRadius: theme.radii.md,
                },
              ]}
            >
              {filters.map((filter) => {
                const selected = activeFilter === filter.id;
                return (
                  <Pressable
                    key={filter.id}
                    onPress={() => setActiveFilter(filter.id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    style={[
                      styles.segmentItem,
                      selected && [
                        theme.shadows.subtle,
                        { backgroundColor: theme.colors.surface },
                      ],
                    ]}
                  >
                    <Text
                      style={[
                        theme.typography.captionBold,
                        {
                          color: selected
                            ? theme.colors.text
                            : theme.colors.textSecondary,
                        },
                      ]}
                    >
                      {filter.label} ({filter.count})
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : (
          <View style={{ height: 12 }} />
        )}
      </View>

      <View style={[styles.bodyFlex, isWide && styles.centered]}>
        {favourites.length === 0 ? (
          <StateView
            variant="empty"
            icon="bookmark"
            title="Your reading list is empty"
            description="Save books from Discover to build your list and attach personal notes or photos."
            actionLabel="Discover books"
            onAction={() => router.push('/(tabs)')}
          />
        ) : filteredBooks.length === 0 ? (
          <StateView
            variant="empty"
            icon={activeFilter === 'photos' ? 'camera' : 'file-text'}
            title={
              activeFilter === 'photos'
                ? 'No books with photos yet'
                : 'No books with notes yet'
            }
            description="Open any saved book to attach a reading note or photo."
            actionLabel="Show all saved"
            onAction={() => setActiveFilter('all')}
          />
        ) : (
          <FlatList
            key={`fav-cols-${numColumns}`}
            numColumns={numColumns}
            columnWrapperStyle={numColumns > 1 ? { gap: 12 } : undefined}
            data={filteredBooks}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{
              paddingHorizontal: theme.spacing.md,
              paddingTop: 14,
              paddingBottom: 32,
              gap: 10,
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
  headerTextCol: {
    flex: 1,
  },
  themeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTrack: {
    flexDirection: 'row',
    padding: 3,
    gap: 3,
  },
  segmentItem: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyFlex: {
    flex: 1,
  },
});
