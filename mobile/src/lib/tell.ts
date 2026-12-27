import type { BuiltinKind, DayKind, OwnKind } from './types';
import { foldText, wordsOf } from './words';

/** Something found in what a person said about their day. */
export interface Found { kind: DayKind; time: string; /** false when nobody said when, so it is a guess they should see */ sure: boolean; note?: string }

/** What people call the things on the table. English and German, without accents. */
const NAMES: Record<Exclude<BuiltinKind, 'mind' | 'did'>, RegExp> = {
  meeting: /\b(meetings?|standup|stand-up|calls? with|zoom|teams call|besprechung|termin)\b/,
  lateevent: /\b(late (?:meeting|call|event)|evening (?:meeting|call|event)|after[- ]hours)\b/,
  coffee: /\b(coffees?|espressos?|cappuccinos?|lattes?|flat whites?|americanos?|macchiatos?|cold brew|energy drinks?|red bull|kaffees?|melange|verlangerten?)\b/,
  sweet: /\b(sweets?|chocolates?|cakes?|cookies?|ice cream|cand(?:y|ies)|dou?gh?nuts?|desserts?|biscuits?|brownies?|gummy bears|sugary|pudding|schokolade|kuchen|torte|kekse?|eis|sussigkeiten|susses|nachspeise|nachtisch)\b/,
  fastfood: /\b(fast ?food|burgers?|fries|pizzas?|kebabs?|mcdonald'?s|burger king|kfc|nuggets|takeaway|take-out|takeout|doner|pommes|wurstel)\b/,
  latemeal: /\b(late (?:dinner|meal|supper)|midnight snack|ate late|dinner late|late-night snack|spat gegessen|spates essen|mitternachtssnack)\b/,
  alcohol: /\b(wines?|beers?|alcohol|cocktails?|whisk(?:e)?y|vodka|gin|prosecco|champagne|aperol|spritz(?:er)?|drinks with|a few drinks|drunk|bier(?:e)?|wein|sekt|schnaps|getrunken mit)\b/,
  dairy: /\b(cheese|milk|yogh?urt|kase|milch|joghurt)\b/,
  workout: /\b(gym|work(?:ed)? ?out|training|trained|went (?:for a run|running)|run in the|jog(?:ged|ging)?|swam|yoga|pilates|football|tennis|climbing|bouldern|cycling|bike ride|cycled|lifted weights|fitness(?:studio)?|trainiert|laufen|gelaufen|joggen|sport|fussball|schwimmen|geschwommen|radfahren|klettern)\b/,
  nap: /\b(nap(?:ped)?|dozed off|siesta|nickerchen|mittagsschlaf)\b/,
  stress: /\b(stress(?:ed|ful|ig)?|gestresst|overwhelm(?:ed|ing)|burn(?:ed|t) out|panick?(?:ed)?|hectic|hektisch|exhausting|uberfordert|anstrengend)\b/,
  screens: /\b((?:phone|scroll(?:ed|ing)|tiktok|instagram|reels|netflix|youtube|handy)(?=.*\b(?:bed|bett)\b)|(?:in|im) bed (?:on|with|scrolling|watching).*|doom ?scroll(?:ed|ing)?|scrolled)\b/,
  calm: /\b(meditat(?:ed|ion|ing)|breathing exercises?|hot bath|took a bath|wind(?:ing)?[- ]down|herbal tea|read a book|meditiert|gebadet|krautertee|gelesen)\b/,
};
const NOT = /\b(no|not|didn't|did not|without|skipped|instead of|never|kein|keine|keinen|nicht|ohne)\b/;
const THOUGHT = /\b(worr(?:y|ied|ying)|anxious|nervous|afraid|scared|can't stop|keep thinking|kept thinking|thinking about|need to|have to|should (?:call|have)|on my mind|upset|angry|miss(?:ing)? (?:my|him|her|them)|sorge|sorgen|nervos|angst|denke|nachgedacht|muss noch|sollte|verargert|traurig)\b/;
/** When a thing usually happens, for when nobody said. Shown as a guess. */
const USUAL: Partial<Record<BuiltinKind, string>> = { coffee: '09:00', workout: '15:00', nap: '15:00', sweet: '19:30', fastfood: '19:30', latemeal: '22:30', alcohol: '19:30', dairy: '19:30', screens: '22:30', calm: '22:30', mind: '19:30' };
const PART: [RegExp, string][] = [
  [/\b(before bed|in bed|late at night|late night|midnight|im bett|vor dem schlafen|spat ?abends?|nachts)\b/, '22:30'],
  [/\b(breakfast|this morning|in the morning|morning|woke up|fruhstuck|in der fruh|morgens|vormittags?|am morgen|fruh)\b/, '09:00'],
  [/\b(lunch(?:time)?|noon|midday|mittags?|mittagessen)\b/, '12:30'], [/\b(afternoon|nachmittags?)\b/, '15:00'],
  [/\b(after work|dinner|evening|tonight|supper|nach der arbeit|abends?|abendessen)\b/, '19:30'],
];
const SAID: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, eins: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12 };
const N = `\\d{1,2}|${Object.keys(SAID).join('|')}`;
const TIMES = [
  new RegExp(`\\b(half past|halb)\\s+(${N})\\b\\s*(am|pm|a\\.m\\.|p\\.m\\.)?`), /\b(\d{1,2})[:.](\d{2})\s*(am|pm|a\.m\.|p\.m\.|uhr)?/,
  new RegExp(`\\b(${N})\\s*(am|pm|a\\.m\\.|p\\.m\\.|uhr|o'clock)`), new RegExp(`\\b(?:at|around|about|by|um|gegen)\\s+(${N})\\b(?!\\s*(?:minutes|hours|people|km|euros?|times|of|minuten|stunden))`),
];
const pad = (n: number) => String(n).padStart(2, '0');
/** The time someone said, or nothing. "Coffee at four" is the afternoon, "a beer at nine" the evening. */
function timeIn(c: string, evening: boolean): string | undefined {
  for (const [i, re] of TIMES.entries()) {
    const m = c.match(re); if (!m) continue;
    const num = (x: string) => SAID[x] ?? Number(x); let h: number; let min = 0; let half: string | undefined;
    if (i === 0) { h = num(m[2]); min = 30; if (m[1] === 'halb') h -= 1; half = m[3]; } else if (i === 1) { h = Number(m[1]); min = Number(m[2]); half = m[3]; } else { h = num(m[1]); half = i === 2 ? m[2] : undefined; }
    if (h > 24 || min > 59) continue;
    if (half?.startsWith('p') && h < 12) h += 12; else if (half?.startsWith('a')) h %= 12;
    else if (!half?.startsWith('a') && !half?.startsWith('p') && h < 13) {
      const am = /\b(morning|breakfast|fruh|morgens|vormittag)\b/.test(c);
      if (h >= 1 && h <= 5 && !am) h += 12; else if (h >= 6 && h <= 11 && !am && evening && !/^0/.test(m[1])) h += 12;
    }
    return `${pad(h % 24)}:${pad(min)}`;
  }
  return undefined;
}
const clean = (c: string) => { const x = c.trim().replace(/^(?:and|but|so|then|also|und|aber|dann)\s+/i, '').replace(/[\s,;]+$/, ''); return x ? x[0].toUpperCase() + x.slice(1, 140) : x; };
/** Words that only say when. They are in the time already. */
const WHEN = /^(uhr|noon|lunch(time)?|dinner|breakfast|bed|midnight|half|abends?|abendessen|morgens|mittags?|mittagessen|fruhstuck|(vor|nach)mittags?|nachts|halb|sechs|sieben|acht|neun|zehn|elf|zwolf|eleven|twelve)$/;
const NOISE = /^(?:(?:um+|uh+|ah+|okay|ok|well|so|yeah|ahm|also|ja)\b[,\s]*)+/i;

/**
 * Turns a few spoken or written sentences into things for the table. Looks for words it knows, so it can miss and mishear:
 * everything it finds is shown before it is saved.
 */
export function readDay(text: string, own: OwnKind[] = []): Found[] {
  const out: Found[] = []; let time: string | undefined;
  const parts = text.split(/[.!?;,\n]+(?!\d)|\s(?:and then|then|after that|afterwards|and|und dann|dann|danach|und)\s/i).map((x) => x.trim().replace(NOISE, '')).filter(Boolean);
  for (const part of parts) {
    const c = foldText(part); const kinds: DayKind[] = (Object.keys(NAMES) as (keyof typeof NAMES)[]).filter((k) => NAMES[k].test(c));
    for (const o of own) if (new RegExp(`(^|[^\\p{L}])${foldText(o.slice(4)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u').test(c)) kinds.push(o);
    // A late dinner of pizza is one dinner, and a burger with cheese is a burger.
    const some = kinds.filter((k) => !(k === 'dairy' && kinds.includes('fastfood')));
    const night = some.some((k) => ['alcohol', 'sweet', 'fastfood', 'latemeal', 'screens', 'calm'].includes(k)) || /\b(dinner|evening|tonight|bed|abend|bett)\b/.test(c) || (!!time && time >= '17:00');
    const said = timeIn(c, night) ?? PART.find(([re]) => re.test(c))?.[1]; if (said) time = said;
    if (some.length && NOT.test(c)) continue;
    const words = wordsOf(part).filter((w) => !WHEN.test(foldText(w.raw))); const extra = words.filter((w) => !some.some((k) => k in NAMES && NAMES[k as keyof typeof NAMES].test(foldText(w.raw)))).length;
    const when = (k: DayKind) => ({ time: said ?? time ?? USUAL[k as BuiltinKind] ?? '15:00', sure: !!said });
    const note = clean(part);
    for (const [i, k] of some.entries()) out.push({ kind: k, ...when(k), note: i === 0 && (extra > 0 || k === 'stress') && words.length > 1 ? note : undefined });
    // What isn't food or sport is still a day, and often what a dream is made of.
    if (!some.length && words.length) {
      const k = THOUGHT.test(c) ? 'mind' : 'did'; const prev = out[out.length - 1];
      // One lonely word belongs to the sentence before it.
      if (words.length === 1 && prev && !said && ['mind', 'did'].includes(prev.kind) && prev.note) prev.note = `${prev.note}, ${part.trim()}`.slice(0, 140); else out.push({ kind: k, ...when(k), note });
    }
  }
  return out;
}
