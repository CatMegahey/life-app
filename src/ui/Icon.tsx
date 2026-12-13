import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

type Name = 'today' | 'train' | 'discover' | 'progress' | 'check' | 'back' | 'down' | 'close' | 'chevron' | 'plus' | 'minus';

export function Icon({ name, size = 22, color = '#18201C', stroke = 2 }: { name: Name; size?: number; color?: string; stroke?: number }) {
  const p = { fill: 'none', stroke: color, strokeWidth: stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'today' && <Path {...p} d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />}
      {name === 'train' && <Path {...p} d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" />}
      {name === 'discover' && (<><Circle {...p} cx={12} cy={12} r={9} /><Path {...p} d="M15.5 8.5l-2 5-5 2 2-5z" /></>)}
      {name === 'progress' && (<><Path {...p} d="M4 4v16h16" /><Path {...p} d="M7 15l4-4 3 3 5-6" /></>)}
      {name === 'check' && <Path {...p} d="M5 12.5l4.5 4.5L19 7.5" />}
      {name === 'back' && <Path {...p} d="M15 6l-6 6 6 6" />}
      {name === 'down' && <Path {...p} d="M6 9l6 6 6-6" />}
      {name === 'chevron' && <Path {...p} d="M9 6l6 6-6 6" />}
      {name === 'close' && <Path {...p} d="M6 6l12 12M18 6L6 18" />}
      {name === 'plus' && <Path {...p} d="M12 5v14M5 12h14" />}
      {name === 'minus' && <Path {...p} d="M5 12h14" />}
    </Svg>
  );
}
