// A small advantage, many generations: dark and light mice on dark rock. A finger sets how many light ones live for each 100 dark ones, and pulls time along.
// The three areas are mice with two copies of the dark version, with one, and with none.
visual('biology-pool-advantage', (stage) => {
  const LAST = 300, START = 0.01;
  let live = 97, hidden = 0, now = 0, known = [null];
  /** The share of the dark version in each generation. The light mice are those without a dark copy, or, if it takes two, also those with one. */
  function shares() {
    const key = `${live} ${hidden}`;
    if (known[0] === key) return known[1];
    const w = live / 100, list = [START];
    for (let g = 0; g < LAST; g++) { const p = list.at(-1), q = 1 - p, one = hidden ? w : 1, all = p * p + 2 * p * q * one + q * q * w; list.push((p * p + p * q * one) / all); }
    known = [key, list];
    return list;
  }
  const kinds = (p) => [p * p, 2 * p * (1 - p), (1 - p) ** 2], dark = (g = now, list = shares()) => { const [two, one] = kinds(list[g]); return two + (hidden ? 0 : one); };
  const half = () => shares().findIndex((_, g) => dark(g) >= 0.5);

  const svg = stage.svg(360, 326, 'How many light mice live for each 100 dark ones, and below how the mix of mice changes over 300 generations');
  const CX = (v) => 20 + 3.2 * v;
  svg.add('text', { x: 20, y: 14 }, 'of 100 light mice live, for 100 dark ones:');
  const body = (x, y) => `M${x - 10} ${y + 2}C${x - 9} ${y - 10} ${x + 4} ${y - 9} ${x + 6} ${y - 4}C${x + 9} ${y - 4} ${x + 11} ${y} ${x + 13} ${y + 3}C${x + 10} ${y + 6} ${x + 5} ${y + 6} ${x + 3} ${y + 6}H${x - 7}Q${x - 10} ${y + 6} ${x - 10} ${y + 2}Z`, tail = (x, y) => `M${x - 10} ${y + 3}q-5 0 -4 -8`;
  const herd = Array.from({ length: 10 }, (_, i) => svg.add('path', { d: body(CX(10 * i + 5), 40) + tail(CX(10 * i + 5), 40) }));
  const gate = svg.add('line', { y1: 22, y2: 58, class: 'e bold' }), gh = svg.add('circle', { cy: 40, r: 14, class: 'e halo' }), gg = svg.add('circle', { cy: 40, r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, LAST], y: [0, 1], box: [44, 84, 338, 276], xStep: 100, yStep: 0.5, numbers: false });
  // The numbers stand clear of the grip.
  for (const v of [100, 200, 300]) svg.add('text', { x: plot.X(v), y: 306, class: 'middle' }, v);
  svg.add('text', { x: plot.X(0), y: 306, class: 'middle' }, 'generation');
  for (const v of [0.5, 1]) svg.add('text', { x: 38, y: plot.Y(v) + 4, class: 'end' }, `${v * 100}%`);
  const areas = [0, 1, 2].map(() => plot.inside.add('path', { style: 'stroke:none' })), edge = plot.inside.add('path', { style: 'stroke:var(--text);stroke-width:2.5' });
  // Dark mice are dark in each theme.
  const DARK = 'fill:color-mix(in srgb, black 82%, var(--muted))', GRAY = 'fill:color-mix(in srgb, black 42%, var(--muted))';
  const LOOK = { dark: `${DARK};stroke:none`, carry: 'fill:var(--warn);fill-opacity:.7;stroke:none', light: 'fill:var(--warn);fill-opacity:.34;stroke:none' };
  svg.add('line', { x1: plot.left, x2: plot.right, y1: plot.Y(0.5), y2: plot.Y(0.5), class: 'f dashed' });
  const up = svg.add('line', { y1: plot.top, y2: plot.bottom, class: 'e bold' }), th = svg.add('circle', { cy: plot.bottom, r: 14, class: 'e halo' }), tg = svg.add('circle', { cy: plot.bottom, r: 8, class: 'e grip' }), dot = svg.add('circle', { r: 5, class: 'e dot' });
  function draw() {
    const list = shares();
    svg.set(gate, { x1: CX(live), x2: CX(live) });
    for (const c of [gh, gg]) svg.set(c, { cx: CX(live) });
    herd.forEach((m, i) => svg.set(m, { style: 10 * i + 5 <= live ? 'fill:color-mix(in srgb, var(--warn) 35%, var(--card));stroke:var(--warn);stroke-width:1.2' : 'fill:none;stroke:var(--muted);stroke-width:1;stroke-dasharray:2 2;stroke-opacity:.7' }));
    // From below: two copies, one, none. Thirty pieces are enough for a smooth edge.
    const at = Array.from({ length: 61 }, (_, i) => i * LAST / 60), heights = at.map((g) => { const [two, one] = kinds(list[g]); return [0, two, two + one, 1]; });
    areas.forEach((a, k) => svg.set(a, { d: `M${at.map((g, i) => `${round(plot.X(g), 1)} ${round(plot.Y(heights[i][k + 1]), 1)}`).join('L')}L${at.map((g, i) => `${round(plot.X(g), 1)} ${round(plot.Y(heights[i][k]), 1)}`).reverse().join('L')}Z`, style: [LOOK.dark, hidden ? LOOK.carry : `${GRAY};stroke:none`, LOOK.light][k] }));
    svg.set(edge, { d: `M${at.map((g) => `${round(plot.X(g), 1)} ${round(plot.Y(dark(g)), 1)}`).join('L')}` });
    const x = plot.X(now);
    svg.set(up, { x1: x, x2: x });
    for (const c of [th, tg]) svg.set(c, { cx: x });
    svg.set(dot, { cx: x, cy: plot.Y(dark()) });
  }
  stage.drawn(draw);
  stage.numbers(() => `**${live}** of 100 live | generation **${now}** | dark mice ${dark() > 0 && dark() < 0.001 ? 'below 0.1' : round(dark() * 100, 1)}% | dark version ${round(shares()[now] * 100, 1)}%`);
  const setLive = (v) => { live = limit(Math.round(v), 50, 100); }, setNow = (v) => { now = limit(Math.round(v), 0, LAST); };
  stage.handle({ at: () => [CX(live), 40], to: (x) => setLive((x - 20) / 3.2), way: 'sideways', axes: [{ label: 'Light mice that live, for 100 dark ones', min: 50, max: 100, step: 1, get: () => live, set: setLive }] });
  stage.handle({ at: () => [plot.X(now), plot.bottom], to: (x) => setNow(plot.xAt(x)), way: 'sideways', axes: [{ label: 'Generation', min: 0, max: LAST, step: 1, get: () => now, set: setNow, say: (v) => `generation ${round(v, 0)}, ${round(dark(Math.round(v)) * 100, 0)}% dark mice` }] });
  stage.choice({ label: 'When a mouse is dark', options: ['Dark with one copy', 'Dark with two'], get: () => hidden, set: (i) => { hidden = i; } });
  const near = () => half() > 0 && Math.abs(now - half()) <= 6, go = (l, h, n) => () => { live = l; hidden = h; now = n ?? half(); stage.update(); };
  const whole = (l, h) => { const was = [live, hidden]; [live, hidden] = [l, h]; const r = [half(), round(dark(300) * 100, 2), round(shares()[300] * 100, 2)]; [live, hidden] = was; return r; };
  return {
    numbers: () => [[90, 0], [95, 0], [97, 0], [98, 0], [99, 0], [90, 1], [50, 1], [60, 1]].map(([l, h]) => [l, h, ...whole(l, h)]),
    checks: {
      tenth: () => !stage.held && !hidden && live >= 89 && live <= 91 && near(),
      less: () => !stage.held && !hidden && live >= 94 && live <= 96 && near(),
      hidden: () => !stage.held && hidden === 1 && live >= 85 && now >= 290,
    },
    solve: { tenth: go(90, 0), less: go(95, 0), hidden: go(90, 1, LAST) },
  };
});
