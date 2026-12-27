import { neon } from '@neondatabase/serverless';

const PAGES = ['sharp', 'dreams'], ANSWERS = ['sleep', 'dreams', 'both'];
const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const tag = (v) => (typeof v === 'string' ? v.slice(0, 80) : '');

export default {
  async fetch(request) {
    // Signups stay shut until there is both a database and a privacy notice that says who runs this.
    const open = !!process.env.DATABASE_URL && process.env.SIGNUPS_OPEN === 'yes';
    if (request.method !== 'POST') return reply(405, { error: 'method' });
    if (request.headers.get('sec-fetch-site') && request.headers.get('sec-fetch-site') !== 'same-origin') return reply(403, { error: 'origin' });
    let b; try { const raw = await request.text(); if (raw.length > 2000) return reply(413, { error: 'size' }); b = JSON.parse(raw); } catch { return reply(400, { error: 'json' }); }
    if (!b || !PAGES.includes(b.page)) return reply(400, { error: 'page' });
    if (!open) return reply(b.seen ? 200 : 503, { error: 'closed' });
    try {
      const sql = neon(process.env.DATABASE_URL);
      if (b.seen === true) {
        await sql`insert into visits (page, source, seen) values (${b.page}, ${tag(b.utm_source)}, 1) on conflict (day, page, source) do update set seen = visits.seen + 1`;
        await sql`delete from signups where created_at < now() - interval '12 months'`; // As the privacy notice promises.
        return reply(200, { ok: true });
      }
      if (b.website) return reply(200, { ok: true }); // A field people can't see. Only bots fill it in.
      const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply(400, { error: 'email' });
      if (b.answer !== undefined) {
        if (!ANSWERS.includes(b.answer)) return reply(400, { error: 'answer' });
        // Only straight after signing up, and only once.
        await sql`update signups set answer = ${b.answer} where email = ${email} and page = ${b.page} and answer is null and created_at > now() - interval '1 hour'`;
        return reply(200, { ok: true });
      }
      const [{ n }] = await sql`select count(*)::int as n from signups where created_at > now() - interval '1 minute'`;
      if (n >= 60) return reply(429, { error: 'busy' });
      // The answer is the same whether or not the address was already there, so nobody can use this to check who signed up.
      await sql`insert into signups (email, page, source, medium, campaign, content) values (${email}, ${b.page}, ${tag(b.utm_source)}, ${tag(b.utm_medium)}, ${tag(b.utm_campaign)}, ${tag(b.utm_content)}) on conflict (email, page) do nothing`;
      return reply(200, { ok: true });
    } catch (e) {
      console.error('join failed', e?.code ?? e?.name); // Never the address.
      return reply(500, { error: 'server' });
    }
  },
};
