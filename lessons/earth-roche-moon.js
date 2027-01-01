// Rings and the line where moons break: the finger pulls a moon made of loose stones closer to Saturn. It becomes longer and longer, and inside a certain distance it
// can't hold together. Its stones then go round each on its own way, the inner ones faster, and spread into a ring.
// The shape is that of a soft moon that always shows the planet the same side (Roche's ellipsoids); the spreading follows from Kepler's third law.
visual('earth-roche-moon', (stage) => {
  const PLANET = 0.687, MADE = [{ name: 'Ice', rho: 0.9, color: '#cfe6f5' }, { name: 'Rock', rho: 3.3, color: '#d8a77c' }];
  // Distance, in units of the radius of the planet times the cube root of (density of the planet / density of the moon), then length and width of the moon against those of a ball.
  const SHAPES = [[2.455, 1.593, 0.816], [2.461, 1.519, 0.835], [2.485, 1.434, 0.86], [2.53, 1.359, 0.883], [2.6, 1.292, 0.904], [2.703, 1.232, 0.924], [2.852, 1.178, 0.942], [3.08, 1.128, 0.959], [3.462, 1.083, 0.975], [4.288, 1.04, 0.988], [5.761, 1.016, 0.996], [99, 1, 1]];
  let kind = 0, far = 3.5, angle = 0.5, turned = 0; // of what the moon is, its distance in radii of Saturn and its direction, and how far the stones have gone round, in radians
  const unit = () => Math.cbrt(PLANET / MADE[kind].rho), line = () => 2.455 * unit(), broken = () => far < line();
  function shape() {
    const q = far / unit(), k = SHAPES.findIndex((s) => s[0] >= q);
    if (k <= 0) return [1.593, 0.816];
    const [a, b] = [SHAPES[k - 1], SHAPES[k]], f = (q - a[0]) / (b[0] - a[0]);
    return [1, 2].map((i) => a[i] + (b[i] - a[i]) * f);
  }

  const W = 360, H = 326, CX = 214, CY = 163, R = 36, SIZE = 10, FULL = 26, svg = stage.svg(W, H, 'Saturn from above, with a moon made of loose stones');
  const cut = svg.add('clipPath', { id: 'roche-space' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12 }));
  const scene = svg.group({ 'clip-path': 'url(#roche-space)' });
  scene.add('rect', { x: 0, y: 0, width: W, height: H, style: 'fill:#10132a;stroke:none' });
  for (let k = 0; k < 40; k++) scene.add('circle', { cx: (k * 0.618034) % 1 * W, cy: (k * 0.754878) % 1 * H, r: 0.5 + (k * 0.41) % 1 * 0.8, style: 'fill:#fff;fill-opacity:.6;stroke:none' });
  const way = scene.add('circle', { cx: CX, cy: CY, style: 'stroke:#8d97c8;stroke-dasharray:3 5' }), limitLine = scene.add('circle', { cx: CX, cy: CY, style: 'stroke:#ff8fa3;stroke-width:1.5;stroke-dasharray:6 4' });
  const ball = scene.add('radialGradient', { id: 'roche-ball', cx: 0.38, cy: 0.35, r: 0.75 });
  for (const [o, c] of [[0, '#f6e3b4'], [0.6, '#dcbd7e'], [1, '#8f733f']]) ball.append(scene.add('stop', { offset: o, 'stop-color': c }));
  scene.add('circle', { cx: CX, cy: CY, r: R, style: 'fill:url(#roche-ball);stroke:none' });
  scene.add('text', { x: CX, y: CY + 5, class: 'middle', style: 'stroke:none;fill:#3a2b0c;font-weight:600' }, 'Saturn');
  const stones = scene.add('path', { style: 'stroke-width:2.6;stroke-linecap:round' }), halo = scene.add('circle', { r: 19, style: 'stroke:#fff;stroke-opacity:.65;stroke-width:1.5' });
  // The stones in the moon, evenly in a circle of radius 1, and in the large picture of it.
  const PILE = Array.from({ length: 300 }, (_, k) => { const r = Math.sqrt((k + 0.5) / 300), a = k * 2.399963; return [r * Math.cos(a), r * Math.sin(a)]; });
  // ---- The moon, larger, with Saturn's pull on its near side, its middle and its far side ----
  scene.add('rect', { x: 8, y: 8, width: 118, height: 92, rx: 10, style: 'fill:#1d2346;stroke:none' });
  const large = scene.add('path', { style: 'stroke-width:3.6;stroke-linecap:round' }), pulls = [-1, 0, 1].map(() => { const a = scene.arrow(''); a.line.setAttribute('style', 'stroke:#ff5c7c;stroke-width:3.5'); a.head.setAttribute('style', 'fill:#ff5c7c;stroke:none'); return a; });
  scene.add('text', { x: 18, y: 92, style: 'stroke:none;fill:#ff8fa3' }, 'pull of Saturn');

  const at = () => [CX + far * R * Math.cos(angle), CY - far * R * Math.sin(angle)];
  const gone = () => (broken() && !stage.held ? (stage.calm ? FULL : turned) : 0);
  function draw() {
    const [l, w] = shape(), [x, y] = at(), t = gone(), color = MADE[kind].color, c = Math.cos(angle), s = Math.sin(angle);
    svg.set(way, { r: far * R });
    svg.set(limitLine, { r: line() * R });
    const dots = PILE.map(([a, b]) => {
      const out = far * R + a * SIZE * l, side = b * SIZE * w; // along the line to Saturn, and across
      // A stone at another distance takes another time for a round: a third power against a second one (Kepler).
      const go = angle + side / (far * R) + t * (out / (far * R)) ** -1.5;
      return `M${(CX + out * Math.cos(go)).toFixed(1)} ${(CY - out * Math.sin(go)).toFixed(1)}h.01`;
    });
    svg.set(stones, { d: dots.join(''), style: `stroke:${color};stroke-width:2.6;stroke-linecap:round` });
    svg.set(halo, { cx: x, cy: y });
    svg.set(large, { d: PILE.map(([a, b]) => `M${(74 + a * 21 * l).toFixed(1)} ${(46 + b * 21 * w).toFixed(1)}h.01`).join(''), style: `stroke:${color};stroke-width:3;stroke-linecap:round;stroke-opacity:${t ? 0.25 : 0.6}` });
    // Saturn is on the left there. The pulls are as strong as they are at these three places, with the size that the moon has in the drawing.
    pulls.forEach((p, k) => { const e = k - 1, u = 21 * l * e, pull = 90 / (far + e * SIZE * l / R) ** 2; p.show(!t); if (!t) p.to(74 + u, 46, 74 + u - Math.min(pull, 32), 46, 10); });
  }
  stage.drawn(draw);
  const motion = stage.motion((s) => { turned = Math.min(FULL, turned + s * 6.5); if (turned >= FULL) motion.rest(); stage.update(); }, { go: false });
  stage.numbers(() => `${say(far, 2)} radii from Saturn's center | ${gone() ? 'a ring of stones' : broken() ? 'falls apart' : `${say(shape()[0] / shape()[1], 2)} times as long as wide`}`);
  /** After every change: inside the line the stones go their own ways, outside they are a moon again. */
  function moved() { turned = 0; if (broken() && !stage.calm) motion.go(); else motion.rest(); }
  const setFar = (v) => { far = round(limit(v, 1.3, 3.9), 2); moved(); }, setAngle = (v) => { angle = v; moved(); };
  stage.handle({
    at, to: (x, y) => { setFar(Math.hypot(x - CX, y - CY) / R); angle = Math.atan2(CY - y, x - CX); },
    axes: [{ label: 'Distance of the moon', min: 1.3, max: 3.9, step: 0.05, get: () => far, set: setFar, say: (v) => `${say(v, 2)} radii of Saturn` }, { label: 'Direction of the moon', min: -3.1, max: 3.1, step: 0.1, get: () => angle, set: setAngle, say: (v) => `${say(v / TAU * 360, 0)} degrees` }],
  });
  stage.choice({ label: 'What the moon is made of', options: ['A moon of ice', 'A moon of rock'], get: () => kind, set: (i) => { kind = i; moved(); } });
  const solve = (k, d) => () => { kind = k; setFar(d); stage.update(); };
  return {
    checks: { long: () => !stage.held && !broken() && kind === 0 && far <= 2.45, ring: () => !stage.held && kind === 0 && gone() > 14, rock: () => !stage.held && kind === 1 && !broken() && far <= 2.1 },
    solve: { long: solve(0, 2.35), ring: solve(0, 1.9), rock: solve(1, 1.9) },
  };
});
