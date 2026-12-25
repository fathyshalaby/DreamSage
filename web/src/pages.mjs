// Both landing pages. `live` is true for the real site and false for the design canvas, which needs its own way of binding.
import { C, LOUD, TEXT, crumb, crumbs, crumbInk, mic, pillow, slice, spill, thing, wordmark } from './draw.mjs';

const wrap = 'width: 100%; max-width: 1240px; margin: 0 auto; padding-inline: clamp(20px, 5vw, 64px); box-sizing: border-box';
const h2 = (t, color = 'inherit', css = '') => `<h2 style="margin: 0; ${LOUD}; font-size: clamp(34px, 5.2vw, 68px); line-height: 1.04; letter-spacing: -0.01em; text-wrap: balance; color: ${color}; ${css}">${t}</h2>`;
const h3 = (t, css = '') => `<h3 style="margin: 0; ${LOUD}; font-size: clamp(24px, 2.6vw, 34px); line-height: 1.12; text-wrap: balance; ${css}">${t}</h3>`;
const p = (t, css = '') => `<p style="margin: 0; font-size: clamp(18px, 1.6vw, 21px); line-height: 1.5; max-width: 34em; text-wrap: pretty; ${css}">${t}</p>`;
const small = (t, css = '') => `<p style="margin: 0; font-size: 16px; line-height: 1.5; ${css}">${t}</p>`;
const btn = (label, attrs, dark) => `<a ${attrs} style="display: inline-block; box-sizing: border-box; padding: 18px 28px; border-radius: 12px; font-weight: 700; font-size: 20px; line-height: 1.3; text-decoration: none; background: ${dark ? C.butter : C.crust}; color: ${dark ? C.crust : C.milk}">${label}</a>`;

export function kit(live) {
  const init = {}; const key = (k, v) => { init[k] = v; return k; };
  return {
    init,
    show: (k, on) => (live ? `data-show="${key(k, on)}" style="display: ${on ? 'block' : 'none'}"` : `style="display: {{${key(k, on)}}}"`),
    act: (name) => (live ? `data-act="${name}"` : `onClick="{{${name}}}"`),
    text: (k, v) => (live ? `<span data-text="${key(k, v)}">${v}</span>` : `{{${key(k, v)}}}`),
    app: (path = '/app') => (live ? `href="${path}" data-app` : 'href="#top"'),
    link: (href) => `href="${href}"`,
  };
}

const header = (k, place, other) => `<header style="${wrap}; padding-block: 24px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px">
<a href="#top" aria-label="Nightcrumb" style="text-decoration: none">${wordmark(30, place === 'bed' ? C.butter : C.crust, place === 'bed' ? C.crust : C.plate)}</a>
<a ${k.app()} style="color: inherit; font-weight: 700; font-size: 18px; padding: 10px 0; text-underline-offset: 4px">Open the app</a>
</header>`;

const film = (k, bg, ink, title) => `<section id="film" style="background: ${bg}; color: ${ink}; padding-block: clamp(64px, 9vw, 120px)"><div style="${wrap}; display: flex; flex-direction: column; gap: 36px">
${h2(title)}
${k.live ? `<video class="film" data-film preload="none" playsinline controls aria-label="The Nightcrumb film. A written version follows below."></video>` : `<div data-film style="position: relative; aspect-ratio: 16 / 9; overflow: hidden; background: ${C.plate}">
<div style="position: absolute; inset: 62% 0 0 0; background: ${C.crust}"></div>
<div style="position: absolute; left: 0; right: 0; top: 86%; height: 0.5%; background: ${C.milk}"></div>
<div style="position: absolute; right: 0; top: 66%; width: 22%; height: 20%">${pillow('100%', 100, 'height: 100%')}</div>
<div style="position: absolute; left: 28%; top: 6%; width: 32%">${thing('sweet', '100%', { bites: 2 })}</div>
<div style="position: absolute; left: 60%; top: 77%; width: 7%">${crumb(2, 100, '#E0446A', 'width: 100%; height: auto')}</div>
</div>`}
<button type="button" style="align-self: flex-start; min-height: 56px; padding: 14px 26px; border: 0; border-radius: 12px; background: ${C.butter}; color: ${C.crust}; font: inherit; font-weight: 700; font-size: 20px; cursor: pointer">Play the film</button>
<details><summary style="cursor: pointer; font-weight: 700; font-size: 18px; padding: 8px 0">What happens in the film</summary>${p('A day goes by, and each thing gets a bite: a coffee at ten past four, a burger at twenty to eight, a doughnut at half past nine. The crumbs fall into bed. In the dream, the burger is a boat and the doughnut comes back as the moon. In the morning a slice of toast shows a bad night. A few weeks later the mornings line up in two columns, and the ones after a late coffee sit lower. That part is a made-up example. There is music and no speech.', 'padding-top: 8px')}</details>
</div></section>`;

