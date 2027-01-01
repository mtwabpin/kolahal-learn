// A planet in front of its star: the finger pulls it across, and the light that is left is written down below. A large planet takes 1% away, the Earth almost nothing, and most orbits miss the star.
visual('earth-worlds-dip', (stage) => {
  const PLANETS = [['Jupiter', 71492, 'c'], ['Neptune', 24764, 'a'], ['Earth', 6378, 'd']], SUN = 695700; // radii at the equator, in km
  const W = 360, H = 312, CX = 180, CY = 92, R = 58, END = 130, STEP = 2, N = END / STEP * 2 + 1;
  let which = 0, x = -END, high = 0, seen = new Array(N).fill(null);
  const size = () => PLANETS[which][1] / SUN;
  // The middle of the Sun's disc is brighter than its rim. The usual simple rule for that, with 0.6: 1 − 0.6 (1 − √(1 − r²)).
  const shine = (r) => (r < 1 ? 1 - 0.6 * (1 - Math.sqrt(1 - r * r)) : 0), ALL = Math.PI * (1 - 0.6 / 3);
  /** The light that is left with the planet at a, b (in radii of the star): what its disc covers is added up in small pieces. */
  function light(a, b) {
    const p = size();
    if (Math.hypot(a, b) > 1 + p) return 1;
    let lost = 0;
    for (let i = 0; i < 12; i++) { const r = p * (i + 0.5) / 12; for (let k = 0; k < 24; k++) { const w = k / 24 * TAU; lost += shine(Math.hypot(a + r * Math.cos(w), b + r * Math.sin(w))) * r * (p / 12) * (TAU / 24); } }
    return 1 - lost / ALL;
  }
  const now = () => light(x / R, high);

  const svg = stage.svg(W, H, 'A star with a planet beside it, and below a chart of the light that arrives');
  const defs = svg.add('radialGradient', { id: 'worlds-dip-sun' }), SVGS = 'http://www.w3.org/2000/svg';
  for (const [o, c] of [[0, '#fff1c4'], [0.6, '#ffd873'], [0.9, '#f5ad3e'], [1, '#dd8a2b']]) { const s = document.createElementNS(SVGS, 'stop'); s.setAttribute('offset', o); s.setAttribute('stop-color', c); defs.append(s); }
  svg.add('rect', { width: W, height: 172, rx: 14, style: 'fill:#0d1024;stroke:none' });
  for (let k = 1; k < 34; k++) svg.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * 168, r: 0.5 + (k * 0.41) % 1 * 0.8, style: 'fill:#fff;fill-opacity:.45;stroke:none' });
  svg.add('circle', { cx: CX, cy: CY, r: R, style: 'fill:url(#worlds-dip-sun);stroke:none' });
  const way = svg.add('path', { style: 'stroke:#fff;stroke-opacity:.55;stroke-dasharray:3 5' });
  const halo = svg.add('circle', { r: 14, style: 'stroke:#fff;stroke-width:1.5' }), rim = svg.add('circle', { style: 'stroke:#fff;stroke-opacity:.7;stroke-width:1' }), ball = svg.add('circle', { style: 'fill:#05060f;stroke:none' });
  const plot = stage.plot({ svg, x: [0, 2 * END], y: [98.5, 100.2], box: [50, 192, 310, 290], xStep: 1000, yStep: 0.5, numbers: false });
  for (const v of [99, 99.5, 100]) svg.add('text', { x: 40, y: plot.Y(v) + 4, class: 'end' }, `${v}%`);
  svg.add('text', { x: 50, y: 188 }, 'light of the star'); svg.add('text', { x: 310, y: 308, class: 'end' }, 'time');
  const trace = plot.inside.add('path', { class: 'b bold' }), dot = svg.add('circle', { r: 5, class: 'b solid' });
  function draw() {
    const px = CX + x, py = CY - high * R, p = size() * R;
    svg.set(way, { d: `M${CX - END - 30} ${py}H${CX + END + 30}` });
    svg.set(halo, { cx: px, cy: py }); svg.set(ball, { cx: px, cy: py, r: Math.max(p, 0.8) }); svg.set(rim, { cx: px, cy: py, r: Math.max(p, 0.8) + 0.5 });
    let d = '', pen = 'M';
    seen.forEach((v, k) => { if (v === null) pen = 'M'; else { d += `${pen}${plot.X(k * STEP).toFixed(1)} ${plot.Y(v * 100).toFixed(1)}`; pen = 'L'; } });
    svg.set(trace, { d });
    svg.set(dot, { cx: plot.X(x + END), cy: plot.Y(now() * 100) });
  }
  const bin = (v) => Math.round((v + END) / STEP);
  /** Pulls the planet to [v], and writes down the light at each place that it passes. */
  function put(v) {
    const a = bin(x), b = bin(limit(v, -END, END)), s = Math.sign(b - a) || 1;
    for (let k = a; ; k += s) { seen[k] = light((k * STEP - END) / R, high); if (k === b) break; }
    x = b * STEP - END;
  }
  const clean = () => { seen = new Array(N).fill(null); seen[bin(x)] = now(); };
  clean();
  stage.drawn(draw);
  stage.numbers(() => { const v = now() * 100; return `light ${v > 99.99999 ? '100%' : `≈ ${say(v, which === 2 ? 3 : 2)}%`} | the planet takes ${v > 99.99999 ? 'nothing' : `≈ ${say(100 - v, which === 2 ? 3 : 2)}%`} away`; });
  stage.handle({
    at: () => [CX + x, CY - high * R], way: 'sideways', to: (px) => put(px - CX),
    axes: [{ label: 'The planet on its way', min: -END, max: END, step: STEP, get: () => x, set: put, say: (v) => (Math.hypot(v / R, high) < 1 ? 'in front of the star' : 'beside the star') }],
  });
  stage.choice({ label: 'Planet', options: PLANETS.map((p) => p[0]), get: () => which, set: (k) => { if (k === which) return; which = k; clean(); } });
  stage.slider({ label: 'how high the orbit lies', min: 0, max: 1.2, step: 0.05, get: () => high, set: (v) => { if (v === high) return; high = round(v, 2); clean(); }, say: (v) => (v ? `${say(v, 2)} × the star's radius` : 'through the middle') });
  /** Whether the planet has been pulled all the way over, and what the star lost at most. */
  const through = () => seen.slice(bin(-76), bin(76) + 1).every((v) => v !== null), depth = () => 1 - Math.min(...seen.filter((v) => v !== null));
  const solve = (k, h) => () => { which = k; high = h; clean(); put(x < 0 ? END : -END); if (!through()) put(-x); stage.update(); };
  const over = (film, k, h) => film.move([CX + x, CY - h * R], [CX + (x < 0 ? 112 : -112), CY - h * R], 2.4);
  return {
    checks: { dip: () => which === 0 && through() && depth() > 0.009 && !stage.held, earth: () => which === 2 && through() && depth() > 0.00005 && !stage.held, miss: () => through() && depth() < 1e-9 && !stage.held },
    solve: { dip: solve(0, 0), earth: solve(2, 0), miss: solve(0, 1.2) },
    film: {
      dip: async (film) => { await over(film, 0, 0); },
      earth: async (film) => { await film.press('Earth', 0.4); await over(film, 2, 0); },
      miss: async (film) => { await film.set(2, 1.15); await over(film, which, high); },
    },
  };
});
