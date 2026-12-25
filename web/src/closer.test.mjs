// The AI's door, with a stand-in for the AI and for the database. cd web && npm test
import assert from 'node:assert/strict'; import http from 'node:http'; import { after, before, beforeEach, test } from 'node:test'; import { neonConfig } from '@neondatabase/serverless';
import { accept, check, message } from '../api/_closer.js';
let ai, db, asked = [], used = 0, next; const logs = [];
const serve = (f) => new Promise((ok) => { const s = http.createServer((q, r) => { let b = ''; q.on('data', (c) => (b += c)).on('end', () => f(JSON.parse(b), r, q)); }).listen(0, () => ok(s)); });
const says = (o, stop = 'end_turn') => ({ status: 200, body: { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', stop_reason: stop, content: o === undefined ? [] : [{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: typeof o === 'string' ? o : JSON.stringify(o) }], usage: { input_tokens: 1, output_tokens: 1 } } });
const good = { links: [{ item: 1, words: 'every door was locked', why: 'It may be like the flat.' }], thread: 'Shut out twice.', question: 'Where were you hoping to get in?', care: false };
const dream = { dream: 'I ran through my old school and every door was locked.', items: [{ ago: 0, what: 'What I did', note: 'The flat went to someone else' }, { ago: 0, time: '16:00', what: 'Coffee' }], slept: 2, feeling: 'scared', nightmare: true };
let door; let ip = 0;
const send = (body, headers = {}) => door.fetch(new Request('https://x/api/closer', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body), headers: { 'x-forwarded-for': `10.0.0.${++ip}`, ...headers } }));
before(async () => {
  ai = await serve((b, r, q) => { asked.push([b, q.headers]); r.writeHead(next.status, { 'content-type': 'application/json' }); r.end(JSON.stringify(next.body)); });
  db = await serve((b, r) => { const max = Number(b.params[0]); const row = used < max; if (row) used++; r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify({ command: 'INSERT', rowCount: row ? 1 : 0, rows: row ? [[String(used)]] : [], fields: [{ name: 'n', dataTypeID: 23 }] })); });
  neonConfig.fetchEndpoint = `http://127.0.0.1:${db.address().port}/sql`; process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${ai.address().port}`; console.error = (...a) => logs.push(a.join(' '));
  door = (await import('../api/closer.js')).default;
});
after(() => { ai.close(); db.close(); });
beforeEach(() => { asked = []; used = 0; logs.length = 0; next = says(good); Object.assign(process.env, { ANTHROPIC_API_KEY: 'test', DATABASE_URL: 'postgresql://u:p@h.example/db', AI_OPEN: 'yes', AI_READS_PER_DAY: '3' }); });

test('stays shut until the key, the database and the switch are all there', async () => {
  for (const k of ['ANTHROPIC_API_KEY', 'DATABASE_URL', 'AI_OPEN']) { const v = process.env[k]; delete process.env[k]; assert.equal((await send(dream)).status, 503); assert.deepEqual(await (await door.fetch(new Request('https://x/'))).json(), { open: false }); process.env[k] = v; }
  assert.equal(asked.length, 0); assert.deepEqual(await (await door.fetch(new Request('https://x/'))).json(), { open: true });
});
test('sends the dream and the notes, and passes the answer back', async () => {
  const r = await send(dream); assert.equal(r.status, 200); assert.deepEqual(await r.json(), good); const [b, h] = asked[0];
  assert.equal(b.model, 'claude-opus-5-6'); assert.equal(b.fallbacks, 'default'); assert.match(h['anthropic-beta'], /server-side-fallback-2026-07-01/); assert.equal(b.output_config.format.type, 'json_schema');
  assert.match(b.messages[0].content, /1\. the day before the night, What I did: The flat went to someone else\n2\. the day before the night, 16:00, Coffee\n/); assert.match(b.messages[0].content, /They slept badly\. The dream left them scared\. They call it a nightmare\./);
});
test('stops at the daily limit, also when many come at once', async () => {
  const all = await Promise.all(Array.from({ length: 8 }, () => send(dream))); assert.equal(all.filter((r) => r.status === 200).length, 3); assert.equal(asked.length, 3);
  assert.deepEqual(await all.find((r) => r.status === 429).json(), { error: 'full' });
});
test('one address gets six in ten minutes', async () => {
  process.env.AI_READS_PER_DAY = '50'; const s = []; for (let i = 0; i < 7; i++) s.push((await send(dream, { 'x-forwarded-for': '192.0.2.7' })).status); assert.deepEqual(s, [200, 200, 200, 200, 200, 200, 429]);
});
test('nothing half finished gets through, and nothing personal is logged', async () => {
  for (const [answer, status] of [[says(undefined, 'refusal'), 422], [says('{"links":[', 'schema_enforcement_failed'), 502], [says('{"links":[', 'max_tokens'), 502], [says('not json'), 502], [{ status: 400, body: { type: 'error', error: { type: 'invalid_request_error', message: `quoted: ${dream.dream}` } } }, 502]]) { used = 0; next = answer; assert.equal((await send(dream)).status, status); }
  assert.ok(logs.length); assert.ok(!logs.join().includes('door'));
});
test('refuses what isn’t a dream, what is too long and other sites', async () => {
  for (const b of ['{', {}, { ...dream, dream: ' ' }, { ...dream, items: [{ ago: 9, what: 'x' }] }, { ...dream, items: Array(121).fill(dream.items[0]) }]) assert.equal((await send(b)).status, 400);
  assert.equal((await send({ ...dream, dream: 'a'.repeat(70000) })).status, 413); assert.equal((await send(dream, { 'sec-fetch-site': 'cross-site' })).status, 403); assert.equal(asked.length, 0);
});
test('keeps only links that hold', () => {
  const a = accept(dream); const l = (item, words, why = 'w') => ({ item, words, why });
  assert.deepEqual(check({ ...good, links: [l(1, '“Every  door was locked.”'), l(1, 'my old school'), l(2, 'a red door'), l(3, 'my old school'), l(2, 'old school', '')] }, a).links.map((x) => x.item), [1]);
  assert.equal(check({ ...good, question: ' ' }, a), undefined); assert.deepEqual(check({ ...good, care: true }, a).links, []);
  assert.match(message(accept({ dream: 'x', items: [] })), /None\./);
});
