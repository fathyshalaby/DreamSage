// The day on the horizon and the shadow it throws into the night. Same drawing as in the app.
const FROM = 6, TO = 31.5;
const hhmm = (h) => { h = ((Math.round(h * 4) / 4) % 24 + 24) % 24; return `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`; };
function drawScene(svg, items, o) {
  const w = svg.clientWidth, h = svg.clientHeight; if (!w) return;
  const { KINDS, SHAPES, TOPS } = DS, bed = o.bed ?? 23, px = w / (TO - FROM), x = (t) => (t - FROM) * px;
  const ground = h * (o.ground ?? 0.5), size = Math.min(o.size ?? 52, w / 8.5), s = size / 24, id = svg.id;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const it = items.map((e, i) => {
    const left = Math.max(2, Math.min(w - size - 2, x(e.at) - size / 2)), len = KINDS[e.kind].shadow * px, drop = (h - ground) * [0.4, 0.62, 0.5, 0.72][i % 4], tall = 24 - TOPS[e.kind];
    return { ...e, i, left, body: `matrix(${s} 0 0 ${s} ${left} ${ground - size})`, shade: `matrix(${s} 0 ${-len / tall} ${-drop / tall} ${left + (len * 24) / tall} ${ground + (drop * 24) / tall})` };
  });
  const p = (e, t, f, a = '') => `<path d="${SHAPES[e.kind]}" transform="${t}" fill="${f}" fill-rule="evenodd" ${a}/>`;
  svg.innerHTML = `<defs><clipPath id="${id}d"><rect y="${ground}" width="${x(bed)}" height="${h}"/></clipPath><clipPath id="${id}n"><rect x="${x(bed)}" y="${ground}" width="${w}" height="${h}"/></clipPath></defs>
  <rect y="${ground}" width="${w}" height="${h - ground}" fill="#3C5673"/><rect x="${x(bed)}" y="${ground}" width="${w - x(bed)}" height="${h - ground}" fill="#14233B"/>
  <g clip-path="url(#${id}d)">${it.map((e) => p(e, e.shade, '#14233B', 'opacity=".6"')).join('')}</g><g clip-path="url(#${id}n)">${it.map((e) => p(e, e.shade, '#F0B3AE', 'opacity=".9"')).join('')}</g>
  ${it.map((e) => p(e, e.body, '#14233B', `data-i="${e.i}"`)).join('')}
  <path d="M${x(bed)} ${ground - size - 26}V${h}" stroke="#14233B" stroke-width="2"/>
  ${(w < 500 ? [8, 13, 18] : [8, 11, 14, 17, 20]).map((t) => `<text x="${x(t)}" y="${h - 14}" text-anchor="middle" fill="#CFDDEB">${t}:00</text>`).join('')}<text x="${x(bed) + 8}" y="${h - 14}" fill="#F0B3AE" font-weight="700">${hhmm(bed)} bed</text>`;
  return { it, size, ground, px };
}