const legal = (k, text) => `<div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px 48px; color: ${C.softB}">${small(text, 'max-width: 46em')}${small(`<a ${k.link('/privacy')} style="color: ${C.milk}">Privacy notice</a>`)}</div>`;
const signup = (k) => (k.live ? `<form data-signup hidden style="flex-direction: column; gap: 10px; width: min(100%, 34em)"><label for="email" style="font-weight: 700; font-size: 20px">Want to know when the phone app is out?</label><div style="display: flex; flex-wrap: wrap; gap: 10px"><input id="email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" style="flex: 1 1 240px; min-width: 0; min-height: 58px; box-sizing: border-box; padding: 0 18px; border: 0; border-radius: 4px; font: inherit; font-size: 20px; color: ${C.crust}; background: ${C.milk}"><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position: absolute; left: -9999px"><button type="submit" style="min-height: 58px; padding: 0 26px; border: 0; border-radius: 12px; font: inherit; font-weight: 700; font-size: 20px; background: ${C.plate}; color: ${C.crust}; cursor: pointer">Write to me once</button></div><p aria-live="polite" data-note style="margin: 0; font-size: 16px; line-height: 1.5">One email when it’s ready, then we delete your address. <a href="/privacy">Privacy notice</a></p></form>` : '');

/** How it works, as the two things people do: say the day, say the dream. The marked words are what the app would mark. */
const both = (() => {
  const hit = (t, dark) => `<span style="text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 0.18em; ${dark ? `color: ${C.butter}` : 'font-weight: 700'}">${t}</span>`;
  const half = (dark, title, said) => `<div style="background: ${dark ? C.crust : C.plate}; color: ${dark ? C.milk : C.crust}; padding-block: clamp(44px, 6vw, 96px); padding-inline-${dark ? 'end' : 'start'}: max(clamp(20px, 5vw, 64px), calc((100vw - 1240px) / 2 + 64px)); padding-inline-${dark ? 'start' : 'end'}: clamp(20px, 5vw, 64px); display: flex; flex-direction: column; gap: 28px"><div style="display: flex; align-items: center; gap: 18px">${mic(76, dark ? C.butter : C.crust, dark ? C.crust : C.milk)}${h3(title)}</div><p style="margin: 0; font-weight: 300; font-size: clamp(26px, 2.9vw, 40px); line-height: 1.38; max-width: 17em; text-wrap: pretty">${said}</p></div>`;
  return `<section aria-label="How it works"><div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr))">
${half(false, 'At night, say your day.', `Coffee at eight and again at four. Argued with my ${hit('sister')} on the phone. Gym, then ${hit('pizza')}. I keep thinking about the ${hit('exam')} on Friday.`)}
${half(true, 'In the morning, say your dream.', `I was back at school in an ${hit('exam', true)} and my ${hit('sister', true)} was there. Then we were in a boat, eating ${hit('pizza', true)}.`)}
</div>
<div style="background: ${C.butter}; color: ${C.crust}"><div style="${wrap}; padding-block: clamp(44px, 5vw, 80px); display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 20px 64px; align-items: center">${h2('See what’s in both.')}
<div style="display: flex; flex-direction: column; gap: 14px">${p('Nightcrumb sorts what you said, marks the words and subjects your day and your dream share, and puts how you slept next to them. You take out what it got wrong. Typing works too.')}${small('Made-up example. It understands English and German best.')}</div></div></div></section>`;
})();

