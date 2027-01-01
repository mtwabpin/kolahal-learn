// A star of 15 Suns, cut open. The finger makes its center hotter: one ash after another catches fire and becomes the next fuel, until there is iron. Then it flies apart.
visual('earth-star-shells', (stage) => {
  // Center temperature in million K and how long the fuel lasts: S. Woosley and H.-T. Janka (2005), table 1, for a star of 15 Suns.
  const BURN = [[35, 'hydrogen', '11 million years'], [180, 'helium', '2 million years'], [810, 'carbon', '2000 years'], [1600, 'neon', '9 months'], [1900, 'oxygen', '2.6 years'], [3300, 'silicon', '18 days']];
  const LAST = 7100, LOW = 35, HIGH = 10000;
  // The shells from outside in: name, color, outer radius when it is fully grown. The one with number k grows while fuel k−1 burns in the center.
  const SHELLS = [['H', '#5b76b8', 128], ['He', '#c9a84a', 106], ['C, O', '#4f9a86', 85], ['O, Ne', '#8c6bb5', 65], ['O, Mg', '#b4688c', 51], ['Si, S', '#c77a4a', 37], ['Fe', '#9aa3b2', 22]];
  const W = 360, H = 300, CX = 146, CY = 150, BAR = 318, TOP = 46, BOTTOM = 270;
  let t = LOW, burst = 0;
  const Y = (v) => BOTTOM - Math.log(v / LOW) / Math.log(HIGH / LOW) * (BOTTOM - TOP), over = () => t >= LAST;
  const burning = () => BURN.reduce((n, b, k) => (t >= b[0] * 0.999 ? k : n), 0);
  /** How far shell [k] has grown, 0 to 1. */
  const grown = (k) => { if (!k) return 1; const a = BURN[k - 1][0], b = BURN[k]?.[0] ?? LAST; return limit(0.25 * (t >= a * 0.999) + Math.log(t / a) / Math.log(b / a) * 1.2, 0, 1); };

  const svg = stage.svg(W, H, 'A star cut open, with shells of different elements, and a thermometer for its center');
  const cut = svg.add('clipPath', { id: 'star-shells-clip' });
  cut.append(svg.add('rect', { width: W, height: H, rx: 14 }));
  const scene = svg.group({ 'clip-path': 'url(#star-shells-clip)' });
  scene.add('rect', { width: W, height: H, style: 'fill:#0d1024;stroke:none' });
  for (let k = 1; k < 40; k++) scene.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * H, r: 0.5 + (k * 0.41) % 1 * 0.8, style: 'fill:#fff;fill-opacity:.45;stroke:none' });
  const rings = SHELLS.map(([, c]) => scene.add('circle', { cx: CX, cy: CY, style: `fill:${c};stroke:#0d1024;stroke-width:1.5` })), fire = scene.add('circle', { cx: CX, cy: CY, style: 'stroke:#fff0b8;stroke-width:3' });
  const NAME = 'fill:#fff;stroke:none;font-weight:600;font-size:12px', names = SHELLS.map(([n]) => scene.add('text', { class: 'middle', style: NAME }, n));
  // After the burst: atoms of each shell on their way, the outer ones ahead.
  const dust = SHELLS.map(([, c], k) => scene.add('path', { style: `stroke:${c};stroke-width:${k ? 6 : 5};stroke-linecap:round` }));
  const PARTS = SHELLS.map((_, k) => Array.from({ length: 46 - 4 * k }, (_, i) => [i * 2.39996 + k, 0.72 + ((i * 0.754878 + k * 0.3) % 1) * 0.5]));
  const rest = scene.add('circle', { cx: CX, cy: CY, r: 2.5, style: 'fill:#cfe0ff;stroke:none' });
  // The thermometer.
  scene.add('path', { d: `M${BAR} ${TOP - 4}V${BOTTOM}`, style: 'stroke:#fff;stroke-opacity:.25;stroke-width:8;stroke-linecap:round' });
  const warm = scene.add('path', { style: 'stroke:#ff9a5c;stroke-width:8;stroke-linecap:round' });
  for (const [v] of [...BURN, [LAST]]) scene.add('path', { d: `M${BAR - 17} ${Y(v)}h7`, style: 'stroke:#fff;stroke-width:2;stroke-opacity:.8' });
  scene.add('text', { x: BAR + 30, y: 20, class: 'end', style: 'fill:#c9cee6;stroke:none' }, 'center');
  const grip = [scene.add('circle', { cx: BAR, r: 14, style: 'stroke:#fff;stroke-opacity:.7;stroke-width:1.5' }), scene.add('circle', { cx: BAR, r: 8, style: 'fill:#ff9a5c;stroke:#fff;stroke-width:2' })];

  function draw() {
    const now = burning(), out = over(), r = SHELLS.map(([, , most], k) => most * grown(k));
    rings.forEach((e, k) => { svg.show(e, !out && r[k] > 0); svg.set(e, { r: r[k] }); });
    svg.show(fire, !out); svg.set(fire, { r: Math.max(3, r[now + 1]) });
    names.forEach((e, k) => {
      if (out) { const far = r0(k) + 12, a = -2.5 + k * 0.52; svg.show(e, burst > 0.9 && k !== 3 && k !== 4); svg.set(e, { x: CX + far * Math.cos(a), y: CY + far * Math.sin(a) + 4 }); return; }
      const inner = r[k + 1] ?? 0, high = r[k] - inner;
      svg.show(e, k === SHELLS.length - 1 ? r[k] > 13 : high > 12.5);
      svg.set(e, { x: CX, y: k === SHELLS.length - 1 || inner === 0 ? CY + 4.5 : CY - (r[k] + inner) / 2 + 4.5 });
    });
    dust.forEach((e, k) => { svg.show(e, out); if (out) svg.set(e, { d: PARTS[k].map(([a, far]) => { const d = far * r0(k) * (0.35 + 0.65 * burst); return `M${(CX + d * Math.cos(a)).toFixed(1)} ${(CY + d * Math.sin(a)).toFixed(1)}h.01`; }).join('') }); });
    svg.show(rest, out);
    svg.set(warm, { d: `M${BAR} ${BOTTOM}V${Y(t)}` });
    for (const g of grip) svg.set(g, { cy: Y(t) });
  }
  /** Where the atoms of a shell are in the end: the outer shells fly ahead. */
  const r0 = (k) => 138 - k * 17;
  stage.drawn(draw);
  const heat = () => (t >= 1000 ? `${say(t / 1000, 1)} billion K` : `${say(Number(t.toPrecision(2)), 0)} million K`);
  stage.numbers(() => (over() ? '**The star has burst** | its atoms fly out into space' : `center ≈ ${heat()} | burns **${BURN[burning()][1]}** | for ≈ ${BURN[burning()][2]}`));
  const motion = stage.motion((dt) => { burst = Math.min(1, burst + dt / 1.4); if (burst >= 1) motion.rest(); stage.update(); }, { go: false, held: false });
  const put = (v) => {
    const before = over();
    t = limit(v, LOW, HIGH);
    if (over() && !before) { burst = stage.calm ? 1 : 0; if (!stage.calm) motion.go(); }
    if (!over()) { burst = 0; motion.rest(); }
  };
  const level = () => Math.round(Math.log(t / LOW) / Math.log(HIGH / LOW) * 100), from = (n) => LOW * (HIGH / LOW) ** (n / 100);
  stage.handle({
    at: () => [BAR, Y(t)], way: 'upright', to: (x, y) => put(LOW * (HIGH / LOW) ** ((BOTTOM - y) / (BOTTOM - TOP))),
    axes: [{ label: 'How hot the center is', min: 0, max: 100, step: 1, get: level, set: (n) => put(from(n)), say: heat }],
  });
  const solve = (n) => () => { put(from(n)); if (over()) { burst = 1; motion.rest(); } stage.update(); };
  return {
    checks: { helium: () => burning() === 1 && !over() && !stage.held, iron: () => burning() === 5 && !over() && !stage.held, burst: () => over() && !stage.held },
    solve: { helium: solve(44), iron: solve(88), burst: solve(97) },
  };
});
