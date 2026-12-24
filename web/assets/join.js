const JOIN_URL = '/api/join';
{
  const page = document.body.dataset.page;
  const from = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^utm_(source|medium|campaign|content)$/.test(k)));
  const send = (body) => fetch(JOIN_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page, ...from, ...body }) }).then((r) => { if (!r.ok) throw r.status; });
  // Adds one to today's count for this page. Nothing about the visitor is sent or stored.
  send({ seen: true }).catch(() => {});
  for (const form of document.querySelectorAll('form.join')) {
    const note = form.nextElementSibling;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.elements.email.value.trim(), b = form.querySelector('button'); b.disabled = true;
      try {
        await send({ email, website: form.elements.website.value });
        const after = document.createElement('form'); after.className = 'after'; after.tabIndex = -1;
        after.innerHTML = '<p><strong>You’re on the list.</strong> We’ll write once, when you can try it.</p><fieldset class="pick"><legend>One question, if you like: what would you use it for most?</legend><button class="go" type="button" value="sleep">My sleep</button><button class="go" type="button" value="dreams">My dreams</button><button class="go" type="button" value="both">Both</button></fieldset><p class="note" aria-live="polite"></p>';
        for (const x of after.querySelectorAll('button')) x.addEventListener('click', async () => { try { await send({ email, answer: x.value }); after.innerHTML = '<p><strong>Thank you.</strong> That helps us decide what to build first.</p>'; after.focus(); } catch { after.querySelector('.note').textContent = 'That didn’t send. Try again in a moment.'; } });
        form.replaceWith(after); note.remove(); after.focus();
      } catch (why) { note.textContent = why === 503 ? 'Signups open soon. We haven’t saved your email.' : 'That didn’t go through, so you’re not on the list yet. Try again in a moment.'; b.disabled = false; }
    });
  }
  for (const box of document.querySelectorAll('.film')) {
    const v = box.querySelector('video'), b = box.querySelector('button');
    if (matchMedia('(max-width:640px)').matches) v.poster = 'assets/film-tall.webp';
    b.addEventListener('click', () => { b.hidden = true; v.controls = true; v.play().catch(() => {}); v.focus(); });
  }
}
