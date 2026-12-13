import { useEffect } from 'react';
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
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

interface CelestialOrbArtProps {
  size?: number;
  isDark?: boolean;
}

/**
 * Floating 3D-style luminous sky-blue sphere with tilted orbital ring and
 * twinkling four-point sparkles, crafted for LUMORA's auth header.
 */
export function CelestialOrbArt({
  size = 112,
  isDark = false,
}: CelestialOrbArtProps) {
  const floatY = useSharedValue(0);

  useEffect(() => {
    floatY.set(
      withRepeat(
        withTiming(-7, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    );
  }, [floatY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const sparkleColor = isDark ? '#7DD3FC' : '#38BDF8';
  const ringStroke = isDark ? '#BAE6FD' : '#60A5FA';

  return (
    <Animated.View style={animatedStyle}>
      <Svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <Defs>
          <RadialGradient
            id="orbBody"
            cx="36%"
            cy="30%"
            r="68%"
            fx="34%"
            fy="28%"
          >
            <Stop offset="0%" stopColor="#BAE6FD" />
            <Stop offset="35%" stopColor="#38BDF8" />
            <Stop offset="78%" stopColor="#2563EB" />
            <Stop offset="100%" stopColor="#1E3A8A" />
          </RadialGradient>

          <RadialGradient id="orbGlow" cx="50%" cy="50%" r="50%">
            <Stop
              offset="0%"
              stopColor="#38BDF8"
              stopOpacity={isDark ? '0.45' : '0.32'}
            />
            <Stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </RadialGradient>

          <LinearGradient id="ringGrad" x1="10" y1="78" x2="110" y2="42" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
            <Stop offset="50%" stopColor={ringStroke} stopOpacity="0.6" />
            <Stop offset="100%" stopColor="#38BDF8" stopOpacity="0.95" />
          </LinearGradient>
        </Defs>

        {/* Soft ambient sky-blue aura */}
        <Circle cx="60" cy="60" r="54" fill="url(#orbGlow)" />

        {/* Back arc of tilted orbital ring */}
        <Ellipse
          cx="60"
          cy="60"
          rx="48"
          ry="16"
          transform="rotate(-22 60 60)"
          stroke="url(#ringGrad)"
          strokeWidth="2.4"
          strokeOpacity="0.45"
        />

        {/* Main 3D-shaded sky-blue sphere */}
        <Circle cx="60" cy="60" r="32" fill="url(#orbBody)" />

        {/* Specular highlight sheen */}
        <Ellipse
          cx="49"
          cy="46"
          rx="11"
          ry="6"
          transform="rotate(-28 49 46)"
          fill="#FFFFFF"
          fillOpacity="0.38"
        />

        {/* Foreground sweeping orbital ring */}
        <Path
          d="M17 75 C 34 86, 86 67, 104 45"
          stroke="url(#ringGrad)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Twinkling four-point sparkles */}
        <Path
          d="M24 24 C24.8 27.6 26.4 29.2 30 30 C26.4 30.8 24.8 32.4 24 36 C23.2 32.4 21.6 30.8 18 30 C21.6 29.2 23.2 27.6 24 24 Z"
          fill={sparkleColor}
        />
        <Path
          d="M97 22 C97.5 24.4 98.6 25.5 101 26 C98.6 26.5 97.5 27.6 97 30 C96.5 27.6 95.4 26.5 93 26 C95.4 25.5 96.5 24.4 97 22 Z"
          fill={sparkleColor}
        />
        <Circle cx="98" cy="84" r="2.6" fill={sparkleColor} fillOpacity="0.85" />
        <Circle cx="26" cy="92" r="2" fill={sparkleColor} fillOpacity="0.7" />
      </Svg>
    </Animated.View>
  );
}
