// Where signups go. Until this is set, the form says so instead of pretending it saved anything.
const JOIN_URL = '';
{
  const page = document.body.dataset.page;
  const from = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^utm_(source|medium|campaign|content)$/.test(k)));
  const send = (body) => fetch(JOIN_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page, ...from, ...body }) }).then((r) => { if (!r.ok) throw 0; });
  for (const form of document.querySelectorAll('form.join')) {
    const note = form.nextElementSibling;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.elements.email.value.trim();
      if (!JOIN_URL) { note.textContent = 'This is a preview. Signups aren’t connected yet, so your email was not saved.'; return; }
      const b = form.querySelector('button'); b.disabled = true;
      try {
        await send({ email });
        const after = document.createElement('form'); after.className = 'after'; const id = 'a' + form.id;
        after.innerHTML = `<p><strong>You’re on the list.</strong> We’ll write once, when you can try it.</p><p><label for="${id}">One question, if you like: what did you last lose sleep over, or dream about?</label></p><div><input id="${id}" name="answer" maxlength="500" autocomplete="off"><button class="go">Send</button></div>`;
        after.addEventListener('submit', async (x) => { x.preventDefault(); const t = after.elements.answer.value.trim(); if (!t) return; try { await send({ email, answer: t }); after.innerHTML = '<p><strong>Thank you.</strong> We read every one.</p>'; } catch { after.querySelector('p:last-of-type').textContent = 'That didn’t send. Try again in a moment.'; } });
        form.replaceWith(after); note.remove(); after.querySelector('input').focus();
      } catch { note.textContent = 'That didn’t go through. Check your connection and try again.'; b.disabled = false; }
    });
  }
}
