import { useEffect, useId } from 'react';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

interface LumoraHeroArtProps {
  size?: number;
  isDark?: boolean;
}

/**
 * Dimensional sky-blue LUMORA book emblem with soft radiant aura,
 * bookmark ribbon, and floating sparkle accents.
 */
export function LumoraHeroArt({
  size = 104,
  isDark = false,
}: LumoraHeroArtProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const auraId = `bookAura-${uid}`;
  const tileId = `badgeTile-${uid}`;
  const pageRightId = `pageRight-${uid}`;
  const ribbonId = `ribbonGrad-${uid}`;

  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.set(
      withRepeat(
        withTiming(-6, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [floatY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const sparkleFill = isDark ? '#7DD3FC' : '#38BDF8';

  return (
    <Animated.View style={animatedStyle}>
      <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <Defs>
          <RadialGradient id={auraId} cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor="#38BDF8"
              stopOpacity={isDark ? '0.42' : '0.32'}
            />
            <Stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </RadialGradient>

          <LinearGradient id={tileId} x1="18" y1="16" x2="102" y2="104" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#38BDF8" />
            <Stop offset="55%" stopColor="#2563EB" />
            <Stop offset="100%" stopColor="#1D4ED8" />
          </LinearGradient>

          <LinearGradient id={pageRightId} x1="60" y1="42" x2="90" y2="86" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#FFFFFF" />
            <Stop offset="100%" stopColor="#DBEAFE" />
          </LinearGradient>

          <LinearGradient id={ribbonId} x1="72" y1="36" x2="80" y2="62" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#BAE6FD" />
            <Stop offset="100%" stopColor="#38BDF8" />
          </LinearGradient>
        </Defs>

        {/* Soft sky-blue ambient halo */}
        <Circle cx="60" cy="60" r="54" fill={`url(#${auraId})`} />

        {/* Dimensional rounded emblem tile */}
        <Rect
          x="22"
          y="22"
          width="76"
          height="76"
          rx="26"
          fill={`url(#${tileId})`}
        />

        {/* Subtle inner glass highlight top-left */}
        <Path
          d="M24 44 C24 31 31 24 44 24 H76 C84 24 91 28 94 34 C76 42 48 44 24 44 Z"
          fill="#FFFFFF"
          fillOpacity="0.16"
        />

        {/* Open Book — Left Page */}
        <Path
          d="M58.5 52 C51.5 46.5 42.5 45.2 35.8 46.8 C34.8 47 34 47.9 34 49 V72.2 C34 73.5 35.2 74.5 36.5 74.2 C43.2 72.8 51.5 74.6 58.2 80.2 C58.4 80.4 58.5 80.2 58.5 79.9 V52 Z"
          fill="#FFFFFF"
        />

        {/* Open Book — Right Page */}
        <Path
          d="M61.5 52 C68.5 46.5 77.5 45.2 84.2 46.8 C85.2 47 86 47.9 86 49 V72.2 C86 73.5 84.8 74.5 83.5 74.2 C76.8 72.8 68.5 74.6 61.8 80.2 C61.6 80.4 61.5 80.2 61.5 79.9 V52 Z"
          fill={`url(#${pageRightId})`}
        />

        {/* Subtle bookmark ribbon tucked into right page */}
        <Path
          d="M72 45.6 V58.5 L75.5 55.6 L79 58.5 V46.4 C76.7 45.9 74.3 45.6 72 45.6 Z"
          fill={`url(#${ribbonId})`}
        />

        {/* Luminous north-star above the open pages */}
        <Path
          d="M60 31 C60.9 35.2 62.6 36.9 66.8 37.8 C62.6 38.7 60.9 40.4 60 44.6 C59.1 40.4 57.4 38.7 53.2 37.8 C57.4 36.9 59.1 35.2 60 31 Z"
          fill="#FFFFFF"
        />

        {/* Subtle external floating sparkles */}
        <Path
          d="M102 28 C102.5 30.4 103.6 31.5 106 32 C103.6 32.5 102.5 33.6 102 36 C101.5 33.6 100.4 32.5 98 32 C100.4 31.5 101.5 30.4 102 28 Z"
          fill={sparkleFill}
        />
        <Circle cx="16" cy="84" r="2.8" fill={sparkleFill} fillOpacity="0.8" />
        <Circle cx="104" cy="88" r="2.2" fill={sparkleFill} fillOpacity="0.65" />
      </Svg>
    </Animated.View>
  );
}
