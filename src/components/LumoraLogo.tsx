import Svg, { Path, Rect } from 'react-native-svg';

interface LumoraLogoProps {
  size?: number;
  variant?: 'white' | 'brand';
}

/**
 * Clean geometric LUMORA mark — crisp open book pages inside a calm rounded tile.
 */
export function LumoraLogo({ size = 40, variant = 'brand' }: LumoraLogoProps) {
  const isWhite = variant === 'white';
  const tileFill = isWhite ? 'rgba(255,255,255,0.18)' : '#1D63ED';
  const leftFill = '#FFFFFF';
  const rightFill = isWhite ? 'rgba(255,255,255,0.78)' : '#DBEAFE';

  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Rect width="48" height="48" rx="12" fill={tileFill} />
      <Path
        d="M23 17.5C19.6 15.2 15.4 14.6 12.2 15.3C11.5 15.5 11 16.1 11 16.8V30.8C11 31.6 11.7 32.2 12.5 32C15.8 31.3 19.6 32.1 23 34.5V17.5Z"
        fill={leftFill}
      />
      <Path
        d="M25 17.5C28.4 15.2 32.6 14.6 35.8 15.3C36.5 15.5 37 16.1 37 16.8V30.8C37 31.6 36.3 32.2 35.5 32C32.2 31.3 28.4 32.1 25 34.5V17.5Z"
        fill={rightFill}
      />
    </Svg>
  );
}
