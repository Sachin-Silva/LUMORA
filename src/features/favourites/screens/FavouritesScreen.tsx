import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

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
  const isWide = width > 1040;
  const dispatch = useAppDispatch();
  const { items, order } = useAppSelector((state) => state.favourites);

  const favourites: FavouriteBook[] = order
    .map((id) => items[id])
    .filter((item): item is FavouriteBook => Boolean(item));

  const notesCount = favourites.filter(
    (b) => Boolean(b.note?.text?.trim() || b.note?.photoUri)
  ).length;

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={theme.colors.gradientHero}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroHeader}
      >
        <View style={[styles.orb, styles.orbRight]} />
        <SafeAreaView edges={['top']} style={[styles.heroInner, isWide && styles.centered]}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>MY SHELF</Text>
              <Text style={[theme.typography.title, { color: '#FFFFFF' }]}>
                Reading List
              </Text>
              <Text style={styles.subtext}>
                {favourites.length} {favourites.length === 1 ? 'saved book' : 'saved books'}
                {notesCount > 0 ? ` · ${notesCount} with notes or photos` : ''}
              </Text>
            </View>

            <View
              style={[
                styles.countPill,
                {
                  backgroundColor: theme.colors.glassBg,
                  borderColor: theme.colors.glassBorder,
                },
              ]}
            >
              <Feather name="bookmark" size={18} color="#FFFFFF" />
              <Text style={styles.countText}>{favourites.length}</Text>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <View style={[styles.bodyFlex, isWide && styles.centered]}>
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
              paddingTop: theme.spacing.md,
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
  heroHeader: {
    paddingBottom: 24,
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
    width: 170,
    height: 170,
    top: -60,
    right: -35,
  },
  heroInner: {
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  kicker: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  subtext: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 13,
    marginTop: 4,
  },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  bodyFlex: {
    flex: 1,
  },
});
