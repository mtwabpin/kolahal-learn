// A map of heat and depth, with the three crystals that the same atoms form. The finger carries a stone through it, and the stone keeps the crystals of its hottest moment.
// Two borders start at 190 and 800 °C at the surface and meet the third at 530 °C and 4.2 kbar. The third follows from them and the three densities: 20 bar for each degree.
visual('earth-rocks-memory', (stage) => {
  const W = 360, H = 326, BOX = [40, 30, 350, 214], HOT = [0, 850], DEEP = [0, 32], BAR = 0.265; // kbar for each km, with rock of 2700 kg/m³
  const X = (t) => BOX[0] + (t - HOT[0]) / (HOT[1] - HOT[0]) * (BOX[2] - BOX[0]), Y = (d) => BOX[1] + d / DEEP[1] * (BOX[3] - BOX[1]);
  const MEET = [530, 4.2 / BAR], START = [30, 0], GROW = 400, NAMES = { a: 'kyanite', b: 'andalusite', d: 'sillimanite' };
  let at = [...START], hottest = [...START], way = [[...START]];

  // ---- The numbers ----
  /** Which of the three is stable at a temperature and a depth. */
  function stable([t, d]) {
    const p = d * BAR;
    if (t <= MEET[0]) return p > (t - 190) / (530 - 190) * 4.2 ? 'a' : 'b';
    return p > 4.2 + (t - 530) * 0.0202 ? 'a' : p > (800 - t) / (800 - 530) * 4.2 ? 'd' : 'b';
  }
  const crystal = () => (hottest[0] >= GROW ? stable(hottest) : null);
  const rock = () => { const t = hottest[0]; return t < 200 ? 'mudstone' : t < 350 ? 'slate' : t < 430 ? 'phyllite' : t < 620 ? 'schist' : 'gneiss'; };
  /** Carries the stone in a straight line, and looks on the way how hot it gets. */
  function go(t, d) {
    const to = [limit(Math.round(t / 5) * 5, 30, 850), limit(snap(d, 0.5), 0, 32)], from = at, n = Math.max(1, Math.ceil(Math.abs(to[0] - from[0]) / 5));
    for (let i = 1; i <= n; i++) { const p = [from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n]; if (p[0] > hottest[0]) hottest = p; }
    at = to;
    const last = way.at(-1);
    if (Math.hypot(X(to[0]) - X(last[0]), Y(to[1]) - Y(last[1])) > 4) way.push(to);
    if (way.length > 400) way = way.filter((_, i) => i % 2 === 0);
  }
  const fresh = () => { at = [...START]; hottest = [...START]; way = [[...START]]; };

  const svg = stage.svg(W, H, 'A map of temperature and depth with the fields of andalusite, kyanite and sillimanite, a stone that is carried through it, and the stone seen from near');
  const P = (t, p) => `${round(X(t), 1)} ${round(Y(p / BAR), 1)}`, FAR = 32 * BAR, edge = 530 + (FAR - 4.2) / 0.0202;
  svg.add('path', { d: `M${P(0, 0)}L${P(190, 0)}L${P(530, 4.2)}L${P(edge, FAR)}L${P(0, FAR)}Z`, class: 'a area', style: 'fill-opacity:.25;stroke-width:1' });
  svg.add('path', { d: `M${P(190, 0)}L${P(800, 0)}L${P(530, 4.2)}Z`, class: 'b area', style: 'fill-opacity:.25;stroke-width:1' });
  svg.add('path', { d: `M${P(800, 0)}L${P(850, 0)}L${P(850, FAR)}L${P(edge, FAR)}L${P(530, 4.2)}Z`, class: 'd area', style: 'fill-opacity:.25;stroke-width:1' });
  for (const t of [200, 400, 600, 800]) svg.add('text', { x: X(t), y: BOX[1] - 17, class: 'middle' }, `${t} °C`);
  for (const d of [10, 20, 30]) svg.add('text', { x: BOX[0] - 5, y: Y(d) + 4, class: 'end' }, d === 30 ? '30 km' : String(d));
  const usual = svg.add('path', { d: `M${X(10)} ${Y(0)}L${X(850)} ${Y(28)}`, class: 'f dashed' });
  const words = [['andalusite', 'b', 510, 7.5], ['kyanite', 'a', 250, 17], ['sillimanite', 'd', 735, 14.5]].map(([t, c, x, y]) => { const e = svg.add('text', { x: X(x), y: Y(y) + 5, class: `middle ${c}`, style: 'font-weight:600' }, t); return [e, X(x), Y(y)]; });
  const trail = svg.add('path', { class: 'e', style: 'stroke-width:2;stroke-dasharray:2 5' }), peak = svg.add('circle', { r: 5, class: 'c dot' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  // The stone from near.
  const LOOK = [40, 232, 310, 74], clip = svg.add('clipPath', { id: 'rocks-stone' });
  clip.append(svg.add('rect', { x: LOOK[0], y: LOOK[1], width: LOOK[2], height: LOOK[3], rx: 16 }));
  const stone = svg.group({ 'clip-path': 'url(#rocks-stone)' });
  const face = stone.add('rect', { x: LOOK[0], y: LOOK[1], width: LOOK[2], height: LOOK[3], rx: 16, class: 'f area', style: 'fill-opacity:.22' });
  const grain = stone.group();
  const title = svg.add('text', { x: 195, y: H - 3, class: 'middle strong' });
  let drawn = '';
  const chance = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  function near() {
    const c = crystal(), kind = rock(), size = limit((hottest[0] - GROW) / 400, 0, 1), key = `${c} ${kind} ${Math.round(size * 20)}`;
    if (key === drawn) return;
    drawn = key;
    grain.clear();
    const [x0, y0, w, h] = LOOK;
    let d = '';
    if (kind === 'mudstone') { for (let i = 0; i < 260; i++) d += `M${round(x0 + chance(i) * w, 1)} ${round(y0 + chance(i + 500) * h, 1)}h.1`; grain.add('path', { d, style: 'stroke-width:2;stroke-opacity:.7' }); }
    else if (kind === 'gneiss') for (let i = 0; i < 5; i++) { const y = y0 + 8 + i * 15; grain.add('path', { d: `M${x0} ${y}q40 -7 78 0t78 0t78 0t78 0v6q-40 7 -78 0t-78 0t-78 0t-78 0Z`, class: 'f solid plain', style: 'fill-opacity:.55' }); }
    else { const gap = { slate: 4, phyllite: 5.5, schist: 8 }[kind], bend = { slate: 0, phyllite: 2, schist: 4 }[kind]; for (let y = y0 + 2; y < y0 + h; y += gap) d += `M${x0} ${round(y, 1)}q13 ${-bend} 26 0${'t26 0'.repeat(11)}`; grain.add('path', { d, style: `stroke-width:${kind === 'schist' ? 1.8 : 1};stroke-opacity:.7` }); }
    if (!c) return;
    const r = 6 + size * 9;
    for (let i = 0; i < 9; i++) {
      const g = grain.group({ transform: `translate(${round(x0 + 22 + i * 33.5, 1)} ${round(y0 + 20 + (i % 2 ? 34 : 0) + (chance(i) - 0.5) * 6, 1)}) rotate(${Math.round((chance(i + 40) - 0.5) * 70)})` }), fill = `${c} solid`, line = 'stroke:var(--card);stroke-width:1.5';
      if (c === 'b') { g.add('rect', { x: -r * 0.8, y: -r * 0.8, width: r * 1.6, height: r * 1.6, class: fill, style: line }); g.add('path', { d: `M${-r * 0.7} ${-r * 0.7}L${r * 0.7} ${r * 0.7}M${r * 0.7} ${-r * 0.7}L${-r * 0.7} ${r * 0.7}`, style: 'stroke:var(--card);stroke-width:2' }); }
      else if (c === 'a') g.add('path', { d: `M${-r * 1.5} ${-r * 0.4}L${r * 1.3} ${-r * 0.4}L${r * 1.5} ${r * 0.4}L${-r * 1.3} ${r * 0.4}ZM${-r * 1.4} 0H${r * 1.4}`, class: fill, style: line });
      else for (let k = -2; k <= 2; k++) g.add('path', { d: `M${-r * 1.4} ${k * r * 0.24}L${r * 1.4} ${k * r * 0.34}`, class: c, style: 'stroke-width:2' });
    }
  }
  function draw() {
    const [x, y] = [X(at[0]), Y(at[1])];
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(trail, { d: [...way, at].map(([t, d], i) => `${i ? 'L' : 'M'}${round(X(t), 1)} ${round(Y(d), 1)}`).join('') });
    svg.set(peak, { cx: X(hottest[0]), cy: Y(hottest[1]) });
    svg.show(peak, Math.hypot(X(hottest[0]) - x, Y(hottest[1]) - y) > 18);
    for (const [e, a, b] of words) svg.show(e, Math.abs(a - x) > 54 || Math.abs(b - y) > 24);
    near();
    svg.set(title, {}, `${rock()[0].toUpperCase()}${rock().slice(1)}${crystal() ? ` with ${NAMES[crystal()]}` : ''}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `Now **${Math.round(at[0])} °C**, ${say(at[1], 1)} km deep | Hottest: **${Math.round(hottest[0])} °C**, ${say(hottest[1], 1)} km`);
  stage.handle({
    at: () => [X(at[0]), Y(at[1])], to: (x, y) => go((x - BOX[0]) / (BOX[2] - BOX[0]) * 850, (y - BOX[1]) / (BOX[3] - BOX[1]) * 32),
    axes: [
      { label: 'Temperature of the stone', min: 30, max: 850, step: 5, get: () => at[0], set: (v) => go(v, at[1]), say: (v) => `${v} degrees, ${rock()}` },
      { label: 'Depth of the stone', min: 0, max: 32, step: 0.5, get: () => at[1], set: (v) => go(at[0], v), say: (v) => `${v} kilometers` },
    ],
  });
  stage.buttons([['New mud', fresh]]);
  const home = (c) => () => !stage.held && crystal() === c && at[1] <= 3 && at[0] <= 200;
  const WAYS = { b: [[600, 4], [60, 1]], a: [[200, 24], [600, 26], [60, 1]], d: [[700, 18], [60, 1]] };
  const solve = (c) => () => { fresh(); for (const p of WAYS[c]) go(...p); stage.update(); };
  const film = (c) => async (f) => { if (hottest[0] > 200) await f.press('New mud', 0.2); for (const p of WAYS[c]) await f.set(0, ...p); };
  return { checks: { shallow: home('b'), deep: home('a'), hot: home('d') }, solve: { shallow: solve('b'), deep: solve('a'), hot: solve('d') }, film: { shallow: film('b'), deep: film('a'), hot: film('d') } };
});
