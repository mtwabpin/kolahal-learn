// Chance in small valleys: twelve valleys, each with as many mice as a finger fences in. Two versions of a gene, equally good. Each young mouse gets two
// copies drawn from those of its valley. The lines show the share of version A in each valley, for 60 generations.
visual('biology-pool-valleys', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const VALLEYS = 12, LAST = 60, ROWS = 5, COLUMNS = 20, CX = (c) => 24 + 16.4 * c, known = new Map();
  let mice = 50, path = 0, turn = 1;
  /** The share of A in each valley, generation by generation. With a path each copy comes with the chance 1 ÷ mice from the other valleys: on average one mouse in each generation. */
  function run(n = mice, open = path, seed = turn) {
    const key = `${n} ${open} ${seed}`;
    if (known.has(key)) return known.get(key);
    const random = draws(seed * 1000 + n * 7 + open), tracks = Array.from({ length: VALLEYS }, () => [0.5]);
    for (let g = 1; g <= LAST; g++) {
      const now = tracks.map((t) => t[g - 1]), sum = now.reduce((s, v) => s + v, 0);
      tracks.forEach((t, i) => {
        const p = open ? now[i] * (1 - 1 / n) + (sum - now[i]) / (VALLEYS - 1) / n : now[i];
        let count = 0;
        for (let k = 0; k < 2 * n; k++) if (random() < p) count++;
        t.push(count / (2 * n));
      });
    }
    if (known.size > 60) known.clear();
    known.set(key, tracks);
    return tracks;
  }
  const end = (t) => t[LAST], onlyA = (r = run()) => r.filter((t) => end(t) === 1).length, onlyB = (r = run()) => r.filter((t) => end(t) === 0).length, one = () => onlyA() + onlyB();

  const svg = stage.svg(360, 322, 'A fence around mice, and below the share of one version of a gene in twelve valleys over 60 generations');
  const ground = svg.add('rect', { x: 10, y: 8, height: 88, rx: 8, class: 'd area plain' });
  // A mouse from above, one half for each of its two copies.
  const body = (x, y, s) => `M${x} ${y - 6}C${x + 5.5 * s} ${y - 4} ${x + 5.5 * s} ${y + 5} ${x} ${y + 5}Z`, tail = (x, y) => `M${x} ${y + 5}q2 2 0 4`;
  const halves = [1, -1].map((s) => svg.add('path', { class: s > 0 ? 'b solid plain' : 'a solid plain' })), tails = svg.add('path', { class: 'f', style: 'stroke-width:1.1' });
  const fence = svg.add('path', { style: 'stroke:var(--text);stroke-width:2.5;stroke-dasharray:6 4' }), halo = svg.add('circle', { cy: 52, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 52, r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, LAST], y: [0, 1], box: [46, 132, 316, 290], xStep: 20, yStep: 0.5, ySay: (v) => `${round(v * 100, 0)}%` });
  svg.add('text', { x: 46, y: 121, class: 'a' }, 'share of version A in each valley');
  svg.add('text', { x: 316, y: 320, class: 'end' }, 'generation');
  const lines = Array.from({ length: VALLEYS }, () => plot.inside.add('path', { style: 'stroke-width:1.8' })), dots = Array.from({ length: VALLEYS }, () => svg.add('circle', { r: 3.5, style: 'fill:var(--c);stroke:none' }));
  const ends = [svg.add('text', { x: 328, y: plot.top + 5, class: 'a strong' }), svg.add('text', { x: 328, y: plot.bottom + 4, class: 'b strong' })];
  function draw() {
    const columns = mice / ROWS, x = CX(columns - 0.5), places = Array.from({ length: mice }, (_, i) => [CX(Math.floor(i / ROWS)), 19 + 16 * (i % ROWS)]);
    svg.set(ground, { width: x - 10 });
    halves.forEach((h, i) => svg.set(h, { d: places.map(([a, b]) => body(a, b, i ? -1 : 1)).join('') }));
    svg.set(tails, { d: places.map(([a, b]) => tail(a, b)).join('') });
    svg.set(fence, { d: `M${x} 8V96` });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    run().forEach((t, i) => {
      const v = end(t), color = v === 1 ? 'a' : v === 0 ? 'b' : 'f';
      svg.set(lines[i], { class: color, d: t.map((s, g) => `${g ? 'L' : 'M'}${round(plot.X(g), 1)} ${round(plot.Y(s), 1)}`).join('') });
      svg.set(dots[i], { class: color, cx: plot.X(LAST), cy: plot.Y(v) });
    });
    svg.set(ends[0], {}, onlyA() ? `${onlyA()}×` : '');
    svg.set(ends[1], {}, onlyB() ? `${onlyB()}×` : '');
  }
  stage.drawn(draw);
  stage.numbers(() => `**${mice}** mice in each valley | only [a:A] left: ${onlyA()} | only [b:B] left: ${onlyB()} | both: ${VALLEYS - one()}`);
  const set = (v) => { mice = limit(Math.round(v / ROWS) * ROWS, ROWS, ROWS * COLUMNS); };
  stage.handle({ at: () => [CX(mice / ROWS - 0.5), 52], to: (x) => set(((x - 24) / 16.4 + 0.5) * ROWS), way: 'sideways', axes: [{ label: 'Mice in each valley', min: ROWS, max: ROWS * COLUMNS, step: ROWS, get: () => mice, set, say: (v) => `${round(v, 0)} mice` }] });
  stage.choice({ label: 'Between the valleys', options: ['No way across', 'One mouse crosses'], get: () => path, set: (i) => { path = i; } });
  stage.buttons([['Let chance draw again', () => { turn++; }]]);
  const go = (n, p) => () => { mice = n; path = p; stage.update(); };
  return {
    run, numbers: () => [5, 10, 15, 20, 50, 80, 100].map((n) => [n, ...[0, 1].map((p) => { let s = 0; for (let k = 1; k <= 40; k++) { const r = run(n, p, k); s += onlyA(r) + onlyB(r); } return round(s / 40, 2); })]),
    checks: { small: () => !stage.held && !path && mice <= 10 && one() >= 10, large: () => !stage.held && !path && mice >= 50 && one() === 0, path: () => !stage.held && path === 1 && mice <= 10 },
    solve: { small: go(5, 0), large: go(100, 0), path: go(10, 1) },
  };
});
