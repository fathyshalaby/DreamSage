const capital = (x: string) => (x ? x[0].toUpperCase() + x.slice(1) : x);
/** Puts what was just said after what is already there. A pause ends a sentence, because speech comes without full stops. */
export function join(before: string, said: string): string {
  const a = before.trimEnd(); const b = said.trim(); if (!a) return capital(b); if (!b) return before;
  if (/^[.,!?;:]/.test(b)) return a + b;
  return /[.!?…:]$/.test(a) || /\n$/.test(before) ? `${a}${/\n$/.test(before) ? '\n' : ' '}${capital(b)}` : /[,;-]$/.test(a) ? `${a} ${b}` : `${a}. ${capital(b)}`;
}
