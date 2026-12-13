import Feather from '@expo/vector-icons/Feather';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { AnimatedHeartButton } from '@/features/favourites/components/AnimatedHeartButton';
import type { BookSummary } from '@/features/favourites/favourites.types';
import { useAppTheme } from '@/theme/useAppTheme';
import { BookCover } from './BookCover';

interface FeaturedBookBannerProps {
  book: BookSummary;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
}

/**
 * Spotlight hero card (Hick's Law + Aesthetic-Usability):
 * surfaces one clear top pick in the active genre so users have an
 * effortless entry point before scanning the full list.
 */
export function FeaturedBookBanner({
  book,
  isFavourite,
  onPress,
  onToggleFavourite,
}: FeaturedBookBannerProps) {
  const theme = useAppTheme();
  const [hovered, setHovered] = useState(false);
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[animatedStyle, theme.shadows.glow]}>
      <Pressable
        onPress={onPress}
        onHoverIn={() => {
          setHovered(true);
          scale.set(withSpring(1.01, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(-3, { damping: 14, stiffness: 320 }));
        }}
        onHoverOut={() => {
          setHovered(false);
          scale.set(withSpring(1, { damping: 14, stiffness: 320 }));
          translateY.set(withSpring(0, { damping: 14, stiffness: 320 }));
        }}
        onPressIn={() => {
          scale.set(withSpring(0.985, { damping: 14, stiffness: 380 }));
        }}
        onPressOut={() => {
          scale.set(withSpring(hovered ? 1.01 : 1, { damping: 14, stiffness: 340 }));
        }}
        accessibilityRole="button"
        accessibilityLabel={`Featured book: ${book.title} by ${book.author}`}
        style={styles.pressWrap}
      >
        <LinearGradient
          colors={theme.colors.gradientHero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, { borderRadius: theme.radii.xl }]}
        >
          {/* Subtle ambient glow circles */}
          <View style={styles.orbTop} pointerEvents="none" />
          <View style={styles.orbBottom} pointerEvents="none" />

          <View style={styles.coverWrap}>
            <BookCover
              uri={book.coverUrl}
              title={book.title}
              width={96}
              height={142}
            />
          </View>

          <View style={styles.infoCol}>
            <View style={styles.topMetaRow}>
              <View
                style={[
                  styles.spotlightPill,
                  {
                    backgroundColor: theme.colors.glassBg,
                    borderColor: theme.colors.glassBorder,
                  },
                ]}
              >
                <Feather name="award" size={12} color="#FFFFFF" />
                <Text style={styles.spotlightText}>TOP PICK</Text>
              </View>

              <AnimatedHeartButton
                isFavourite={isFavourite}
                onPress={onToggleFavourite}
                size={18}
                accessibilityLabel={
                  isFavourite
                    ? `Remove ${book.title} from favourites`
                    : `Save ${book.title} to favourites`
                }
              />
            </View>

            <Text numberOfLines={2} style={styles.title}>
              {book.title}
            </Text>
            <Text numberOfLines={1} style={styles.author}>
              {book.author}
            </Text>

            <View style={styles.bottomRow}>
              {book.firstPublishYear ? (
                <View style={styles.yearBadge}>
                  <Feather name="calendar" size={11} color="rgba(255,255,255,0.9)" />
                  <Text style={styles.yearText}>{book.firstPublishYear}</Text>
                </View>
              ) : null}

              <View style={styles.ctaPill}>
                <Text style={styles.ctaText}>Read Details</Text>
                <Feather name="arrow-right" size={13} color="#2563EB" />
              </View>
            </View>
          </View>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressWrap: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 28,
  },
  card: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  orbTop: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    top: -60,
    right: -40,
  },
  orbBottom: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    bottom: -40,
    left: 60,
  },
  coverWrap: {
    borderRadius: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 6,
  },
  infoCol: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
    gap: 6,
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  spotlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  spotlightText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  author: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 13,
    fontWeight: '500',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    gap: 8,
  },
  yearBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  yearText: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontWeight: '600',
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  ctaText: {
    color: '#2563EB',
    fontSize: 12,
    fontWeight: '700',
  },
});
