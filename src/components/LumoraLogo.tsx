import { useId } from 'react';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

interface LumoraLogoProps {
  size?: number;
  variant?: 'white' | 'brand';
}

/**
 * Custom geometric LUMORA emblem: symmetrical open book wings crowned by
 * a luminous four-point star representing discovery and reading notes.
 */
export function LumoraLogo({ size = 60, variant = 'white' }: LumoraLogoProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradId = `lumoraGrad-${uid}`;
  const isWhite = variant === 'white';
  const mainFill = isWhite ? '#FFFFFF' : `url(#${gradId})`;
  const accentFill = isWhite ? 'rgba(255, 255, 255, 0.72)' : '#38BDF8';
  const softFill = isWhite ? 'rgba(255, 255, 255, 0.32)' : 'rgba(37, 99, 235, 0.16)';

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        <LinearGradient id={gradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#38BDF8" />
          <Stop offset="1" stopColor="#2563EB" />
        </LinearGradient>
      </Defs>

      {/* Subtle halo behind star */}
      <Circle cx="32" cy="17" r="10" fill={softFill} />

      {/* Four-point luminous star ("Lumina") */}
      <Path
        d="M32 7C33.1 12.6 35.4 14.9 41 16C35.4 17.1 33.1 19.4 32 25C30.9 19.4 28.6 17.1 23 16C28.6 14.9 30.9 12.6 32 7Z"
        fill={mainFill}
      />

      {/* Back left & right page folds for depth */}
      <Path
        d="M30.5 34.5C25.2 28.4 17.2 26.2 10.5 27.6C9.6 27.8 9 28.6 9 29.5V45.4C9 46.5 10 47.4 11.1 47.2C17.4 46.1 24.4 48 29.8 53.2C30.3 53.6 30.5 53.3 30.5 52.8V34.5Z"
        fill={accentFill}
      />
      <Path
        d="M33.5 34.5C38.8 28.4 46.8 26.2 53.5 27.6C54.4 27.8 55 28.6 55 29.5V45.4C55 46.5 54 47.4 52.9 47.2C46.6 46.1 39.6 48 34.2 53.2C33.7 53.6 33.5 53.3 33.5 52.8V34.5Z"
        fill={accentFill}
      />

      {/* Crisp foreground open book wings */}
      <Path
        d="M30.8 36.2C25.8 31.4 18.8 29.9 12.4 31.2C11.6 31.4 11 32.1 11 32.9V47.6C11 48.6 11.9 49.4 12.9 49.2C18.9 48.1 25.3 49.9 30.2 54.8C30.6 55.2 30.8 54.9 30.8 54.4V36.2Z"
        fill={mainFill}
      />
      <Path
        d="M33.2 36.2C38.2 31.4 45.2 29.9 51.6 31.2C52.4 31.4 53 32.1 53 32.9V47.6C53 48.6 52.1 49.4 51.1 49.2C45.1 48.1 38.7 49.9 33.8 54.8C33.4 55.2 33.2 54.9 33.2 54.4V36.2Z"
        fill={mainFill}
      />
    </Svg>
  );
}
