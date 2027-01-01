// A planet pulls its star around too. The finger carries the planet; the star stands across the balance point and moves the other way, and the dark lines in its light shift.
visual('earth-worlds-wobble', (stage) => {
  // A star like the Sun and a planet at the distance of Jupiter, on a circle that we see from the side. Jupiter moves the Sun with 12.5 m/s.
  const SPEED = 12.5, W = 360, H = 322, CX = 196, CY = 92, ORBIT = 72;
  let angle = 30, mass = 1; // the planet, in degrees against the clock from the right, and its mass in Jupiters
  const rad = () => angle * TAU / 360, speed = () => SPEED * mass;
  /** How fast the star moves away from us, in m/s. We look from the left, and the planet goes around against the clock. */
  const away = (a = rad()) => speed() * Math.sin(a);
  const svg = stage.svg(W, H, 'A planet and its star go around a point between them. Below, the colors of the starlight with dark lines, and how fast the star moves toward us and away');
  svg.add('rect', { width: W, height: 184, rx: 14, style: 'fill:#0d1024;stroke:none' });
  for (let k = 1; k < 34; k++) svg.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * 184, r: 0.5 + (k * 0.41) % 1 * 0.8, style: 'fill:#fff;fill-opacity:.45;stroke:none' });
  svg.add('circle', { cx: CX, cy: CY, r: ORBIT, style: 'stroke:#7cc4ff;stroke-opacity:.6;stroke-dasharray:3 5' });
  // The telescope on the left, and the light on its way to it.
  svg.add('path', { d: 'M10 84l22 -5v26l-22 -5zM32 76h8v32h-8z', style: 'fill:#c9cee6;stroke:none' });
  svg.add('text', { x: 10, y: 130, style: 'fill:#c9cee6;stroke:none' }, 'we are here');
  const beam = svg.add('path', { style: 'stroke:#ffcf4d;stroke-opacity:.55;stroke-width:2;stroke-dasharray:6 5' });
  const small = svg.add('circle', { cx: CX, cy: CY, style: 'stroke:#ffcf4d;stroke-opacity:.8;stroke-dasharray:2 3' });
  const sun = svg.add('circle', { r: 15, style: 'fill:#ffcf4d;stroke:none' }), cross = svg.add('path', { d: `M${CX - 5} ${CY}h10M${CX} ${CY - 5}v10`, style: 'stroke:#d8354f;stroke-width:2.5' });
  const go = svg.arrow('');
  go.line.setAttribute('style', 'stroke:#ffcf4d;stroke-width:3.5'); go.head.setAttribute('style', 'fill:#ffcf4d;stroke:none');
  const grip = [svg.add('circle', { r: 14, style: 'stroke:#7cc4ff;stroke-width:1.5' }), svg.add('circle', { style: 'fill:#7cc4ff;stroke:#fff;stroke-width:1.5' })];
  // The colors, with lines that shift. By far less in truth.
  const defs = svg.add('linearGradient', { id: 'worlds-wobble-colors' }), SVGS = 'http://www.w3.org/2000/svg';
  ['#3b3fd1', '#2f86e0', '#2fb56a', '#e6d23c', '#e8832f', '#c9302c'].forEach((c, k) => { const s = document.createElementNS(SVGS, 'stop'); s.setAttribute('offset', k / 5); s.setAttribute('stop-color', c); defs.append(s); });
  svg.add('rect', { x: 10, y: 194, width: 340, height: 26, rx: 8, style: 'fill:url(#worlds-wobble-colors);stroke:none' });
  const LINES = [62, 118, 196, 262, 300];
  for (const l of LINES) svg.add('path', { d: `M${l} 220v7`, class: 'f bold' });
  const dark = LINES.map(() => svg.add('path', { style: 'stroke:#07080f;stroke-width:3.5' }));
  const plot = stage.plot({ svg, x: [0, 360], y: [-50, 50], box: [46, 242, 350, 308], xStep: 1000, yStep: 50, numbers: false });
  svg.add('text', { x: 40, y: 251, class: 'end' }, '+50'); svg.add('text', { x: 40, y: 312, class: 'end' }, '−50'); svg.add('text', { x: 40, y: 280, class: 'end' }, 'm/s');
  const curve = plot.curve((a) => away(a * TAU / 360), 'b bold'), dot = svg.add('circle', { r: 6, class: 'b solid' });
  function draw() {
    const a = rad(), own = 4 + 3 * mass, x = CX + ORBIT * Math.cos(a), y = CY - ORBIT * Math.sin(a), sx = CX - own * Math.cos(a), sy = CY + own * Math.sin(a), v = away();
    svg.set(small, { r: own }); svg.set(sun, { cx: sx, cy: sy });
    svg.set(beam, { d: `M${sx - 17} ${sy}L44 92` });
    for (const g of grip) svg.set(g, { cx: x, cy: y });
    svg.set(grip[1], { r: 5 + 1.6 * mass });
    const long = 14 + speed() * 0.5; // from the middle of the star, along its way: across from the planet and against its motion
    go.to(sx + Math.sin(a) * 15, sy + Math.cos(a) * 15, sx + Math.sin(a) * (15 + long), sy + Math.cos(a) * (15 + long), 10);
    dark.forEach((e, k) => svg.set(e, { d: `M${LINES[k] + v * 0.44} 194v26` }));
    curve.redo((d) => away(d * TAU / 360));
    svg.set(dot, { cx: plot.X(angle), cy: plot.Y(v) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const v = away(); return `the star moves ${Math.abs(v) < speed() * 0.06 ? '**across** our view' : v > 0 ? `**away** at ≈ ${say(v, 0)} m/s` : `**toward us** at ≈ ${say(-v, 0)} m/s`}`; });
  stage.handle({
    at: () => [CX + ORBIT * Math.cos(rad()), CY - ORBIT * Math.sin(rad())],
    to: (x, y) => { angle = (Math.round(Math.atan2(CY - y, x - CX) / TAU * 360) + 360) % 360; },
    axes: [{ label: 'The planet on its orbit', min: 0, max: 359, step: 1, get: () => angle, set: (v) => { angle = Math.round(v); }, say: (v) => `${say(v, 0)}°` }],
  });
  stage.slider({ label: 'mass of the planet', color: 'a', min: 0.5, max: 4, step: 0.5, get: () => mass, set: (v) => { mass = v; }, say: (v) => `${say(v, 1)} × Jupiter` });
  const ok = (a, by) => Math.abs((angle - a + 540) % 360 - 180) <= by && !stage.held, solve = (a, m) => () => { angle = a; mass = m ?? mass; stage.update(); };
  return {
    checks: { blue: () => ok(270, 14), still: () => ok(180, 4) || ok(0, 4), fast: () => speed() * Math.sin(rad()) >= 44.5 && !stage.held },
    solve: { blue: solve(270), still: solve(180), fast: solve(90, 4) },
    film: {
      blue: async (film) => { await film.move([CX + ORBIT * Math.cos(rad()), CY - ORBIT * Math.sin(rad())], [CX, CY + ORBIT], 1.8, (x, y) => { angle = (Math.round(Math.atan2(CY - y, x - CX) / TAU * 360) + 360) % 360; stage.update(); }); },
    },
  };
});
