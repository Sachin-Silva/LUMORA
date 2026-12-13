import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { ScreenContainer } from '@/components/ScreenContainer';
import { StateView } from '@/components/StateView';
import { BookCard } from '@/features/books/components/BookCard';
import { navigateToBookDetails } from '@/navigation/routes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';
import { removeFavourite } from '../favourites.slice';
import type { FavouriteBook } from '../favourites.types';

export function FavouritesScreen() {
  const theme = useAppTheme();
  const { width } = useWindowDimensions();
  const numColumns = width >= 720 ? 2 : 1;
  const dispatch = useAppDispatch();
  const { items, order } = useAppSelector((state) => state.favourites);

  const favourites: FavouriteBook[] = order
    .map((id) => items[id])
    .filter((item): item is FavouriteBook => Boolean(item));

  const notesCount = favourites.filter(
    (b) => Boolean(b.note?.text?.trim() || b.note?.photoUri)
  ).length;

  return (
    <ScreenContainer edges={['top']}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: theme.spacing.md,
            paddingTop: theme.spacing.sm,
            paddingBottom: theme.spacing.sm,
          },
        ]}
      >
        <View>
          <Text style={[theme.typography.title, { color: theme.colors.text }]}>
            Reading List
          </Text>
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            {favourites.length} {favourites.length === 1 ? 'saved book' : 'saved books'}
            {notesCount > 0 ? ` · ${notesCount} with personal notes` : ''}
          </Text>
        </View>

        <View
          style={[
            styles.badge,
            {
              backgroundColor: theme.colors.primarySoft,
              borderRadius: theme.radii.pill,
            },
          ]}
        >
          <Feather name="bookmark" size={16} color={theme.colors.primary} />
          <Text
            style={[
              theme.typography.captionBold,
              { color: theme.colors.primary, marginLeft: 6 },
            ]}
          >
            {favourites.length}
          </Text>
        </View>
      </View>

      {favourites.length === 0 ? (
        <StateView
          variant="empty"
          icon="bookmark"
          title="Your reading list is empty"
          description="Tap the heart icon on any book to save it here. Saved favourites let you attach personal reading notes and photos."
          actionLabel="Discover Books"
          onAction={() => router.push('/(tabs)')}
        />
      ) : (
        <FlatList
          key={`fav-cols-${numColumns}`}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? { gap: theme.spacing.sm } : undefined}
          data={favourites}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{
            paddingHorizontal: theme.spacing.md,
            paddingBottom: theme.spacing.xxl,
            gap: theme.spacing.sm,
          }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <BookCard
              book={item}
              isFavourite
              note={item.note}
              fullFlex={numColumns > 1}
              onPress={() => navigateToBookDetails(item.id)}
              onToggleFavourite={() => dispatch(removeFavourite(item.id))}
            />
          )}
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
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
});
