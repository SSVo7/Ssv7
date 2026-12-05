import React from 'react';
import Svg, { Path } from 'react-native-svg';
import { ICON_PATHS } from './icons';
import { color } from './theme';

type Props = { name: string; size?: number; tint?: string };

// 20 × 20 grid, 2 px round stroke, same drawing as the design system's icon set.
export function Icon({ name, size = 20, tint = color.ink }: Props) {
  const d = ICON_PATHS[name];
  if (!d) return null;
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d={d} stroke={tint} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
