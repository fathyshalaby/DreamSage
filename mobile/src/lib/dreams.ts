import type { DayEvent, DayKind, Dream, Night } from './types';

/**
 * Symbols are prompts for reflection, not a dictionary of meanings. There is no good evidence that a symbol
 * means the same thing to everyone, so each entry carries a question and never an answer.
 */
export interface DreamSymbol { id: string; label: string; words: string[]; ask: string }

export const SYMBOLS: DreamSymbol[] = [
  { id: 'chase', label: 'Being chased', words: ['chased', 'chasing', 'chase', 'followed', 'following me', 'ran away', 'running away', 'escape'], ask: 'Is there something this week you keep putting off facing?' },
  { id: 'falling', label: 'Falling', words: ['falling', 'fell', 'dropped off'], ask: 'Where do you feel you have less control than you would like?' },
  { id: 'flying', label: 'Flying', words: ['flying', 'flew', 'floating', 'hovering'], ask: 'What has felt lighter or freer lately?' },
  { id: 'teeth', label: 'Losing teeth', words: ['teeth', 'tooth'], ask: 'Have you been worried about how you come across, or noticed your jaw clenching?' },
  { id: 'water', label: 'Water', words: ['water', 'ocean', 'sea', 'river', 'lake', 'wave', 'waves', 'swimming', 'flood', 'drowning'], ask: 'If the water were a mood you have been in, which one would it be?' },
  { id: 'house', label: 'A house', words: ['house', 'home', 'apartment', 'room', 'rooms', 'kitchen', 'bedroom'], ask: 'Whose house was it, and what were you doing the last time you were there?' },
  { id: 'school', label: 'School or an exam', words: ['school', 'exam', 'test', 'classroom', 'teacher', 'university'], ask: 'Where do you feel you are being judged right now?' },
  { id: 'late', label: 'Running late', words: ['late', 'missed the', 'missing my', 'train', 'flight', 'airport'], ask: 'What are you afraid of missing?' },
  { id: 'lost', label: 'Being lost', words: ['lost', "couldn't find", 'could not find', 'maze'], ask: 'Which decision has no clear next step yet?' },
  { id: 'ex', label: 'An ex', words: ['my ex', 'ex-boyfriend', 'ex-girlfriend', 'ex boyfriend', 'ex girlfriend', 'ex-husband', 'ex-wife'], ask: 'What did that time in your life have that this one is missing, or the other way round?' },
  { id: 'family', label: 'Family', words: ['mother', 'mum', 'mom', 'father', 'dad', 'sister', 'brother', 'grandmother', 'grandma', 'grandfather', 'grandpa'], ask: 'Is there something you would like to say to them?' },
  { id: 'friend', label: 'A friend', words: ['friend', 'friends', 'best friend'], ask: 'When did you last talk, and how did it leave you feeling?' },
  { id: 'baby', label: 'A baby or pregnancy', words: ['baby', 'pregnant', 'pregnancy', 'newborn'], ask: 'What new thing in your life needs looking after?' },
  { id: 'death', label: 'Death', words: ['died', 'dead', 'death', 'funeral', 'dying'], ask: 'What has recently ended, or what are you scared of losing?' },
  { id: 'work', label: 'Work', words: ['work', 'office', 'boss', 'colleague', 'meeting', 'job'], ask: 'What did you carry home from work yesterday?' },
  { id: 'animal', label: 'An animal', words: ['dog', 'cat', 'snake', 'spider', 'bird', 'horse', 'wolf', 'bear', 'animal', 'fish'], ask: 'Which three words describe that animal, and who do those words remind you of?' },
  { id: 'naked', label: 'Being exposed', words: ['naked', 'undressed', 'no clothes', 'exposed'], ask: 'Where have you felt seen before you were ready?' },
  { id: 'car', label: 'A car', words: ['car', 'driving', 'brakes', 'steering'], ask: 'Who was driving, and is that how it feels when you are awake?' },
  { id: 'door', label: 'A door', words: ['door', 'doors', 'key', 'locked', 'gate'], ask: 'What would be on the other side if you could choose?' },
  { id: 'phone', label: 'A phone that fails', words: ['phone', 'calling', "couldn't call", 'could not call'], ask: 'Who are you not getting through to?' },
];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export function findSymbols(text: string): string[] {
  const t = text.toLowerCase().replace(/’/g, "'");
  return SYMBOLS.filter((s) => s.words.some((w) => new RegExp(`(^|[^\\p{L}])${esc(w)}($|[^\\p{L}])`, 'u').test(t))).map((s) => s.id);
}
export const symbol = (id: string) => SYMBOLS.find((s) => s.id === id);

/** Questions, never meanings. */
export function readDream(d: Dream, all: Dream[]) {
  const recurring = d.symbols
    .map((id) => ({ id, times: all.filter((x) => x.symbols.includes(id)).length }))
    .filter((x) => x.times > 1)
    .sort((a, b) => b.times - a.times);
  const questions = d.symbols.slice(0, 3).map((id) => symbol(id)?.ask).filter((q): q is string => !!q);
  if (!questions.length) questions.push('Which moment stayed with you after you woke up, and when did you last feel that way awake?');
  if (d.feeling === 'scared' || d.feeling === 'anxious' || d.nightmare) questions.push('If you could change how it ended, what would happen instead?');
  return { recurring, questions };
}

/** Which parts of their days people keep finding in their dreams. Counted by the dreamer, not guessed. */
export function whatGetsIn(dreams: Dream[], events: DayEvent[]) {
  const by = new Map(events.map((e) => [e.id, e])); const n = new Map<DayKind, number>();
  for (const d of dreams) for (const k of new Set((d.crumbs ?? []).map((id) => by.get(id)?.kind))) if (k) n.set(k, (n.get(k) ?? 0) + 1);
  return [...n].map(([kind, times]) => ({ kind, times })).sort((a, b) => b.times - a.times);
}

/** Nightmares that keep coming back deserve a person, not an app. */
export function needsSupport(nights: Night[], todayKey: string, addDays: (k: string, n: number) => string): boolean {
  const from = addDays(todayKey, -28);
  return nights.filter((n) => n.key >= from && n.nightmare).length >= 4;
}

const CRISIS = /\b(kill(ing)? myself|suicid\w*|end my life|want(ed)? to die|hurt(ing)? myself|self[- ]harm\w*)\b/i;
/** Checked on the phone only. Shows where to find a person to talk to; nothing is sent anywhere. */
export const mentionsCrisis = (text: string) => CRISIS.test(text);
