import type { DayKind } from './types';

/** What goes on a card people share. Never the text of a dream. */
export interface Card { place: 'table' | 'bed'; lead: string; line: string; sub: string; things: DayKind[] }