/* ---------- For people who want to wake up well ---------- */
export const TABLE = [['coffee', 'Coffee', '16:10', 49, 'Coffee is the best studied of these. Some people still have it in them nearly nine hours later.'], ['fastfood', 'Fast food', '19:40', 66, 'Nobody has settled what fast food does to a night. Yours can tell you more than a headline.'], ['alcohol', 'Wine', '20:50', 74, 'Alcohol cuts into dream sleep, from about two drinks.'], ['sweet', 'Sweets', '21:30', 79.5, 'Some people blame sweets for bad dreams. The research is thin, so you’d have to see for yourself.'], ['screens', 'Phone in bed', '23:20', 91, 'Your phone came to bed with you. So did whatever was on it.']];
const plot = (() => { const row = (v, a, b) => `<div style="display: grid; grid-template-columns: 56px minmax(0, 1fr) minmax(0, 1fr); gap: 0 clamp(12px, 3vw, 40px); align-items: center; min-height: 60px">${slice(v, 48)}${crumbs(a, 26, C.crust, 4, v * 7)}${crumbs(b, 26, C.milk, 4, v * 9)}</div>`;
  return `<div role="img" aria-label="Made-up example. Mornings after a late coffee: none at the top two levels, ten in the middle, three below. Mornings without: three at the top, fifteen one below, two in the middle." style="display: flex; flex-direction: column; gap: 6px">${row(5, 0, 3)}${row(4, 0, 15)}${row(3, 10, 2)}${row(2, 3, 0)}${row(1, 0, 0)}<div aria-hidden="true" style="display: grid; grid-template-columns: 56px minmax(0, 1fr) minmax(0, 1fr); gap: 0 clamp(12px, 3vw, 40px); padding-top: 14px; font-size: 19px; font-weight: 700"><span></span><span>Coffee after 2 pm</span><span>No coffee after 2 pm</span></div></div>`; })();

