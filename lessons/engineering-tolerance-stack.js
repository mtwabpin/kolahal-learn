// Plates side by side in a slot. Each is a little off, and the heap below shows how far 1000 sets are off together.
visual('engineering-tolerance-stack', (stage) => {
  // mm. Each plate is 10 mm thick, give or take 0.1. 100 units of the drawing are 1 mm of error, and the plates themselves are drawn in one block.
  const T = 0.1, COUNTS = [4, 9, 16], SETS = 1000, L = 16, ZERO = 172, K = 100;
  let pick = 1, room = 0.06, shown = 0, seed = 5;
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const bell = () => { for (;;) { const v = Math.sqrt(-2 * Math.log(1 - chance())) * Math.cos(TAU * chance()) / 3; if (Math.abs(v) <= 1) return T * v; } };
  const sets = COUNTS.map((n) => Array.from({ length: SETS }, () => Array.from({ length: n }, bell)));
  const sums = sets.map((list) => list.map((s) => s.reduce((a, b) => a + b, 0)));
  const n = () => COUNTS[pick], worst = () => n() * T, root = () => Math.sqrt(n()) * T, stuck = () => sums[pick].filter((v) => v > room + 1e-9).length;
  const X = (v) => ZERO + v * K;

  const svg = stage.svg(360, 290, 'Plates side by side in a slot with a wall that can be moved, and below a heap with the errors of 1000 sets');
  const slot = svg.add('path', { class: 'f heavy' }), plates = Array.from({ length: 16 }, () => svg.add('rect', { y: 42, height: 62, class: 'a', style: 'fill:var(--c);fill-opacity:.35' }));
  const over = svg.add('rect', { y: 42, height: 62, class: 'c solid plain' }), wall = svg.add('path', { class: 'e dashed bold' });
  const halo = svg.add('circle', { cy: 74, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 74, r: 8, class: 'e grip' });
  const BASE = 236, bars = [svg.add('path', { class: 'a solid plain' }), svg.add('path', { class: 'c solid plain' })];
  svg.add('path', { d: `M${L} ${BASE}H352`, class: 'axis' });
  const limits = [svg.add('path', { class: 'd bold' }), svg.add('path', { class: 'f bold' })], words = [svg.add('text', { class: 'd strong end', y: BASE + 20 }, 'root'), svg.add('text', { class: 'f strong', y: BASE + 20 }, 'all at worst')];
  for (const v of [0, 0.5, 1, 1.5]) svg.add('path', { d: `M${X(v)} ${BASE}v4`, class: 'f' });
  for (const v of [0, 0.5, 1, 1.5]) svg.add('text', { x: X(v), y: BASE + 42, class: 'middle' }, v === 1.5 ? '1.5 mm' : say(v));
  function draw() {
    const set = sets[pick][shown], each = (ZERO - L) / n(), sum = sums[pick][shown], w = X(room);
    let x = L;
    plates.forEach((e, i) => { svg.show(e, i < n()); if (i < n()) { const wide = each + set[i] * K; svg.set(e, { x, width: wide }); x += wide; } });
    svg.show(over, sum > room); svg.set(over, { x: w, width: Math.max(0, x - w) });
    svg.set(slot, { d: `M${L - 2} 36V108H${w + 2}V36` });
    svg.set(wall, { d: `M${w + 2} 112V${BASE}` });
    for (const e of [halo, grip]) svg.set(e, { cx: w + 2 });
    const W = 0.04, count = new Map();
    for (const v of sums[pick]) { const b = Math.floor(v / W + 1e-6); count.set(b, (count.get(b) ?? 0) + 1); }
    const tall = Math.max(...count.values()), d = ['', ''];
    for (const [b, c] of count) { const h = Math.max(1.2, 92 * c / tall); d[b * W >= room - 1e-6 ? 1 : 0] += `M${round(X(b * W) + 0.4, 1)} ${BASE}v${-round(h, 1)}h${W * K - 0.8}v${round(h, 1)}Z`; }
    bars.forEach((e, i) => svg.set(e, { d: d[i] || 'M0 0' }));
    limits.forEach((e, i) => svg.set(e, { d: `M${X([root(), worst()][i])} ${BASE - 26}V${BASE}` }));
    svg.set(words[0], { x: X(root()) + 5 }); svg.set(words[1], { x: pick === 2 ? 350 : X(worst()) - 5, class: `f strong ${pick === 2 ? 'end' : ''}` });
  }
  stage.drawn(draw);
  stage.numbers(() => `${stuck()} of 1000 rows don't fit | room ${is(room, 2).replace('= ', '')} mm`);
  const set = (v) => { room = limit(snap(v, 0.02), 0, 1.7); };
  stage.handle({ at: () => [X(room) + 2, 74], way: 'sideways', to: (x) => set((x - 2 - ZERO) / K), axes: [{ label: 'Extra room in the slot', min: 0, max: 1.7, step: 0.02, get: () => room, set, say: (v) => `${round(v, 2)} mm` }] });
  stage.choice({ label: 'Plates', options: COUNTS.map((v) => `${v} plates`), get: () => pick, set: (i) => { pick = i; } });
  stage.buttons([['Another row', () => { shown = (shown + 1) % SETS; }]]);
  const go = (p, v) => () => { pick = p; room = v; stage.update(); }, near = () => stuck() <= 5 && room <= root() + 0.061;
  return {
    checks: { worst: () => !stage.held && pick === 1 && room >= worst() - 1e-6, root: () => !stage.held && pick === 1 && near(), more: () => !stage.held && pick === 2 && near() },
    solve: { worst: go(1, 0.92), root: go(1, 0.3), more: go(2, 0.4) },
    film: { worst: async (f) => { await f.set(0, 0.92); await f.wait(0.3); }, root: async (f) => { await f.set(0, 0.3); await f.wait(0.3); }, more: async (f) => { await f.set(1, 2); await f.set(0, 0.4); await f.wait(0.4); } },
  };
});
