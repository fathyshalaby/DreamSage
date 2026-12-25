import Anthropic from '@anthropic-ai/sdk';
import { neon } from '@neondatabase/serverless';
import { accept, check, LIMITS, message, SCHEMA, SYSTEM } from './_closer.js';

export const config = { maxDuration: 120 };
const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
// Every read costs money, so it stays shut until it is switched on and has a place to count the day's reads.
const open = () => !!process.env.ANTHROPIC_API_KEY && !!process.env.DATABASE_URL && process.env.AI_OPEN === 'yes';
const perDay = () => { const n = Number(process.env.AI_READS_PER_DAY); return Number.isInteger(n) && n > 0 ? n : 100; };

// A few reads per address in ten minutes. Kept in memory only, and forgotten after that.
const WINDOW = 10 * 60e3, EACH = 6; const lately = new Map();
function tooMany(request) {
  const who = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim(); const now = Date.now();
  for (const [k, v] of lately) if (now - v.at(-1) > WINDOW) lately.delete(k);
  if (!who) return false;
  const seen = (lately.get(who) ?? []).filter((t) => now - t < WINDOW); if (seen.length >= EACH) return true;
  lately.set(who, [...seen, now]); return false;
}

export default {
  async fetch(request) {
    const site = request.headers.get('sec-fetch-site'); if (site && !['same-origin', 'none'].includes(site)) return reply(403, { error: 'origin' });
    if (request.method === 'GET') return reply(200, { open: open() });
    if (request.method !== 'POST') return reply(405, { error: 'method' });
    if (!open()) return reply(503, { error: 'closed' });
    let raw; try { raw = await request.text(); if (raw.length > LIMITS.body) return reply(413, { error: 'long' }); raw = JSON.parse(raw); } catch { return reply(400, { error: 'json' }); }
    const asked = accept(raw); if (!asked) return reply(400, { error: 'dream' });
    if (tooMany(request)) return reply(429, { error: 'slow' });
    try {
      const sql = neon(process.env.DATABASE_URL);
      // Counted before asking, so that many requests at once can't get past the limit.
      const ok = await sql`insert into reads (n) values (1) on conflict (day) do update set n = reads.n + 1 where reads.n < ${perDay()} returning n`;
      if (!ok.length) return reply(429, { error: 'full' });
    } catch (e) { console.error('closer count failed', e?.code ?? e?.name); return reply(500, { error: 'server' }); }
    try {
      const ai = new Anthropic({ timeout: 50_000, maxRetries: 1 });
      const r = await ai.beta.messages.create({
        model: 'claude-opus-5-6', max_tokens: 6000, system: SYSTEM, messages: [{ role: 'user', content: message(asked) }],
        output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
        // Dreams can be violent without anything being wrong. If the first model declines one, another gets to try.
        betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      });
      if (r.stop_reason === 'refusal') return reply(422, { error: 'declined' });
      if (r.stop_reason !== 'end_turn') { console.error('closer stopped', r.stop_reason); return reply(502, { error: 'unfinished' }); }
      const last = r.content.filter((b) => b.type === 'text').at(-1); const read = check(JSON.parse(last?.text ?? 'null'), asked);
      return read ? reply(200, read) : reply(502, { error: 'unfinished' });
    } catch (e) {
      // Never the dream, and never the message, which can quote it.
      console.error('closer failed', e instanceof Anthropic.APIError ? `${e.constructor.name} ${e.status ?? ''}` : e?.name);
      if (e instanceof Anthropic.RateLimitError || e instanceof Anthropic.OverloadedError) return reply(503, { error: 'busy' });
      if (e instanceof Anthropic.APIConnectionError) return reply(504, { error: 'busy' });
      return reply(502, { error: 'unfinished' });
    }
  },
};
