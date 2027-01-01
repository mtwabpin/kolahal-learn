// A cold cloud of gas between the stars: the finger squeezes it and lets go. A little, and its gas pushes it wide again. Beyond a certain size gravity wins, and it falls in by itself.
visual('earth-star-cloud', (stage) => {
  // A ball of even gas with the mass of the Sun, all at one temperature, in thinner gas that presses on it from outside. Shares of what the gas pushes with:
  // the push is 1, gravity 1 ÷ x and the pressure outside p · x³, with x the radius in units of G M ÷ (5 c²), where c² = k T ÷ (2.33 u).
  const AU = 1.496e11, GM = 1.327e20, UNIT = 164, LY = 63241; // UNIT: astronomical units in one unit of the drawing
  const own = (t) => GM / (5 * 1.38e-23 * t / (2.33 * 1.66e-27)) / AU / UNIT; // that radius, in units of the drawing
  const outside = (t) => 0.0422 * (10 / t) ** 4; // the same pressure outside at each temperature: a chosen value
  const net = (r, t) => { const x = r / own(t); return 1 - 1 / x - outside(t) * x ** 3; };
  const between = (a, b, t) => { for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if ((net(m, t) > 0) === (net(b, t) > 0)) b = m; else a = m; } return b; };
  /** The size below which it falls in, and the one where it rests. */
  const edge = (t) => between(own(t) * 0.5, own(t) * 1.5, t), rest = (t) => between(own(t) * 2, own(t) * 9, t);

  const W = 360, H = 300, CX = 180, CY = 152, LEAST = 7, MOST = 105;
  let warm = 10, r = rest(10), star = false, from = null, back = false, wait = 0;
  const svg = stage.svg(W, H, 'A round cloud of gas among stars, with arrows for gravity inward and for the push of the gas outward');
  svg.add('rect', { width: W, height: H, rx: 14, style: 'fill:#0d1024;stroke:none' });
  for (let k = 1; k < 40; k++) svg.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * H, r: 0.5 + (k * 0.41) % 1 * 0.8, style: 'fill:#fff;fill-opacity:.5;stroke:none' });
  const cloud = svg.add('circle', { cx: CX, cy: CY }), ghost = svg.add('circle', { cx: CX, cy: CY, style: 'stroke:#fff;stroke-opacity:.55;stroke-dasharray:3 5' });
  const DOTS = Array.from({ length: 110 }, (_, k) => { const a = k * 2.39996, d = ((k + 0.5) / 110) ** 0.62 * 0.97; return [Math.cos(a) * d, Math.sin(a) * d]; });
  const gas = svg.add('path', { style: 'stroke:#ffd9b0;stroke-width:2.6;stroke-linecap:round;stroke-opacity:.8' });
  const glow = [26, 15, 7].map((s, k) => svg.add('circle', { cx: CX, cy: CY, r: s, style: `fill:${['#ffb35c', '#ffd28a', '#fff3d6'][k]};fill-opacity:${[0.22, 0.45, 1][k]};stroke:none` }));
  const SIDES = [[0, -1], [-1, 0], [0, 1]], paint = (a, c) => { a.line.setAttribute('style', `stroke:${c};stroke-width:3.5`); a.head.setAttribute('style', `fill:${c};stroke:none`); return a; };
  const pull = SIDES.map(() => paint(svg.arrow(''), '#7cc4ff')), push = SIDES.map(() => paint(svg.arrow(''), '#ff9a86'));
  svg.add('text', { x: 14, y: 24, style: 'fill:#7cc4ff;stroke:none;font-weight:600' }, 'gravity');
  svg.add('text', { x: 14, y: 42, style: 'fill:#ff9a86;stroke:none;font-weight:600' }, 'push of the gas');
  const grip = [svg.add('circle', { cy: CY, r: 14, style: 'stroke:#fff;stroke-opacity:.6;stroke-width:1.5' }), svg.add('circle', { cy: CY, r: 8, style: 'fill:#fff;stroke:#0d1024;stroke-width:3' })];

  function draw() {
    svg.show(cloud, !star);
    svg.show(gas, !star);
    svg.set(cloud, { r, style: `fill:${warm > 10 ? '#c77a5a' : '#8b6f9e'};fill-opacity:${limit(16 / r, 0.2, 0.9)};stroke:#fff;stroke-opacity:.35` });
    svg.set(gas, { d: DOTS.map(([x, y]) => `M${(CX + x * r).toFixed(1)} ${(CY + y * r).toFixed(1)}h.01`).join('') });
    svg.show(ghost, from !== null && !star && Math.abs(from - r) > 2);
    svg.set(ghost, { r: from ?? 1 });
    for (const g of glow) svg.show(g, star);
    const x = r / own(warm), a = Math.min(60, 66 / x), b = Math.max(0, 66 * (1 - outside(warm) * x ** 3));
    SIDES.forEach(([u, v], k) => {
      const at = (d, s) => [CX + u * d + v * s, CY + v * d + u * s]; // side by side
      pull[k].to(...at(r + a + 3, 8), ...at(r + 3, 8), 11);
      push[k].to(...at(r + 3, -8), ...at(r + b + 3, -8), 11);
      if (star) { pull[k].show(false); push[k].show(false); }
    });
    for (const g of grip) { svg.show(g, !star); svg.set(g, { cx: CX + r }); }
    handle?.show(!star);
  }
  let handle = null;
  stage.drawn(draw);
  stage.numbers(() => {
    const wide = `≈ ${say(2 * r * UNIT / LY, 2)} light-years wide`;
    if (star) return '**A star begins to form** | it fell in by itself';
    return `${wide} | ${Math.abs(r - rest(warm)) < 1 ? 'at rest' : net(r, warm) > 0 === r < rest(warm) ? '[c:the gas] is stronger' : '[a:gravity] is stronger'}`;
  });
  /** One step of falling or swelling. True while it goes on. The way there is right, and how fast is only drawn. */
  function step(dt) {
    const f = net(r, warm), home = rest(warm);
    const v = 60 * f / Math.max(0.3, r / own(warm)) + 7 * Math.sign(f);
    const to = r + limit(v, -170, 90) * dt;
    if (r > edge(warm) && (to - home) * (r - home) <= 0) { r = home; if (from !== null && from > edge(warm) && from < home * 0.85) back = true; return false; }
    r = Math.max(to, 3);
    if (r <= 3) { star = true; return false; }
    return true;
  }
  const settle = () => { for (let k = 0; k < 20000 && step(1 / 60); k++); };
  let timer = 0;
  const go = (pause) => {
    wait = pause;
    if (!stage.calm) return motion.go();
    clearTimeout(timer);
    timer = setTimeout(() => { if (!stage.held) { settle(); stage.update(); } }, pause * 1000);
  };
  const motion = stage.motion((dt) => {
    if ((wait -= dt) > 0) return;
    const on = step(dt);
    if (!on) motion.rest();
    stage.update();
  }, { go: false });
  stage.ends.push(() => clearTimeout(timer));
  /** The edge is pulled to [v], and let go when the finger lifts, or a moment after an arrow key. */
  const put = (v) => { if (star) return; r = from = limit(v, LEAST, MOST); back = false; go(stage.held ? 0.05 : 0.9); };
  handle = stage.handle({
    at: () => [CX + r, CY], way: 'sideways', to: (x) => put(x - CX),
    axes: [{ label: 'The edge of the cloud', min: LEAST, max: MOST, step: 2, get: () => r, set: put, say: (v) => `${say(2 * v * UNIT / LY, 2)} light-years wide` }],
  });
  const fresh = (t) => { star = false; from = null; back = false; r = rest(t); };
  stage.choice({ label: 'How warm the gas is', options: ['10 K', '15 K'], get: () => (warm > 10 ? 1 : 0), set: (k) => {
    const t = k ? 15 : 10;
    if (t === warm) return;
    if (star) fresh(warm);
    warm = t; from = null; back = false;
    go(0.05);
  } });
  stage.buttons([['New cloud', () => { motion.rest(); fresh(warm); }]]);
  const solve = (t, v) => () => { motion.rest(); warm = t; fresh(t); r = from = v; settle(); stage.update(); };
  const squeeze = (film, v) => film.move([CX + r, CY], [CX + v, CY], 1.3);
  return {
    checks: { back: () => back && !stage.held, falls: () => star && warm === 10, warm: () => star && warm === 15 },
    solve: { back: solve(10, 50), falls: solve(10, 27), warm: solve(15, 17) },
    film: {
      back: async (film) => { await squeeze(film, 50); await film.wait(1.6); },
      falls: async (film) => { await squeeze(film, 27); await film.wait(1.8); },
      warm: async (film) => { await film.press('15 K', 1.8); await squeeze(film, 16); await film.wait(1.4); },
    },
  };
});
