// Melting and boiling: 1 kg of ice gets heat, a finger pulls the point along the curve, and a glass shows what is in it.
visual('physics-ice-to-steam', (stage) => {
  // In kJ for 1 kg: ice from −50 °C, melting, water up to 100 °C, boiling, and steam up to 150 °C.
  const PARTS = [[-50, 0, 105], [0, 0, 335], [0, 100, 420], [100, 100, 2260], [100, 150, 100]];
  const ENDS = PARTS.map((_, i) => PARTS.slice(0, i + 1).reduce((sum, p) => sum + p[2], 0)), ALL = ENDS[4], STEP = 20;
  let heat = 40;
  /** Which part of the way it is in, how far through it, and the temperature. */
  const now = (q = heat) => {
    const i = Math.max(0, ENDS.findIndex((e) => q <= e)), [from, to, all] = PARTS[i], part = (q - ENDS[i] + all) / all;
    return { i, part, t: from + (to - from) * part };
  };

  const W = 360, H = 314, L = 40, R = 345, X = (q) => L + q / ALL * (R - L), Y = (t) => 228 - t * 1.42;
  const svg = stage.svg(W, H, 'The temperature of 1 kg of water while it gets heat, from ice to steam, and a glass with what it is made of');
  for (const t of [-50, 0, 50, 100, 150]) {
    svg.add('line', { x1: L, x2: R, y1: Y(t), y2: Y(t), class: 'grid' });
    svg.add('text', { x: L - 6, y: Y(t) + 4, class: 'end' }, say(t));
  }
  svg.add('text', { x: L + 7, y: Y(150) + 5 }, '°C');
  svg.add('path', { d: `M${L} ${Y(155)}V${Y(-50)}H${R}`, class: 'axis' });
  svg.add('text', { x: R, y: Y(-50) - 7, class: 'end' }, 'heat put in');
  const glass = svg.group(), GX = 188, GW = 104, GB = 216, GT = 110;
  const curve = (from, to) => {
    const stops = [from, ...ENDS.filter((e) => e > from && e < to), to];
    return `M${stops.map((q) => `${X(q).toFixed(1)} ${Y(q === 0 ? -50 : now(q).t).toFixed(1)}`).join('L')}`;
  };
  svg.add('path', { d: curve(0, ALL), class: 'c dashed' });
  const way = svg.add('path', { class: 'c heavy' }), grip = svg.add('circle', { r: 8, class: 'c grip' }), halo = svg.add('circle', { r: 14, class: 'c halo' });
  const CUBES = [[8, 0], [40, 0], [72, 0], [22, 30], [57, 30], [40, 60]];
  function draw() {
    const { i, part, t } = now();
    svg.set(way, { d: curve(0, heat) });
    for (const e of [grip, halo]) svg.set(e, { cx: X(heat), cy: Y(t) });
    glass.clear();
    const ice = i === 0 ? 1 : i === 1 ? 1 - part : 0, steam = i === 3 ? part : i === 4 ? 1 : 0, water = 1 - ice - steam;
    glass.add('path', { d: `M${GX} ${GT}V${GB}H${GX + GW}V${GT}`, class: 'f bold', style: 'fill:var(--card)' });
    // Ice swims: it is lighter than water. 78 units deep is all of it as water.
    const deep = water * 78;
    if (deep > 0.5) glass.add('rect', { x: GX + 2, y: GB - deep - 1, width: GW - 4, height: deep, class: 'a area plain', style: 'fill-opacity:.45' });
    const size = 26 * Math.sqrt(ice);
    if (ice > 0.02) for (const [x, y] of CUBES) glass.add('rect', { x: GX + x + (26 - size) / 2, y: GB - 2 - Math.max(0, deep - 14) - y * Math.sqrt(ice) - size, width: size, height: size, rx: 5, class: 'a area bold', style: 'fill-opacity:.12' });
    // Steam: each dot stands for a part of what has gone into the air.
    for (let k = 0; k < Math.round(steam * 40); k++) {
      const x = GX - 34 + (k * 61.8) % (GW + 68), y = GT + 60 - (k * 23.7) % 78;
      if (y < GB - deep - 6) glass.add('circle', { cx: x, cy: y, r: 3, class: 'a plain solid', style: 'fill-opacity:.6' });
    }
  }
  const what = () => {
    const { i, part } = now(), p = say(Math.round(part * 100));
    return ['ice', `**melting**: ${p}% is water`, 'water', `**boiling**: ${p}% is steam`, 'steam'][i];
  };
  stage.drawn(draw);
  stage.numbers(() => `Heat ${say(heat)} kJ | [c:${exact(now().t, 0) ? '' : '≈ '}${say(now().t, 0)} °C] | ${what()}`);
  const set = (q) => { heat = limit(snap(q, STEP), 0, ALL); };
  stage.handle({
    at: () => [X(heat), Y(now().t)], to: (x) => set((x - L) / (R - L) * ALL),
    axes: [{ label: 'Heat put in', min: 0, max: ALL, step: STEP, get: () => heat, set, say: (q) => `${say(q)} kilojoules` }],
  });
  stage.buttons([['− 20 kJ', () => set(heat - 20)], ['+ 20 kJ', () => set(heat + 20)]]);
  const solve = (q) => () => { set(q); stage.update(); };
  const within = (i, low, high) => { const n = now(); return n.i === i && n.part >= low && n.part <= high; };
  return {
    checks: { melt: () => within(1, 0.35, 0.65), hot: () => within(2, 0.99, 1) || within(3, 0, 0.05), gone: () => now().i === 4 || within(3, 0.999, 1) },
    solve: { melt: solve(280), hot: solve(860), gone: solve(3140) },
  };
});
