// Where a planet can have liquid water: the finger pulls a planet toward its star and away. Around a faint star the zone lies close, around a bright one far out.
visual('earth-worlds-zone', (stage) => {
  // Light in Suns and surface in K: TRAPPIST-1 from the NASA Exoplanet Archive, the third star is chosen. The planets with their distance in AU.
  const STARS = [
    { name: 'TRAPPIST-1', light: 5.53e-4, heat: 2600, color: '#ff8a5c', size: 9, planets: [['b', 0.0115], ['c', 0.0158], ['d', 0.0223], ['e', 0.0293], ['f', 0.0385], ['g', 0.0468], ['h', 0.0619]] },
    { name: 'Sun', light: 1, heat: 5780, color: '#ffe08a', size: 14, planets: [['Me', 0.387], ['V', 0.723], ['E', 1], ['Ma', 1.524]] },
    { name: 'Bright star', light: 4, heat: 7000, color: '#e6ecff', size: 18, planets: [] },
  ];
  // The edges of the zone: how much light, with the Earth's as 1, for a planet like the Earth. Kopparapu and others (2014), equation 4 and table 1.
  const edge = ([s, a, b, c, d], heat) => { const t = heat - 5780; return s + a * t + b * t ** 2 + c * t ** 3 + d * t ** 4; };
  const HOT = [1.107, 1.332e-4, 1.58e-8, -8.308e-12, -1.931e-15], COLD = [0.356, 6.171e-5, 1.698e-9, -3.198e-12, -5.575e-16];
  const zone = ({ light, heat }) => [Math.sqrt(light / edge(HOT, heat)), Math.sqrt(light / edge(COLD, heat))];
  let which = 1, d = 0.3;
  const star = () => STARS[which], got = () => star().light / d ** 2;
  /** −1 too hot, 0 in the zone, 1 too cold. */
  const state = () => { const [a, b] = zone(star()); return d < a ? -1 : d > b ? 1 : 0; };

  const W = 360, H = 296, NEAR = 0.01, FAR = 3.6, LEFT = 56, RIGHT = 344, Y = 216;
  const X = (v) => LEFT + Math.log(v / NEAR) / Math.log(FAR / NEAR) * (RIGHT - LEFT), back = (x) => NEAR * (FAR / NEAR) ** ((x - LEFT) / (RIGHT - LEFT));
  const svg = stage.svg(W, H, 'A planet as it would look, and below its place between the star and the cold, with the zone where water stays liquid');
  const cut = svg.add('clipPath', { id: 'worlds-zone-ball' });
  cut.append(svg.add('circle', { cx: 180, cy: 84, r: 62 }));
  svg.add('rect', { width: W, height: 268, rx: 14, style: 'fill:#0d1024;stroke:none' });
  for (let k = 1; k < 44; k++) svg.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * 260, r: 0.5 + (k * 0.41) % 1 * 0.8, style: 'fill:#fff;fill-opacity:.4;stroke:none' });
  const ball = svg.group({ 'clip-path': 'url(#worlds-zone-ball)' }), sea = ball.add('rect', { x: 110, y: 14, width: 140, height: 140 });
  const LAND = ['M128 60c14-20 40-26 54-12c10 10-4 22-12 32c-8 12-2 26-18 26c-16-2-32-26-24-46z', 'M192 76c16-8 38-2 42 14c2 16-14 36-28 34c-14-4-10-20-16-28c-4-8-4-16 2-20z', 'M170 126c12-4 22 2 20 10c-6 10-26 8-28 0z'];
  const land = LAND.map((p) => ball.add('path', { d: p }));
  const clouds = ['M108 48q34-14 62-2t76-6', 'M104 96q40 10 72-2t80 4', 'M116 128q40-12 66-2t60-4', 'M112 72q30 8 60 0t70 0'].map((p) => ball.add('path', { d: p, style: 'stroke:#fff;stroke-width:9;stroke-linecap:round' }));
  const caps = [ball.add('ellipse', { cx: 180, cy: 20, rx: 74, style: 'fill:#f4f8ff;stroke:none' }), ball.add('ellipse', { cx: 180, cy: 148, rx: 74, style: 'fill:#f4f8ff;stroke:none' })];
  ball.add('path', { d: 'M180 22a62 62 0 0 1 0 124a84 62 0 0 0 0-124z', style: 'fill:#05060f;fill-opacity:.35;stroke:none' });
  const what = svg.add('text', { x: 180, y: 170, class: 'middle', style: 'fill:#fff;stroke:none;font-weight:600' });
  const band = svg.add('rect', { y: Y - 24, height: 48, rx: 10, style: 'fill:#5fc48a;fill-opacity:.38;stroke:#7fe0a8;stroke-width:1.5' });
  svg.add('path', { d: `M${LEFT} ${Y}H${RIGHT}`, style: 'stroke:#fff;stroke-opacity:.35' });
  const sun = svg.add('circle', { cx: 20, cy: Y, style: 'stroke:none' });
  const marks = Array.from({ length: 7 }, () => [svg.add('path', { style: 'stroke:#fff;stroke-width:2;stroke-opacity:.8' }), svg.add('text', { y: Y + 40, class: 'middle', style: 'fill:#dfe3f5;stroke:none' })]);
  for (const v of [0.01, 0.1, 1]) svg.add('text', { x: X(v), y: 288, class: 'middle' }, `${v} AU`);
  const grip = [svg.add('circle', { cy: Y, r: 14, style: 'stroke:#fff;stroke-opacity:.75;stroke-width:1.5' }), svg.add('circle', { cy: Y, r: 8, style: 'stroke:#fff;stroke-width:2' })];
  const mix = (a, b, f) => `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(' ')})`;
  function draw() {
    const [a, b] = zone(star()), s = state(), close = limit(Math.log(a / d) / 0.7, 0, 1), far = limit(Math.log(d / b) / 0.5, 0, 1), deep = s ? 0 : Math.log(d / a) / Math.log(b / a);
    svg.set(sea, { style: `fill:${s < 0 ? mix([196, 148, 96], [150, 62, 34], close) : s > 0 ? mix([214, 232, 246], [184, 206, 228], far) : '#2f74b8'};stroke:none` });
    for (const l of land) svg.set(l, { style: `fill:${s < 0 ? mix([150, 104, 62], [92, 34, 20], close) : s > 0 ? '#eef4fb' : '#6fa765'};stroke:none` });
    clouds.forEach((c) => { c.style.strokeOpacity = s < 0 ? 0.75 - 0.7 * close : s > 0 ? 0.15 : 0.55; });
    caps.forEach((c) => { svg.show(c, s === 0); svg.set(c, { ry: 7 + 26 * deep }); });
    svg.set(what, {}, s < 0 ? 'too hot: the sea boils away' : s > 0 ? 'too cold: the sea is ice' : 'water can stay liquid');
    svg.set(band, { x: X(a), width: X(b) - X(a) });
    svg.set(sun, { r: star().size, style: `fill:${star().color};stroke:none` });
    marks.forEach(([line, name], k) => { const p = star().planets[k]; svg.show(line, !!p); svg.show(name, !!p); if (p) { svg.set(line, { d: `M${X(p[1])} ${Y - 6}v12` }); svg.set(name, { x: X(p[1]) }, p[0]); } });
    for (const g of grip) svg.set(g, { cx: X(d) });
    grip[1].style.fill = s < 0 ? '#c8703c' : s > 0 ? '#d6e8f6' : '#2f74b8';
  }
  stage.drawn(draw);
  const far = (v) => `${say(v, v < 0.1 ? 3 : 2)} AU`;
  stage.numbers(() => `**${far(d)}** from the star | ≈ ${got() < 10 ? say(got(), got() < 0.01 ? 5 : 2) : say(Number(got().toPrecision(2)), 0).replace(/\B(?=(\d{3})+$)/g, got() > 9999 ? '\u00a0' : '')} × the light that the Earth gets`);
  const TOP = 200, level = () => Math.round(Math.log(d / NEAR) / Math.log(FAR / NEAR) * TOP), put = (v) => { d = NEAR * (FAR / NEAR) ** (limit(Math.round(v), 0, TOP) / TOP); };
  put(level());
  stage.handle({
    at: () => [X(d), Y], way: 'sideways', to: (x) => put((limit(x, LEFT, RIGHT) - LEFT) / (RIGHT - LEFT) * TOP),
    axes: [{ label: 'Distance from the star', min: 0, max: TOP, step: 1, get: level, set: put, say: () => far(d) }],
  });
  stage.choice({ label: 'Star', options: STARS.map((s) => s.name), get: () => which, set: (k) => { which = k; } });
  const solve = (k, v) => () => { which = k; put(Math.log(v / NEAR) / Math.log(FAR / NEAR) * TOP); stage.update(); };
  return {
    checks: { sun: () => which === 1 && state() === 0 && !stage.held, faint: () => which === 0 && state() === 0 && !stage.held, same: () => which === 2 && Math.abs(got() - 1) < 0.09 && !stage.held },
    solve: { sun: solve(1, 1.05), faint: solve(0, 0.0293), same: solve(2, 2) },
  };
});
