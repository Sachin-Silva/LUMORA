import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Button, type FeatherIconName } from '@/components/Button';
import { FadeInView } from '@/components/FadeInView';
import { LumoraHeroArt } from '@/components/LumoraHeroArt';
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
  const { width } = useWindowDimensions();
  const numColumns = width >= 760 ? 2 : 1;
  const isWide = width > 1060;
  const dispatch = useAppDispatch();
  const { items, order } = useAppSelector((state) => state.favourites);

  const [activeFilter, setActiveFilter] = useState<ReadingListFilter>('all');
  const [themeHovered, setThemeHovered] = useState(false);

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
    icon: FeatherIconName;
    count: number;
  }[] = [
    { id: 'all', label: 'All Saved', icon: 'bookmark', count: favourites.length },
    { id: 'notes', label: 'With Notes', icon: 'file-text', count: notesCount },
    { id: 'photos', label: 'With Photos', icon: 'camera', count: photosCount },
  ];

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]}>
      {/* Calm pastel sky-blue top wave wash */}
      <View style={styles.topBackdropWrap} pointerEvents="none">
        <Svg width="100%" height="162" viewBox="0 0 420 162" preserveAspectRatio="none">
          <Path
            d="M0 0 H420 V110 C340 148, 240 98, 152 130 C88 152, 36 138, 0 120 Z"
            fill={theme.isDark ? '#0E1C36' : '#E6F2FF'}
          />
        </Svg>
      </View>

      <SafeAreaView
        edges={['top']}
        style={[styles.topSafe, isWide && styles.centered]}
      >
        {/* Airy Top Header */}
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
              Your saved books, personal notes & reading photos
            </Text>
          </View>

          <Pressable
            onPress={handleToggleTheme}
            onHoverIn={() => setThemeHovered(true)}
            onHoverOut={() => setThemeHovered(false)}
            accessibilityRole="button"
            accessibilityLabel={
              theme.isDark ? 'Switch to light mode' : 'Switch to dark mode'
            }
            style={[
              styles.themeBtn,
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
        </View>

        {/* Compact Summary Metrics Strip (only when user has saved books) */}
        {favourites.length > 0 ? (
          <FadeInView delay={30} style={{ paddingHorizontal: theme.spacing.md, marginTop: 14 }}>
            <View style={styles.filterRow}>
              {filters.map((filter) => {
                const selected = activeFilter === filter.id;
                return (
                  <Pressable
                    key={filter.id}
                    onPress={() => setActiveFilter(filter.id)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.filterPillWrap,
                      selected && theme.shadows.subtle,
                      {
                        borderRadius: theme.radii.pill,
                        opacity: pressed ? 0.88 : 1,
                      },
                    ]}
                  >
                    {selected ? (
                      <LinearGradient
                        colors={theme.colors.gradientButton}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.filterPill}
                      >
                        <Feather name={filter.icon} size={13} color="#FFFFFF" />
                        <Text style={styles.filterTextActive}>
                          {filter.label}
                        </Text>
                        <View style={styles.countBubbleActive}>
                          <Text style={styles.countBubbleTextActive}>
                            {filter.count}
                          </Text>
                        </View>
                      </LinearGradient>
                    ) : (
                      <View
                        style={[
                          styles.filterPill,
                          {
                            backgroundColor: theme.colors.surface,
                            borderColor: theme.colors.border,
                          },
                        ]}
                      >
                        <Feather
                          name={filter.icon}
                          size={13}
                          color={theme.colors.primary}
                        />
                        <Text
                          style={[
                            theme.typography.captionBold,
                            { color: theme.colors.textSecondary, marginLeft: 5 },
                          ]}
                        >
                          {filter.label}
                        </Text>
                        <View
                          style={[
                            styles.countBubble,
                            { backgroundColor: theme.colors.primarySoft },
                          ]}
                        >
                          <Text
                            style={[
                              theme.typography.micro,
                              { color: theme.colors.primary },
                            ]}
                          >
                            {filter.count}
                          </Text>
                        </View>
                      </View>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </FadeInView>
        ) : null}
      </SafeAreaView>

      {/* Main List or Empty State */}
      <View style={[styles.bodyFlex, isWide && styles.centered]}>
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
    height: 162,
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
  themeBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterPillWrap: {
    overflow: 'hidden',
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 5,
  },
  countBubbleActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 999,
    marginLeft: 6,
  },
  countBubbleTextActive: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  countBubble: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 999,
    marginLeft: 6,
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
