// The air of a far planet, read from starlight: the finger goes through the colors of infrared, and where a gas takes up the light the planet looks a little larger.
visual('earth-worlds-air', (stage) => {
  // Where each gas takes up infrared light, in micrometers: the middle of its strong bands, how wide and how strong. The places are the real ones, widths and strengths are only drawn.
  const GASES = { water: ['a', [[1.4, 0.07, 0.45], [1.9, 0.09, 0.55], [2.7, 0.17, 0.8]]], 'carbon dioxide': ['c', [[2.0, 0.05, 0.25], [2.7, 0.08, 0.5], [4.3, 0.13, 1]]], methane: ['d', [[1.7, 0.06, 0.4], [2.3, 0.11, 0.6], [3.3, 0.17, 1]]] };
  const PLANETS = [['Planet 1', { water: 0.6, 'carbon dioxide': 1 }], ['Planet 2', { methane: 1, water: 0.35 }], ['Planet 3', {}]];
  const LOW = 1, HIGH = 5, N = 100;
  let which = 0, at = 0, seen = new Set([0]);
  const wave = (k) => LOW + (HIGH - LOW) * k / N;
  /** How much of the light in the air is taken up, 0 to 1. */
  const taken = (w, mixed = PLANETS[which][1]) => 0.06 + 0.9 * (1 - Object.entries(mixed).reduce((left, [g, much]) => GASES[g][1].reduce((l, [m, wide, s]) => l * (1 - 0.97 * much * s * Math.exp(-(((w - m) / wide) ** 2) / 2)), left), 1));

  const W = 360, H = 322, CX = 180, CY = 78;
  const svg = stage.svg(W, H, 'A dark planet with a ring of air in front of its star. Below, how much light it blocks at each wavelength, and where three gases take up light');
  const cut = svg.add('clipPath', { id: 'worlds-air-clip' });
  cut.append(svg.add('rect', { width: W, height: 158, rx: 14 }));
  const face = svg.group({ 'clip-path': 'url(#worlds-air-clip)' });
  face.add('rect', { width: W, height: 158, style: 'fill:#ffd98a;stroke:none' });
  const STRIPE = ['#ffe2a6', '#ffd07a'];
  for (let k = 0; k < 6; k++) face.add('path', { d: `M0 ${18 + k * 26}q90 ${k % 2 ? 12 : -12} 180 0t180 0`, style: `stroke:${STRIPE[k % 2]};stroke-width:9` });
  const R = 46, AIR = 20, ring = svg.add('circle', { cx: CX, cy: CY, r: R + AIR / 2, style: 'stroke-width:20' });
  svg.add('circle', { cx: CX, cy: CY, r: R, style: 'fill:#14172e;stroke:none' });
  const looks = svg.add('circle', { cx: CX, cy: CY, style: 'stroke:#14172e;stroke-width:2;stroke-dasharray:4 4' });
  const DARK = 'fill:#4a2f07;stroke:none;font-weight:600';
  svg.add('text', { x: 12, y: 22, style: DARK }, 'star');
  svg.add('text', { x: CX, y: CY + 5, class: 'middle', style: 'fill:#dfe3f5;stroke:none' }, 'planet');
  svg.add('text', { x: 262, y: 74, style: DARK }, 'air'); svg.add('path', { d: 'M258 70L242 72', style: 'stroke:#4a2f07;stroke-width:1.5' });
  const plot = stage.plot({ svg, x: [LOW, HIGH], y: [0, 1.05], box: [70, 182, 344, 250], xStep: 1, yStep: 10, numbers: false });
  svg.add('text', { x: 70, y: 176 }, 'light taken away');
  for (const v of [1, 2, 3, 4, 5]) svg.add('text', { x: limit(plot.X(v), 24, 332), y: 318, class: 'middle' }, v === 5 ? '5 µm' : String(v));
  // The bands of each gas, as in a book: a row for each.
  Object.entries(GASES).forEach(([, [c, bands]], k) => { for (const [m, wide] of bands) svg.add('rect', { x: plot.X(m - wide * 1.3), y: 257 + k * 16, width: plot.X(m + wide * 1.3) - plot.X(m - wide * 1.3), height: 10, rx: 4, class: `${c} solid` }); });
  for (const [n, x, k, c] of [['water', 54, 0, 'a end'], ['CO₂', 54, 1, 'c end'], ['methane', 54, 2, 'd end']]) svg.add('text', { x, y: 266.5 + k * 16, class: c }, n);
  const line = svg.add('path', { class: 'f' }), trace = plot.inside.add('path', { class: 'e bold' });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  function draw() {
    const w = wave(at), t = taken(w), x = plot.X(w), y = plot.Y(t);
    svg.set(ring, { style: `stroke:#14172e;stroke-width:${AIR};stroke-opacity:${0.1 + 0.85 * t}` });
    svg.set(looks, { r: R + AIR * t });
    let d = '', pen = 'M';
    for (let k = 0; k <= N; k++) { if (!seen.has(k)) { pen = 'M'; continue; } d += `${pen}${plot.X(wave(k)).toFixed(1)} ${plot.Y(taken(wave(k))).toFixed(1)}`; pen = 'L'; }
    svg.set(trace, { d });
    svg.set(line, { d: `M${x} ${y + 8}V302` });
    for (const g of grip) svg.set(g, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => { const t = taken(wave(at)); return `at **${say(wave(at), 2)} µm** | the air lets ${t < 0.15 ? 'nearly all light through' : t < 0.5 ? 'some of the light through' : 'little light through'}`; });
  const put = (k) => { const to = limit(Math.round(k), 0, N), s = Math.sign(to - at) || 1; for (let i = at; ; i += s) { seen.add(i); if (i === to) break; } at = to; };
  stage.handle({
    at: () => [plot.X(wave(at)), plot.Y(taken(wave(at)))], way: 'sideways', to: (x) => put((plot.xAt(x) - LOW) / (HIGH - LOW) * N),
    axes: [{ label: 'Wavelength', min: 0, max: N, step: 1, get: () => at, set: put, say: () => `${say(wave(at), 2)} micrometers` }],
  });
  stage.choice({ label: 'Planet', options: PLANETS.map((p) => p[0]), get: () => which, set: (k) => { if (k === which) return; which = k; seen = new Set([at]); } });
  const near = (k, m) => which === k && Math.abs(wave(at) - m) < 0.1 && !stage.held;
  const solve = (k, w) => () => { if (which !== k) { which = k; seen = new Set([at]); } put((w - LOW) / (HIGH - LOW) * N); stage.update(); };
  const all = () => { let n = 0; for (let k = 5; k <= 95; k++) n += seen.has(k); return n === 91; };
  return {
    checks: { one: () => near(0, 4.3), two: () => near(1, 3.3), three: () => which === 2 && all() && !stage.held },
    solve: { one: solve(0, 4.3), two: solve(1, 3.3), three: () => { solve(2, 1)(); put(N); stage.update(); } },
    film: {
      three: async (film) => { await film.press('Planet 3', 0.3); await film.set(0, 0); await film.set(0, N); },
    },
  };
});