export function sharp(isLive) {
  const k = { ...kit(isLive), live: isLive };
  const body = `
<div id="top" style="background: ${C.plate}; color: ${C.crust}">
${header(k, 'table')}
<section style="${wrap}; padding-block: clamp(24px, 4vw, 56px) 0">
<h1 style="margin: 0; ${LOUD}; font-size: clamp(50px, 11.2vw, 146px); line-height: 0.96; letter-spacing: -0.02em">Bad night? Check your plate.</h1>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 24px 64px; align-items: center; padding-top: clamp(24px, 3vw, 40px)">
${p('Say what you had and did today, or tap it. Say how you slept in the morning. Nightcrumb keeps the two side by side until you can see what’s costing you.')}
<div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px">${btn('Try it in your browser', k.app('/app'))}${small('No account. What you save stays in your browser.')}</div>
</div>
<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0 clamp(4px, 2vw, 28px); padding-top: clamp(32px, 5vw, 64px)">
${TABLE.map(([kind, name, time], i) => `<button type="button" ${k.act(`bite${i}`)} aria-label="Take a bite: ${name}, ${time}" style="display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; min-width: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer"><span style="font-size: clamp(13px, 1.5vw, 19px)">${time}</span>${thing(kind, '100%', { bites: (n) => k.show(`b${i}${n}`, i === 0 && n < 1), css: 'max-width: 190px; margin-bottom: -6%' })}</button>`).join('\n')}
</div>
</section>
</div>
<section aria-label="Tonight’s bed" style="background: ${C.crust}; color: ${C.milk}; overflow: hidden">
<div style="position: relative; height: clamp(84px, 11vw, 140px); border-bottom: 5px solid ${C.milk}">
<div style="position: absolute; right: 0; bottom: 0; width: 13%">${pillow('100%', 96)}</div>
${TABLE.map(([kind,, , at], i) => spill(at, crumbInk(kind), { trail: kind === 'coffee' ? 17 : 0, size: 30, seed: i * 5 + 2, attrs: k.show(`c${i}`, i === 0), bottom: 1 })).join('\n')}
</div>
<div style="${wrap}; padding-block: 28px clamp(48px, 7vw, 96px); min-height: 92px"><p aria-live="polite" style="margin: 0; ${LOUD}; font-size: clamp(22px, 2.6vw, 34px); line-height: 1.25; color: ${C.butter}; max-width: 28em; text-wrap: balance">${k.text('say', 'Your bed starts at eleven. That coffee may still be in it.')}</p></div>
</section>
<section style="background: ${C.plate}; color: ${C.crust}; padding-block: clamp(64px, 9vw, 128px)"><div style="${wrap}; display: flex; flex-direction: column; gap: clamp(64px, 8vw, 112px)">
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 32px 64px; align-items: center">
<div style="display: flex; flex-direction: column; gap: 16px">${h2('One tap when you have it.')}${p('From the app, or from a widget on your phone without opening anything. Or say the whole day at once in the evening: “Coffee at eight and again at four, gym, then pizza.” It sorts that out for you.')}</div>
<div style="display: flex; justify-content: space-between; gap: 12px">${thing('coffee', '31%', { bites: 2 })}${thing('workout', '31%', { bites: 1 })}${thing('latemeal', '31%', { bites: 1 })}</div></div>
<div style="display: flex; flex-direction: column; gap: clamp(28px, 4vw, 52px)">
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 16px 64px; align-items: end">${h2('One slice when you wake up.')}${p('How did you sleep, from crumbs to whole? Then how clear your head is, and whether it hurts. If you dreamt, say that too, and see what your day left in it.')}</div>
<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: clamp(2px, 2vw, 28px)">${[1, 2, 3, 4, 5].map((v) => `<div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; font-size: clamp(15px, 1.7vw, 22px)">${slice(v, 100, C.plate).replace('width: 100px; height: 100px', 'width: 100%; height: auto')}${['Awful', 'Badly', 'Okay', 'Well', 'Great'][v - 1]}</div>`).join('')}</div></div>
<div style="display: flex; flex-direction: column; gap: 32px">
<div style="display: flex; flex-direction: column; gap: 16px">${h2('After 28 nights, you can see it.')}${p('Each crumb is one morning, set next to how clear it felt. Until there are enough, the app says it doesn’t know yet.')}</div>
${plot}
${small('Made-up example. Yours will look different, and may show nothing at all.')}</div>
</div></section>
<section style="background: ${C.butter}; color: ${C.crust}; padding-block: clamp(64px, 9vw, 128px)"><div style="${wrap}; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 40px 64px; align-items: center">
<div style="display: flex; flex-direction: column; gap: 18px">${h2('But is it really the coffee?')}${p('Maybe you drink it late on days that are hard anyway. So test it. For 28 days the app tells you each morning to have it or skip it, 14 of each, in an order you can’t guess.')}${p('Then it compares the two, and tells you if there was no difference. You can go back to enjoying that one.')}</div>
<div role="img" aria-label="28 crumbs in four rows. Dark ones are days with coffee, white ones days without." style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: clamp(8px, 1.4vw, 18px)">${[...'0110100101101001100101011001'].map((x, i) => crumb(i + 3, 60, x === '1' ? C.crust : C.milk, 'width: 100%; height: auto; aspect-ratio: 1')).join('')}</div>
</div></section>
${film(k, C.crust, C.milk, 'The whole thing in 24 seconds')}
<section style="background: ${C.plate}; color: ${C.crust}; padding-block: clamp(64px, 9vw, 128px)"><div style="${wrap}; display: flex; flex-direction: column; gap: 40px">
${h2('What’s known, and what only you can find out')}
<div style="display: flex; flex-direction: column; gap: 36px">
${[['coffee', 'Caffeine has been tested well', 'Pooled trials find it costs about 45 minutes of sleep, and that a coffee is best kept nearly nine hours from bed (<a href="https://doi.org/10.1016/j.smrv.2023.101764">Gardiner 2023</a>). A later trial found that one small dose made no clear difference even four hours before (<a href="https://doi.org/10.1093/sleep/zsae230">Gardiner 2025</a>). It depends on the dose, and on you.'], ['alcohol', 'So has alcohol', 'It cuts into REM sleep, the kind most vivid dreams come from, starting at about two drinks (<a href="https://doi.org/10.1016/j.smrv.2024.102030">Gardiner 2024</a>).'], ['workout', 'Exercise tends to help', 'People who exercise regularly rate their sleep better, across trials (<a href="https://doi.org/10.3389/fpsyt.2021.664499">Xie 2021</a>).'], ['sweet', 'Sugar, fast food and late meals are open', 'The studies are small and disagree. If you suspect one of these, your own nights are the best evidence you’ll get.']].map(([kind, t, d]) => `<div style="display: flex; flex-wrap: wrap; gap: 16px 40px; align-items: flex-start">${thing(kind, 96, { bites: 1 })}<div style="flex: 1 1 280px; display: flex; flex-direction: column; gap: 8px">${h3(t)}${p(d, 'max-width: 42em')}</div></div>`).join('\n')}
</div>${small('Papers found through PubMed.')}
</div></section>
${end(k, 'Tonight counts as night one.', 'Try it in your browser', 'Nightcrumb is for habits and curiosity. It isn’t a medical device and doesn’t diagnose, treat or prevent anything. If poor sleep or headaches keep coming back, see a doctor.')}`;
  return { body, init: k.init, title: 'Nightcrumb: find out what’s costing you sleep' };
}

const end = (k, title, label, text) => `<section style="background: ${C.crust}; color: ${C.milk}; overflow: hidden"><div style="${wrap}; padding-block: clamp(72px, 10vw, 140px) 56px; display: flex; flex-direction: column; align-items: flex-start; gap: 28px">${h2(title, C.butter, 'font-size: clamp(42px, 8vw, 104px); max-width: 9em')}
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px">${btn(label, k.app('/app'), true)}${small('iPhone and Android apps are on the way.')}</div>${signup(k)}</div>
<div style="position: relative; height: clamp(84px, 11vw, 140px); border-bottom: 5px solid ${C.milk}"><div style="position: absolute; right: 0; bottom: 0; width: 26%">${pillow('100%', 110)}</div>${spill(12, C.trail, { trail: 9, size: 30, seed: 3, bottom: 1 })}${spill(48, C.toast, { size: 28, seed: 8, bottom: 1 })}${spill(60, '#E0446A', { size: 26, seed: 11, bottom: 1 })}</div>
<div style="${wrap}; padding-block: 28px 40px">${legal(k, text)}</div></section>`;

/* ---------- For people who want to know what they dream ---------- */
export const YESTERDAY = [['mind', 'On my mind', 'The report is due on Friday', 'I was late for a train', 'The report was due on Friday. Being late travels well.'], ['screens', 'Phone in bed', '23:10, old school photos', 'My old teacher was driving it', 'Old school photos at ten past eleven. There’s your driver.'], ['sweet', 'Sweets', '21:15, birthday cake', 'everyone was eating cake', 'Birthday cake at quarter past nine. It didn’t even bother with a disguise.']];
export const NOCRUMB = 'Nothing from yesterday fits that one. Dreams make things up too.';
export function dreams(isLive) {
  const k = { ...kit(isLive), live: isLive };
  const say = (i, t) => `<button type="button" ${k.act(`say${i}`)} style="display: inline; padding: 0; border: 0; background: none; color: ${C.butter}; font: inherit; text-align: left; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 0.18em; cursor: pointer">${t}</button>`;
  const body = `
<div id="top" style="background: ${C.crust}; color: ${C.milk}">
${header(k, 'bed')}
<section style="${wrap}; padding-block: clamp(12px, 2vw, 28px) clamp(32px, 3.4vw, 48px); display: flex; flex-direction: column; gap: clamp(24px, 2.8vw, 40px)">
<h1 style="margin: 0; ${LOUD}; font-size: clamp(42px, 7.4vw, 104px); line-height: 0.98; letter-spacing: -0.02em; text-wrap: balance">Your dream has crumbs of yesterday in it.</h1>
<p style="margin: 0; font-weight: 300; font-size: clamp(27px, 3.5vw, 48px); line-height: 1.36; max-width: 25em; text-wrap: pretty">${say(0, YESTERDAY[0][3])}. ${say(1, YESTERDAY[1][3])}, ${say(3, 'straight through the sea')}, and ${say(2, YESTERDAY[2][3])}.</p>
<p aria-live="polite" style="margin: 0; ${LOUD}; font-size: clamp(20px, 2.2vw, 29px); line-height: 1.3; min-height: 1.3em; max-width: 34em">${k.text('say', 'Tap a line to see where it came from.')}</p>
</section>
</div>
<section aria-label="The day before" style="background: ${C.plate}; color: ${C.crust}"><div style="${wrap}; padding-block: clamp(32px, 4vw, 56px); display: flex; flex-direction: column; gap: 24px">
<div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 4px 24px">${h3('The day before')}${small('Made-up example')}</div>
<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px clamp(12px, 4vw, 56px)">
${YESTERDAY.map(([kind, name, what], i) => `<div style="display: flex; flex-direction: column; gap: 10px; min-width: 0">${thing(kind, '100%', { bites: (n) => k.show(`b${i}${n}`, false), css: 'max-width: 230px' })}<div style="font-size: clamp(15px, 1.6vw, 20px); line-height: 1.4"><strong>${name}</strong><br>${what}</div></div>`).join('\n')}
</div></div></section>
${both}
<section style="background: ${C.plate}; color: ${C.crust}; padding-block: clamp(56px, 8vw, 112px)"><div style="${wrap}; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 32px 64px; align-items: start">
<div style="display: flex; flex-direction: column; gap: 16px">${h2('What did you dream?')}${p('Start with one word if that’s all you’ve got. Then say what yesterday was like, and the app looks for it in here. It’s kept in your browser.')}</div>
<form data-dream style="display: flex; flex-direction: column; align-items: flex-start; gap: 16px"><label for="dream" style="position: absolute; width: 1px; height: 1px; overflow: hidden">Your dream</label>
<textarea id="dream" rows="5" placeholder="I was back at school and" style="width: 100%; box-sizing: border-box; padding: 24px; border: 0; border-radius: 4px; background: ${C.milk}; color: ${C.crust}; ${TEXT}; font-weight: 300; font-size: clamp(24px, 2.4vw, 32px); line-height: 1.4; resize: vertical"></textarea>
${k.live ? `<button type="submit" style="padding: 18px 28px; border: 0; border-radius: 12px; font: inherit; font-weight: 700; font-size: 20px; background: ${C.crust}; color: ${C.milk}; cursor: pointer">Look for the crumbs</button>` : btn('Look for the crumbs', k.app())}</form>
</div></section>
<section style="background: ${C.crust}; color: ${C.milk}; padding-block: clamp(64px, 9vw, 128px)"><div style="${wrap}; display: flex; flex-direction: column; gap: clamp(36px, 5vw, 64px)">
<div style="display: flex; flex-direction: column; gap: 16px">${h2('It asks. It won’t tell you what it means.')}${p('Water isn’t the same to a sailor and to someone who nearly drowned. Nobody has shown that dream symbols have fixed meanings, so there’s no dictionary here. You get a question, and room to answer it.')}</div>
<div style="display: flex; flex-direction: column; gap: 28px; font-weight: 300; font-size: clamp(26px, 3.6vw, 46px); line-height: 1.25">
${['Where in your life are you afraid of being late?', 'What would you say to that teacher now?', 'What are you being tested on at the moment?'].map((q) => `<p style="margin: 0; padding-bottom: 28px; border-bottom: 3px solid ${C.milk}; text-wrap: balance">${q}</p>`).join('')}</div>
</div></section>
<section style="background: ${C.plate}; color: ${C.crust}; padding-block: clamp(64px, 9vw, 128px)"><div style="${wrap}; display: flex; flex-direction: column; gap: 44px">
<div style="display: flex; flex-direction: column; gap: 16px">${h2('Then see what keeps getting in.')}${p('Everything you confirm counts as a crumb, and they add up. In studies, things that mattered to people turned up in some people’s dreams within the first two nights, and again five to seven nights later (<a href="https://doi.org/10.1016/j.nlm.2015.01.009">van Rijn 2015</a>, <a href="https://doi.org/10.1111/jsr.12697">Eichenlaub 2019</a>). So the app looks a week back.')}</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 36px 48px">
${[['mind', 12, 'dreams had something on your mind in them'], ['screens', 9, 'dreams had something off your phone in them'], ['sweet', 5, 'dreams came after sweets and had them in it']].map(([kind, c, t], i) => `<div style="display: flex; flex-direction: column; gap: 14px">${thing(kind, 120, { bites: 3 - i })}${crumbs(c, 22, kind === 'sweet' ? C.jam : C.crust, 4, i * 9)}${p(`${c} ${t}`)}</div>`).join('')}</div>
${small('Made-up example. A dream after sweets isn’t a dream because of sweets. If you suspect that, the app helps you test it. Papers found through PubMed.')}
</div></section>
${film(k, C.crust, C.milk, 'One day and its dream, in 24 seconds')}
<section style="background: ${C.plate}; color: ${C.crust}; padding-block: clamp(64px, 9vw, 128px)"><div style="${wrap}; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr)); gap: 48px 64px">
<div style="display: flex; flex-direction: column; gap: 16px">${h2('It stays with you.')}${p('There’s no account, and we don’t keep your dreams. They’re saved in your browser, or on your phone once you have the app. You can save a copy, or delete all of it, whenever you like.')}${p('If you talk instead of typing, your browser may use its maker’s speech service to turn that into text. The app asks you first, and never keeps the sound.')}${p('You can ask an AI to look closer at a dream. Only that dream and the days before it go out, and only after you’ve seen what’s in there and tapped send.')}</div>
<div style="display: flex; flex-direction: column; gap: 16px">${h2('Same nightmare again?')}${p('Frequent nightmares can be treated, often without medicine, and a doctor is the right person to ask. The app will say so if you write down several. If you need to talk to someone now, <a href="https://findahelpline.com">find a helpline near you</a>.')}</div>
</div></section>
${end(k, 'Tonight’s will be gone by breakfast.', 'Keep it in your browser', 'Nightcrumb is for reflection. It isn’t therapy or a medical device.')}`;
  return { body, init: k.init, title: 'Nightcrumb: see what your day left in your dream' };
}

/* ---------- Privacy ---------- */
export function privacy() {
  const k = { ...kit(true), live: true }; const h = (t) => `<h2 style="margin: 28px 0 0; ${LOUD}; font-size: 26px; line-height: 1.2">${t}</h2>`; const q = (t) => p(t, 'font-size: 19px');
  const body = `<div id="top" style="background: ${C.plate}; color: ${C.crust}; min-height: 100vh">${header(k, 'table').replace('href="#top"', 'href="/"')}<main style="${wrap}; padding-block: 24px 96px; display: flex; flex-direction: column; gap: 14px">
<h1 style="margin: 0; ${LOUD}; font-size: clamp(38px, 6vw, 72px); line-height: 1.04; max-width: 14em">What we keep about you</h1>
${p('Your log and your dreams are saved in your browser, and we don’t keep a copy. If you ask the AI to read a dream, that one dream goes out, and only then. If signups are open and you leave your email, we keep that, so we can write to you once.')}
${h('Who is responsible')}
<!-- CONTROLLER: name, postal address and email go here before SIGNUPS_OPEN is set to yes. -->
${q('Nightcrumb is being prepared for launch and signups are closed, so no email addresses are being collected. The name, address and email of the person responsible will be listed here before signups open.')}
${h('When you use Nightcrumb in your browser')}
${q('Everything you enter is saved by your browser on your own device: what you log, how you slept, your dreams and your settings. None of it is sent to us or anyone else, with two exceptions that you choose yourself: talking instead of typing, and asking the AI to read a dream. Both are explained below. It has to be saved there for the app to work, so we don’t ask separately. You can save a copy or delete everything under “You” in the app. Clearing your browser’s data for this site deletes it too, and we can’t bring it back.')}
${q('If you write a dream on our dream page, it’s passed to the app inside your browser.')}
${h('When you talk instead of typing')}
${q('Talking is optional. To turn speech into text, the app uses the speech recognition built into your browser. Some browsers do this on your device. Others send the sound to the company that makes them, for example Google for Chrome or Apple for Safari, and that company’s privacy terms apply to it. The app asks before you talk for the first time, and you can take your answer back under “You”. We never receive the sound and the app doesn’t keep it. Only the text is saved, on your device.')}
${h('When you ask the AI to read a dream')}
${q('This is optional and never happens by itself. Before anything is sent, the app shows you the dream and the things from the day and the week before it, and you can leave things out. When you tap “Send it to the AI”, it sends exactly that, plus how you slept and how the dream felt if you noted it. Your name, your email address and your other dreams aren’t sent. Anything that came from Apple Health or Health Connect isn’t sent either.')}
${q('It passes through our server, which doesn’t save it or write it to its logs, to Anthropic in the United States. Their AI model, Claude, reads it and writes an answer. The answer is saved only on your device, with the dream, and you can remove it.')}
${q('Anthropic processes it for us under its data processing terms, which include the EU’s standard contractual clauses for transfers. It deletes what it received and wrote within 30 days. If its automatic safety checks flag something, it can keep that for up to two years, and it can keep data for longer where the law requires it. It doesn’t use it to train its models.')}
${q('Dreams and days can say something about your health, your beliefs or your sex life. The legal basis is therefore your explicit consent (Article 6(1)(a) and Article 9(2)(a) GDPR), which you give for one dream at a time by tapping send. You can stop at any time by not sending any more. What was already sent can’t be called back, because we don’t keep anything that would tell us which one was yours. Please leave out other people’s full names. The AI is for people over 18.')}
${q('To keep one person from using it up, our server remembers your IP address for ten minutes after you send a dream, in memory only. It also counts how many dreams were sent per day, as a number.')}
${h('When you visit')}
${q('If counting is switched on, we count how many times each of our two pages is opened per day, and which campaign the link came from. It’s a number that goes up by one, with nothing about you attached. We set no cookies, use no tracking services and load nothing from other companies’ servers.')}
${q('Like every website, ours receives your IP address and browser type to deliver the page. Our host keeps these in technical logs for a short time to run and protect the service. The legal basis is our legitimate interest in a working, secure site (Article 6(1)(f) GDPR).')}
${h('When you sign up')}
${q('We save your email address, which page you signed up on, the date, and the campaign name in the link you followed, if it had one. We use this to send you one email when the phone app is ready, and to see which page works better. The legal basis is your consent (Article 6(1)(a) GDPR). You can withdraw it at any time by writing to us, and we’ll delete your entry. That doesn’t affect what happened before.')}
${q('We delete your entry once we’ve told you the app is ready, and after 12 months at the latest.')}
${h('Who helps us run this')}
${q('Vercel, in the United States, hosts the website. Neon, also a US company, will host the signup list on servers in Frankfurt, Germany. Anthropic, in the United States, runs the AI that reads the dreams people send it. All three work for us under data processing terms, which cover transfers to the United States. We don’t sell your data or pass it to anyone else.')}
${h('Your rights')}
${q('You can ask what we hold about you, have it corrected or deleted, restrict or object to its use, or get a copy to take elsewhere. You can also complain to a data protection authority. In Austria that’s the <a href="https://www.dsb.gv.at">Datenschutzbehörde</a>.')}
${small('Last changed on 25 December 2026.', 'padding-top: 24px')}
</main></div>`;
  return { body, init: {}, title: 'Nightcrumb: privacy notice' };
}
