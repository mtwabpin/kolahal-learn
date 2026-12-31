// Splitting and joining nuclei: a finger cuts a nucleus and pulls the pieces apart, or pushes two together. In the valley below each one lies
// as deep as its nucleons are bound on average. What goes deeper gives off energy.
visual('physics-nuclei-valley', (stage) => {
  // The binding energy per nucleon in MeV, worked out from the masses of atoms: (protons and neutrons apart − the nucleus) · 931.494 MeV per u.
  const BOUND = [[1, 0], [2, 1.112], [3, 2.827], [4, 7.074], [6, 5.333], [7, 5.607], [9, 6.463], [10, 6.475], [11, 6.928], [12, 7.68], [14, 7.476], [16, 7.976], [20, 8.033], [24, 8.261], [28, 8.448], [32, 8.493], [40, 8.551],
    [56, 8.79], [84, 8.717], [90, 8.71], [98, 8.635], [120, 8.505], [138, 8.394], [140, 8.376], [180, 8.035], [197, 7.916], [208, 7.868], [232, 7.615], [235, 7.591], [236, 7.587], [238, 7.57]];
  function bound(a) {
    const i = Math.max(1, BOUND.findIndex(([n]) => n >= a)), [p, q] = [BOUND[i - 1], BOUND[i]];
    return p[1] + (q[1] - p[1]) * (a - p[0]) / (q[0] - p[0]);
  }
  const KINDS = [{ name: 'Uranium-236', all: 236, r: 3.7, cut: 40, least: 4, gap: 0 }, { name: 'Iron-56', all: 56, r: 5, cut: 14, least: 2, gap: 0 }, { name: 'Helium-4', all: 4, r: 9, cut: 2, least: 2, gap: 100 }];
  const FAR = 100, MX = 180, MY = 62;
  let which = 0, cut = 40, gap = 0, dragged = false;
  const kind = () => KINDS[which], apart = () => gap > FAR / 2, parts = () => [cut, kind().all - cut];
  /** What the pieces are bound with more than the whole, in MeV: that much is given off when it is split. */
  const gain = () => parts().reduce((sum, a) => sum + a * bound(a), 0) - kind().all * bound(kind().all);

  /** Places for [n] balls in a disc around 0, from the left to the right. */
  const disc = (n, r) => Array.from({ length: n }, (_, i) => { const d = r * 1.75 * Math.sqrt(i + 0.5) * 0.62, a = i * 2.39996; return [d * Math.cos(a), d * Math.sin(a)]; }).sort((p, q) => p[0] - q[0]);
  const pairs = (n, r) => (n === 1 ? [[0, 0]] : n === 2 ? [[-r * 0.8, 0], [r * 0.8, 0]] : n === 4 ? [[-r, -r * 0.8], [-r, r * 0.8], [r, -r * 0.8], [r, r * 0.8]] : disc(n, r));
  const wideOf = (n, r) => Math.max(...pairs(n, r).map(([x]) => x)) + r;
  const cutAt = () => { const p = pairs(kind().all, kind().r); return MX + (p[cut - 1][0] + p[cut][0]) / 2; };

  const W = 360, H = 306;
  const svg = stage.svg(W, H, 'A nucleus of many balls, and below it a valley: how much energy each nucleon has, for small and large nuclei');
  const balls = svg.group(), rays = svg.add('path', { class: 'd bold' });
  const knife = svg.add('line', { y1: 6, y2: 116, class: 'e bold dashed' }), knob = [svg.add('circle', { cy: 118, r: 8, class: 'e grip' }), svg.add('circle', { cy: 118, r: 14, class: 'e halo' })];
  const pull = [svg.add('circle', { cy: MY, r: 8, class: 'b grip' }), svg.add('circle', { cy: MY, r: 14, class: 'b halo' })];
  const names = [svg.add('text', { y: 12, class: 'a strong middle' }), svg.add('text', { y: 12, class: 'b strong middle' })];
  const plot = stage.plot({ svg, x: [0, 240], y: [-9.4, 0], box: [34, 140, 350, 298], xStep: 40, yStep: 4, numbers: false });
  svg.add('text', { x: 350, y: 157, class: 'end' }, 'nucleons in the nucleus →');
  for (const y of [-4, -8]) svg.add('text', { x: 29, y: plot.Y(y) + 4, class: 'end' }, say(y));
  svg.add('text', { x: 4, y: 134 }, 'MeV per nucleon');
  for (const x of [80, 160, 240]) svg.add('text', { x: plot.X(x), y: 306, class: x === 240 ? 'end' : 'middle' }, x);
  plot.points(BOUND.map(([a, b]) => [a, -b]), 'f bold');
  const ways = [svg.arrow('a bold'), svg.arrow('b bold')], whole = svg.add('circle', { r: 7, class: 'e dot' }), ones = ['a', 'b'].map((c) => svg.add('circle', { r: 7, class: `${c} dot` }));
  const result = svg.add('text', { x: 216, y: 196, class: 'strong middle' }), each = svg.add('text', { x: 216, y: 216, class: 'middle' });

  function draw() {
    // A finger that has let go: the pieces go together or apart, whichever is nearer.
    if (dragged && !stage.held) { dragged = false; gap = apart() ? FAR : 0; }
    const { all, r } = kind(), [m, n] = parts(), k = gap / FAR, from = pairs(all, r), to = [...pairs(m, r).map(([x, y]) => [x - 70, y]), ...pairs(n, r).map(([x, y]) => [x + 70, y])];
    balls.clear();
    from.forEach(([x, y], i) => balls.add('circle', { cx: MX + x + (to[i][0] - x) * k, cy: MY + y + (to[i][1] - y) * k, r, class: `${i < m ? 'a' : 'b'} dot`, style: 'stroke-width:1' }));
    const cuts = k < 0.02 && all > 4;
    for (const e of [knife, ...knob]) svg.show(e, cuts);
    svg.set(knife, { x1: cutAt(), x2: cutAt() });
    for (const e of knob) svg.set(e, { cx: cutAt() });
    for (const e of pull) svg.set(e, { cx: grip()[0] });
    names.forEach((e, i) => { svg.show(e, k > 0.7); svg.set(e, { x: MX + (i ? 124 : -124), y: 116 }, i ? n : m); });
    // The valley: the whole, and the pieces with the way they went.
    const spot = (a) => [plot.X(a), plot.Y(-bound(a))], [wx, wy] = spot(all);
    svg.set(whole, { cx: wx, cy: wy });
    svg.show(whole, !apart() || all > 4);
    [m, n].forEach((a, i) => {
      const [x, y] = spot(a), split = all > 4;
      svg.set(ones[i], { cx: x + (m === n ? (i ? 5 : -5) : 0), cy: y });
      svg.show(ones[i], apart() || !split);
      ways[i].show(false);
      if (split && apart()) { const d = Math.hypot(x - wx, y - wy); if (d > 24) ways[i].to(wx + (x - wx) / d * 9, wy + (y - wy) / d * 9 - 11 * i - 9, x - (x - wx) / d * 6, y + (y - wy) / d * 9 - 11 * i - 9, 9); }
      else if (!split && !apart()) { if (!i) ways[i].to(x + 12, y + 3, wx + 12, wy - 4, 9); }
    });
    const g = all > 4 ? gain() : -gain(), done = all > 4 ? apart() : !apart(), gives = g > 0;
    svg.set(result, { class: `${gives ? 'd' : 'c'} strong middle` }, `${gives ? 'gives off' : 'costs'} ${say(Math.abs(g), 0)} MeV`);
    svg.set(each, {}, `${say(Math.abs(g) / all, 1)} MeV for each nucleon`);
    for (const e of [result, each]) svg.show(e, done);
    const near = all > 4 ? 3 : 30;
    svg.set(rays, { d: [50, 75, 105, 130, 230, 255, 285, 310].map((w) => { const a = w / 360 * TAU; return `M${MX + near * Math.cos(a)} ${MY + near * Math.sin(a)}L${MX + (near + 10) * Math.cos(a)} ${MY + (near + 10) * Math.sin(a)}`; }).join('') });
    svg.show(rays, done && gives && (k < 0.02 || k > 0.98));
  }
  /** The point to pull at: at the right of the right piece. */
  const grip = () => { const { all, r } = kind(), k = gap / FAR, a = MX + wideOf(all, r), b = MX + 70 + wideOf(all - cut, r); return [a + (b - a) * k + 18, MY]; };
  stage.drawn(draw);
  stage.numbers(() => { const [m, n] = parts(), all = kind().all; return apart() ? `[a:${m}] and [b:${n}] nucleons, apart` : all > 4 ? `${kind().name}: cut into [a:${m}] and [b:${n}]` : `${kind().name}: 4 nucleons together`; });
  const setCut = (n) => { cut = limit(Math.round(n), kind().least, kind().all - kind().least); };
  const cutter = stage.handle({
    at: () => [cutAt(), 118], way: 'sideways',
    to: (x) => setCut(pairs(kind().all, kind().r).filter(([p]) => p < x - MX).length),
    axes: [{ label: 'Nucleons to the left of the cut', min: 2, max: 232, step: 1, get: () => cut, set: setCut }],
  });
  stage.again.push(() => cutter.show(gap < 2 && kind().all > 4));
  stage.handle({
    at: grip, way: 'sideways',
    to: (x) => { const now = grip()[0], { all, r } = kind(), span = 70 + wideOf(all - cut, r) - wideOf(all, r); gap = limit(gap + (x - now) / span * FAR, 0, FAR); dragged = true; },
    axes: [{ label: 'How far the pieces are apart', min: 0, max: FAR, step: 10, get: () => gap, set: (v) => { gap = v; }, say: () => (apart() ? 'apart' : 'together') }],
  });
  const choose = (i) => { which = i; ({ cut, gap } = KINDS[i]); };
  stage.choice({ label: 'The nucleus', options: KINDS.map((k) => k.name.split('-')[0]), get: () => which, set: (i) => { if (i !== which) choose(i); } });
  const go = (i, c, g) => () => { which = i; [cut, gap] = [c, g]; stage.update(); };
  return {
    checks: { split: () => which === 0 && gap > 90 && gain() >= 200, iron: () => which === 1 && gap > 90, join: () => which === 2 && gap < 10 },
    solve: { split: go(0, 118, FAR), iron: go(1, 28, FAR), join: go(2, 2, 0) },
    film: {
      split: async (film) => { await film.set(0, 118); await film.set(1, FAR); },
      iron: async (film) => { await film.press('Iron'); await film.set(0, 28); await film.set(1, FAR); },
    },
  };
});
