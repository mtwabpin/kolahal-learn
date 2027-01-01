// How many of all ways have a share near one half in the left part of a box. The hill is the exact binomial one; a finger pulls a band around its middle.
visual('physics-many-middle-wins', (stage) => {
  const SIZES = [100, 400, 10000], W = 360, H = 306, DOTS = 60;
  let which = 0, band = 20;
  const n = () => SIZES[which];
  // ---- The numbers ----
  const logs = [0]; // the logarithm of k!
  for (let k = 1; k <= 10000; k++) logs.push(logs[k - 1] + Math.log(k));
  const ways = (k) => logs[n()] - logs[k] - logs[n() - k]; // ln of how many ways have k on the left
  const height = (k) => Math.exp(ways(k) - ways(n() / 2));
  /** The part of all 2^n ways with a share on the left within the band. */
  const inside = (b = band) => { const far = Math.floor(b / 100 * n() + 1e-6); let sum = 0; for (let k = Math.max(0, n() / 2 - far); k <= Math.min(n(), n() / 2 + far); k++) sum += Math.exp(ways(k) - n() * Math.LN2); return Math.min(1, sum); };
  // Moments by chance: for each, the same number between 0 and 1 is used for every size, so that only the size changes.
  let seed = 11;
  const chance = () => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const draws = Array.from({ length: DOTS }, () => chance());
  const moments = SIZES.map((size) => { const own = which; which = SIZES.indexOf(size); const sorted = draws.map((u, i) => [u, i]).sort((a, b) => a[0] - b[0]), out = []; let sum = 0, k = 0; for (const [u, i] of sorted) { while (sum + Math.exp(ways(k) - size * Math.LN2) < u) sum += Math.exp(ways(k++) - size * Math.LN2); out[i] = k / size * 100; } which = own; return out; });
  const hits = () => moments[which].filter((m) => Math.abs(m - 50) <= band + 1e-6).length;

  const svg = stage.svg(W, H, 'A hill over the share of atoms in the left half of a box, with a band around one half, and below it 60 moments as dots');
  const plot = stage.plot({ svg, x: [0, 100], y: [0, 1.06], box: [18, 10, 342, 178], xStep: 25, yStep: 2, numbers: false, grid: false });
  const shade = plot.inside.add('rect', { y: 10, height: 168, class: 'd area plain', style: 'fill-opacity:.2' }), hill = plot.points([[0, 0], [100, 0]], 'a bold'), fill = plot.inside.add('path', { class: 'a area plain' });
  const edges = [0, 1].map(() => svg.add('line', { y1: 10, y2: 256, class: 'd bold' }));
  for (const v of [0, 25, 50, 75, 100]) { svg.add('line', { x1: plot.X(v), x2: plot.X(v), y1: 178, y2: 183, class: 'axis' }); svg.add('text', { x: plot.X(v) + (v === 0 ? 8 : v === 100 ? -12 : 0), y: 276, class: 'middle' }, `${v}%`); }
  svg.add('text', { x: 180, y: 297, class: 'middle' }, 'share of the atoms in the left half');
  svg.add('text', { x: 20, y: 22 }, 'how many ways');
  svg.add('text', { x: 20, y: 200 }, '60 moments');
  const dots = draws.map(() => svg.add('circle', { r: 3.2 })), halo = svg.add('circle', { cy: 96, r: 14, class: 'd halo' }), grip = svg.add('circle', { cy: 96, r: 8, class: 'd grip' });
  stage.drawn(() => {
    const size = n(), spread = Math.sqrt(size) / 2, from = Math.max(0, Math.floor(size / 2 - 5 * spread)), to = Math.min(size, size - from), by = Math.max(1, Math.round((to - from) / 120)), list = [[0, 0]];
    for (let k = from; k <= to; k += by) list.push([k / size * 100, height(k)]);
    if ((size / 2 - from) % by) list.push([50, 1]);
    list.push([100, 0]);
    list.sort((a, b) => a[0] - b[0]);
    hill.redo(list);
    svg.set(fill, { d: `M${list.map(([x, y]) => `${plot.X(x).toFixed(1)} ${plot.Y(y).toFixed(1)}`).join('L')}Z` });
    const [l, r] = [plot.X(50 - band), plot.X(50 + band)];
    svg.set(shade, { x: l, width: r - l });
    svg.set(edges[0], { x1: l, x2: l }); svg.set(edges[1], { x1: r, x2: r });
    moments[which].forEach((m, i) => svg.set(dots[i], { cx: plot.X(m), cy: 209 + (i % 6) * 8.4, class: `${Math.abs(m - 50) <= band + 1e-6 ? 'd' : 'c'} solid plain` }));
    for (const e of [halo, grip]) svg.set(e, { cx: r });
  });
  const percent = (p) => p > 0.9995 ? 'more than 99.9%' : `${say(p * 100, p > 0.99 ? 1 : 0)}%`;
  stage.numbers(() => `[d:band:] 50% ± ${say(band, 1)}% | **${percent(inside())}** of all ways | ${hits()} of 60 moments`);
  const set = (v) => { band = limit(snap(v, 0.5), 0.5, 22); };
  stage.handle({ at: () => [plot.X(50 + band), 96], way: 'sideways', to: (x) => set(plot.xAt(x) - 50), axes: [{ label: 'Half the width of the band, in percent', min: 0.5, max: 22, step: 0.5, get: () => band, set, say: (v) => `${v} percent to each side` }] });
  stage.choice({ label: 'How many atoms', options: ['100 atoms', '400', '10\u00a0000'], get: () => which, set: (v) => { which = v; } });
  const fits = (w, goal) => () => !stage.held && which === w && inside() >= 0.95 && band <= goal + 1, go = (w, goal) => () => { which = w; band = goal; stage.update(); };
  return { checks: { hundred: fits(0, 10), more: fits(1, 5), many: fits(2, 1) }, solve: { hundred: go(0, 10), more: go(1, 5), many: go(2, 1) } };
});
