// The burnt-out core of a star, drawn to scale: more mass makes it smaller. At 1.4 Suns it gives way, and a ball the size of a city is left, then a black hole.
visual('earth-star-heavier', (stage) => {
  // The radius in km. A white dwarf: the formula of Nauenberg (1972) for two nucleons to an electron. A neutron star: 12 km, as measured ones have about. A black hole: 2 G M ÷ c².
  const SUN = 1.989e30, TOP = 1.395, LAST = 2.495;
  const kind = (m) => (m < TOP ? 0 : m < LAST ? 1 : 2);
  const radius = (m) => { if (kind(m)) return kind(m) === 1 ? 12 : 2.953 * m; const q = m / 1.454; return 0.01125 * 695700 * Math.sqrt(1 - q ** (4 / 3)) / q ** (1 / 3); };
  let m = 0.5;
  const W = 360, H = 286, AT = [122, 142], FAR = 150, NEAR = 0.3; // km in one unit: for the two scales
  const svg = stage.svg(W, H, 'The core of a star beside the Earth, at the same scale');
  svg.add('rect', { width: W, height: H, rx: 14, style: 'fill:#0d1024;stroke:none' });
  for (let k = 1; k < 40; k++) svg.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * H, r: 0.5 + (k * 0.41) % 1 * 0.8, style: 'fill:#fff;fill-opacity:.45;stroke:none' });
  const PALE = 'fill:#c9cee6;stroke:none', text = (g, x, y, t, more = '') => g.add('text', { x, y, class: 'middle', style: PALE + more }, t);
  const wide = svg.group(), close = svg.group(), R = 6371 / FAR;
  wide.add('circle', { cx: 282, cy: AT[1], r: R, style: 'fill:#2f6fb0;stroke:none' });
  for (const d of ['M262 116c10-8 24-6 30 2c4 8-6 12-10 18c-6 6-16 2-20-4z', 'M288 146c10-2 20 4 18 12c-4 10-10 18-16 16c-6-6-8-22-2-28z']) wide.add('path', { d, style: 'fill:#6fae72;stroke:none' });
  text(wide, 282, 206, 'Earth');
  const C = 20 / NEAR; // a city of 20 km
  close.add('rect', { x: 282 - C / 2, y: AT[1] - C / 2, width: C, height: C, rx: 8, style: 'fill:#3b4060;stroke:#8d97c8' });
  for (let k = 1; k < 6; k++) for (const d of [`M${282 - C / 2 + k * C / 6} ${AT[1] - C / 2 + 2}v${C - 4}`, `M${282 - C / 2 + 2} ${AT[1] - C / 2 + k * C / 6}h${C - 4}`]) close.add('path', { d, style: 'stroke:#8d97c8;stroke-opacity:.5' });
  text(close, 282, 206, 'a city, 20 km');
  text(close, 180, 24, 'drawn 500 times larger than before');
  const old = svg.add('circle', { cx: AT[0], cy: AT[1], r: radius(0.5) / FAR, style: 'stroke:#fff;stroke-opacity:.5;stroke-dasharray:3 5' });
  const halo = svg.add('circle', { cx: AT[0], cy: AT[1] }), ball = svg.add('circle', { cx: AT[0], cy: AT[1] }), name = text(svg, AT[0], 262, '', ';font-weight:600');
  const rain = svg.group(), drops = Array.from({ length: 12 }, () => rain.add('circle', { r: 2.2, style: 'fill:#ffb98a;stroke:none' }));
  const size = () => radius(m) / (kind(m) ? NEAR : FAR);
  function draw() {
    const k = kind(m), r = size();
    svg.show(wide, !k); svg.show(close, !!k); svg.show(old, !k && m > 0.52);
    svg.set(ball, { r, style: `fill:${['#dfe9ff', '#9fc2ff', '#000'][k]};stroke:${k === 2 ? '#ffb35c' : 'none'};stroke-width:2.5` });
    svg.set(halo, { r: r + 7, style: `fill:${['#dfe9ff', '#9fc2ff', '#ffb35c'][k]};fill-opacity:.22;stroke:none` });
    drops.forEach((d, i) => { const a = (i + 0.5) / 12 * TAU, far = r + 14 + (i * 7) % 11; svg.set(d, { cx: AT[0] + far * Math.cos(a), cy: AT[1] + far * Math.sin(a) }); });
    svg.set(name, {}, ['white dwarf', 'neutron star', 'black hole'][k]);
  }
  stage.drawn(draw);
  /** What 1 cm³ weighs, in tonnes. */
  const dense = () => m * SUN / (4 / 3 * Math.PI * (radius(m) * 1000) ** 3) / 1e9;
  const thousands = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, n > 9999 ? '\u00a0' : '');
  const weight = () => { const d = dense(); return d > 1e5 ? `${say(Number((d / 1e6).toPrecision(2)), 0)} million t` : d < 10 ? `${say(d, 1)} t` : `${say(Number(d.toPrecision(2)), 0)} t`; };
  stage.numbers(() => `≈ ${thousands(Number((2 * radius(m)).toPrecision(2)))} km wide${kind(m) === 2 ? ' | no light gets out' : ` | 1 cm³ of it weighs ≈ ${weight()}`}`);
  stage.slider({ label: 'mass', color: 'b', min: 0.5, max: 3.5, step: 0.05, get: () => m, set: (v) => { m = round(v, 2); }, say: (v) => `${say(v, 2)} Suns` });
  const solve = (v) => () => { m = v; stage.update(); };
  return {
    checks: { twice: () => Math.abs(m - 1) < 0.026, city: () => kind(m) === 1, hole: () => kind(m) === 2 },
    solve: { twice: solve(1), city: solve(1.5), hole: solve(2.8) },
  };
});
