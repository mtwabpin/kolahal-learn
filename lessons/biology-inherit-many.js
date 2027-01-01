// A trait that three genes make together: the color of wheat. A finger sets the two versions of each gene in both parents, and the offspring, a real draw of 800
// plants, stand in a row by the color of their grains. An uneven field blurs the steps into a bell.
visual('biology-inherit-many', (stage) => {
  const GENES = 3, MOST = 2 * GENES, GRAINS = 800;
  const parents = [[0, 0, 0], [2, 2, 2]]; // for each gene, how many of its two versions add color
  let field = 0, sown = 4;

  // ---- The draw ----

  const pass = (two, u) => (two === 1 ? (u < 0.5 ? 1 : 0) : two / 2);
  /** The color of each grain: how many versions that add color it got, and what its place in the field adds or takes. */
  function draws() {
    let s = (sown * 48271 + 99) >>> 0;
    const next = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return Array.from({ length: GRAINS }, () => {
      let sum = 0;
      for (let g = 0; g < GENES; g++) for (const p of parents) sum += pass(p[g], next());
      const bell = Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(TAU * next());
      return [sum, sum + bell * field];
    });
  }
  const shade = (p) => p.reduce((a, b) => a + b, 0);

  const W = 360, H = 326, ROWS = [20, 79, 138], LEFT = [104, 284], STEP = 26, BASE = 298, TOP = 184, WIDE = 42, BIN = 1 / 3;
  const svg = stage.svg(W, H, 'Two wheat plants with three pairs of genes each, and their grains, sorted by color');
  const tone = (v) => `color-mix(in srgb, #8b2c1a ${round(limit(v / MOST, 0, 1) * 100)}%, #f2e3c4)`;
  const X = (v) => W / 2 + (v - MOST / 2) * WIDE;
  const all = svg.group();
  const grain = (x, y, size, v) => {
    all.add('path', { d: `M${x - size} ${y}C${x - size} ${y - size * 0.62} ${x + size * 0.6} ${y - size * 0.75} ${x + size} ${y}C${x + size * 0.6} ${y + size * 0.75} ${x - size} ${y + size * 0.62} ${x - size} ${y}Z`, style: `fill:${tone(v)};stroke:var(--text);stroke-width:1.3` });
    all.add('path', { d: `M${x - size * 0.72} ${y}H${x + size * 0.72}`, style: 'stroke:var(--text);stroke-width:1;stroke-opacity:.55' });
  };
  function draw() {
    all.clear();
    parents.forEach((p, i) => {
      const x0 = LEFT[i] - 66;
      grain(x0 - 6, 79, 22, shade(p));
      all.add('text', { x: x0 - 6, y: 116, class: 'middle' }, `${shade(p)} of ${MOST}`);
      ROWS.forEach((y, g) => {
        // The pair of versions, and the track with three places: none, one, both.
        all.add('path', { d: `M${LEFT[i]} ${y}H${LEFT[i] + 2 * STEP}`, class: 'f', style: 'stroke-width:10;stroke-opacity:.22' });
        for (let k = 0; k < 2; k++) all.add('circle', { cx: LEFT[i] - 36 + k * 15, cy: y, r: 6, style: `fill:${k < p[g] ? tone(MOST) : tone(0)};stroke:var(--text);stroke-width:1.2` });
        const x = LEFT[i] + p[g] * STEP;
        all.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
        all.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
      });
    });
    // The grains, in thirds of a step, as high as there are many.
    const list = draws(), bins = new Map(), low = -1, lowBin = Math.round(low / BIN);
    for (const [, v] of list) { const b = limit(Math.round(v / BIN), lowBin, Math.round((MOST + 1) / BIN)); bins.set(b, (bins.get(b) ?? 0) + 1); }
    const most = Math.max(...bins.values(), 1), high = BASE - TOP - 16, scale = high / Math.max(most, 90), steps = field < 0.05;
    for (const [b, n] of bins) { const w = steps ? WIDE * 0.72 : WIDE * BIN, x = X(b * BIN); all.add('rect', { x: x - w / 2, y: BASE - n * scale, width: w, height: n * scale, style: `fill:${tone(b * BIN)};stroke:var(--text);stroke-width:${steps ? 1.2 : 0.8}` }); if (steps) all.add('text', { x, y: BASE - n * scale - 5, class: 'middle' }, String(n)); }
    all.add('path', { d: `M6 ${BASE}H354`, class: 'axis' });
    for (let k = 0; k <= MOST; k++) grain(X(k), BASE + 13, 10, k);
  }
  stage.drawn(draw);
  stage.numbers(() => { const list = draws(), kinds = new Set(list.map(([s]) => s)).size; return `${GRAINS} offspring | ${field > 0.05 ? 'each a little lighter or darker by its place' : `**${kinds}** ${kinds === 1 ? 'color' : 'colors'}`}`; });
  for (const [i, p] of parents.entries()) ROWS.forEach((y, g) => stage.handle({
    at: () => [LEFT[i] + p[g] * STEP, y], way: 'sideways', to: (x) => { p[g] = limit(Math.round((x - LEFT[i]) / STEP), 0, 2); },
    axes: [{ label: `${i ? 'Right' : 'Left'} plant, gene ${g + 1}: versions that add color`, min: 0, max: 2, step: 1, get: () => p[g], set: (v) => { p[g] = Math.round(v); } }],
  }));
  stage.slider({ label: 'How uneven the field is', color: 'd', min: 0, max: 1, step: 0.1, get: () => field, set: (v) => { field = v; }, say: (v) => (v ? say(v, 1) : 'even') });
  stage.buttons([['Sow again', () => { sown++; }]]);
  const same = (p) => p.every((v) => v !== 1), mixed = () => parents.flat().every((v) => v === 1);
  const go = (a, b, f) => () => { a.forEach((v, g) => { parents[0][g] = v; }); b.forEach((v, g) => { parents[1][g] = v; }); field = f; stage.update(); };
  return {
    checks: { alike: () => !stage.held && parents.every(same) && shade(parents[0]) === shade(parents[1]), wide: () => !stage.held && mixed(), bell: () => !stage.held && mixed() && field >= 0.6 },
    solve: { alike: go([2, 2, 0], [2, 2, 0], 0), wide: go([1, 1, 1], [1, 1, 1], 0), bell: go([1, 1, 1], [1, 1, 1], 0.7) },
  };
});
