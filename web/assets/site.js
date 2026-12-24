// Runs both landing pages. Nothing typed or tapped here leaves the browser, apart from an email address someone signs up with.
const { state, say, kinds, lens } = JSON.parse(document.getElementById('data').textContent);
const put = (k, v) => document.querySelectorAll(`[data-show="${k}"]`).forEach((e) => { const was = e.style.display; e.style.display = v ? 'block' : 'none'; if (v && was === 'none') { e.classList.remove('land'); void e.getBoundingClientRect(); e.classList.add('land'); } });
const tell = (t) => document.querySelectorAll('[data-text="say"]').forEach((e) => { e.textContent = t; });
let suspect;
document.querySelectorAll('[data-act]').forEach((el) => el.addEventListener('click', () => {
  const [, what, i] = el.dataset.act.match(/^([a-z]+)(\d)$/); tell(say[i]);
  if (what === 'bite') { state[i] = (state[i] + 1) % 4; for (let b = 0; b < 3; b++) put(`b${i}${b}`, state[i] > b); put(`c${i}`, state[i] > 0); suspect = state[i] ? kinds[i] : undefined; }
  else for (let b = 0; b < 2; b++) put(`b${i}${b}`, true);
}));
// The app picks this up in the same browser, so nobody has to answer the same question twice.
const hand = (text) => { try { localStorage.setItem('nightcrumb.handover', JSON.stringify({ lens, suspect, text })); } catch { /* A browser that blocks storage still gets the app. */ } };
document.querySelectorAll('[data-app]').forEach((a) => a.addEventListener('click', () => hand()));
document.querySelector('[data-dream]')?.addEventListener('submit', (e) => { e.preventDefault(); const t = e.target.querySelector('textarea').value.trim(); hand(t || undefined); location.href = '/app'; });

for (const v of document.querySelectorAll('[data-film]')) {
  const cut = matchMedia('(max-width: 640px)').matches ? 'tall' : 'wide'; v.poster = `/assets/film-${cut}.jpg`; v.src = `/assets/film-${cut}.mp4`; v.controls = false;
  const b = v.nextElementSibling; const go = () => { b.hidden = true; v.controls = true; v.play().catch(() => {}); };
  b.addEventListener('click', () => { go(); v.focus(); }); v.addEventListener('click', () => { if (!b.hidden) go(); });
}

const form = document.querySelector('[data-signup]');
if (form) {
  const from = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^utm_(source|medium|campaign|content)$/.test(k)));
  const send = (body) => fetch('/api/join', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page: document.body.dataset.page, ...from, ...body }) }).then(async (r) => { const j = await r.json(); if (!r.ok) throw j.error; return j; });
  // Adds one to today's count for this page. The answer also says whether signups are open.
  send({ seen: true }).then((r) => { if (r.ok) { form.hidden = false; form.style.display = 'flex'; } }).catch(() => {});
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); const note = form.querySelector('[data-note]'); const b = form.querySelector('button'); b.disabled = true;
    try { await send({ email: form.elements.email.value.trim(), website: form.elements.website.value }); form.innerHTML = '<p tabindex="-1" style="margin:0;font-size:20px"><strong>You’re on the list.</strong> We’ll write once, when the phone app is out.</p>'; form.firstChild.focus(); }
    catch (why) { note.textContent = why === 'closed' ? 'Signups aren’t open yet, so we haven’t saved your email.' : why === 'email' ? 'That email address doesn’t look right.' : 'That didn’t go through, so you’re not on the list yet. Try again in a moment.'; b.disabled = false; }
  });
}
