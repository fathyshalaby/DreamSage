import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { DayKind } from '../lib/types';
import { isOwn, labelOf } from '../lib/kinds';

const stroke = { fill: 'none', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

function Mark({ kind, color }: { kind: DayKind; color: string }) {
  const s = { ...stroke, stroke: color };
  switch (kind) {
    case 'coffee': return <><Path {...s} d="M7 9h8v6a4 4 0 0 1-8 0V9Z" /><Path {...s} d="M15 10h2.2a2 2 0 0 1 0 4H15" /><Path {...s} d="M9 6.5c.4-.8.4-1.4 0-2M12 6.5c.4-.8.4-1.4 0-2" /></>;
    case 'sweet': return <><Circle {...s} cx="12" cy="13" r="5" /><Path {...s} d="M12 8V5M9 6.5 12 5l3 1.5" /></>;
    case 'fastfood': return <><Path {...s} d="M5 14h14l-1.4 4H6.4L5 14Z" /><Path {...s} d="M6 14c1.5-4 10.5-4 12 0" /></>;
    case 'latemeal': return <><Circle {...s} cx="12" cy="12" r="6.5" /><Path {...s} d="M12 8.5V12l2.4 1.6" /></>;
    case 'alcohol': return <><Path {...s} d="M9 5h6l-1 7a3 3 0 0 1-4 0L9 5Z" /><Path {...s} d="M12 15v4M9.5 19h5" /></>;
    case 'workout': return <><Path {...s} d="M5 12h14M7 9v6M17 9v6M4 10.5v3M20 10.5v3" /></>;
    case 'stress': return <><Path {...s} d="M12 5.5 19 18H5L12 5.5Z" /><Path {...s} d="M12 10v3.5M12 16h.01" /></>;
    case 'screens': return <><Rect {...s} x="8" y="4.5" width="8" height="15" rx="2" /><Path {...s} d="M11 17.5h2" /></>;
    case 'dairy': return <><Path {...s} d="M8 8h8v9H8z" /><Path {...s} d="M8 8c0-2 8-2 8 0" /></>;
    case 'nap': return <><Path {...s} d="M6 14c2-4 10-4 12 0" /><Path {...s} d="M8 10.5c.8-2 3-2.4 4.2-.6" /></>;
    case 'calm': return <><Path {...s} d="M12 19c4-3 6-6 6-9a6 6 0 1 0-12 0c0 3 2 6 6 9Z" /></>;
    case 'mind': return <><Path {...s} d="M8 16c-2-1-3-3-3-5a7 7 0 0 1 14 0c0 2-1 4-3 5" /><Path {...s} d="M10 19h4" /></>;
    case 'did': return <><Path {...s} d="M6 12.5 10 16.5 18 8" /></>;
    case 'meeting': return <><Rect {...s} x="5" y="7" width="14" height="11" rx="2" /><Path {...s} d="M8 5.5V8M16 5.5V8M5 11h14" /></>;
    case 'lateevent': return <><Rect {...s} x="5" y="7" width="14" height="11" rx="2" /><Path {...s} d="M12 12.5v2.5l1.8 1" /></>;
    default: return <Circle {...s} cx="12" cy="12" r="6" />;
  }
}

export function KindIcon({ kind, size = 28, color }: { kind: DayKind; size?: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {isOwn(kind) ? <Circle cx="12" cy="12" r="7" fill="none" stroke={color} strokeWidth={1.7} /> : <Mark kind={kind} color={color} />}
    </Svg>
  );
}

export const ownGlyph = (kind: DayKind) => labelOf(kind)[0]?.toUpperCase() ?? '·';
