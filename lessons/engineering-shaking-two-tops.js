// A tower with a weight hung in its top. A finger sets the rope, a slider the brake, and the curve says how far the tower sways in a wind of each beat.
visual('engineering-shaking-two-tops', (stage) => {
  // The tower: 5 s for a swing, 1% of critical damping. The weight has a twentieth of its moving mass. Sway is given as a multiple of that under a steady wind.
  const OWN = 5, LOSS = 0.01, MASS = 0.05, G = 9.81, FROM = 3.5, TO = 7.5, CUT = 20;
  let rope = 4, brake = 0, clock = 0;
  /** Both motions in a wind that pushes once in [T] seconds: the tower's, and the weight's against the ground, each as a complex number. */
  function sway(T, hung = true) {
    const r = OWN / T, f = Math.sqrt(G / rope) / (TAU / OWN), a = f * f - r * r, b = 2 * brake / 100 * f * r, c = 1 - r * r, d = 2 * LOSS * r, over = (p, q, s, t) => { const n = s * s + t * t; return [(p * s + q * t) / n, (q * s - p * t) / n]; };
    if (!hung) return [over(1, 0, c, d), [0, 0]];
    const re = c * a - d * b - MASS * r * r * f * f, im = c * b + d * a - MASS * r * r * b;
    return [over(a, b, re, im), over(f * f, b, re, im)];
  }
  const size = (T, hung) => Math.hypot(...sway(T, hung)[0]);
  const highest = () => { let top = 0; for (let T = 3; T <= 9; T += 0.01) top = Math.max(top, size(T)); return top; };

  const svg = stage.svg(360, 300, 'A tower with a weight on a rope in its top, and a curve of how far it sways in a wind of each beat');
  const GROUND = 284, TOP = 30, X = 74, HANG = 46, M = 13;
  svg.add('path', { d: `M8 ${GROUND}H140`, class: 'f heavy' });
  const body = svg.add('path', { class: 'f area' }), line = svg.add('path', { class: 'b bold' }), ball = [svg.add('circle', { r: 18, class: 'b halo' }), svg.add('circle', { r: 12, class: 'b solid' })], oil = svg.add('path', { class: 'c bold' });
  const plot = stage.plot({ svg, x: [FROM, TO], y: [0, CUT], box: [184, 42, 348, 238], numbers: false, xStep: 1, yStep: 5 });
  for (const v of [4, 5, 6, 7]) svg.add('text', { x: plot.X(v), y: 255, class: 'middle' }, String(v));
  for (const v of [5, 10, 15, 20]) svg.add('text', { x: 178, y: plot.Y(v) + 5, class: 'end' }, String(v));
  svg.add('text', { x: 266, y: 274, class: 'middle' }, 'one push in … seconds');
  svg.add('text', { x: 160, y: 24 }, 'sway ÷ sway in steady wind');
  plot.curve((T) => Math.min(size(T, false), CUT * 3), 'f dashed');
  const curve = plot.curve((T) => size(T), 'a bold'), beat = svg.add('path', { d: `M${plot.X(OWN)} ${plot.Y(0)}V${plot.Y(CUT)}`, class: 'd dashed' });
  const dot = svg.add('circle', { r: 5, class: 'd dot' });
  let tip = 0;
  function draw() {
    // The picture shows the wind with the tower's own beat, and its motion at one moment of it.
    const w = TAU * clock / 2.2, [s, b] = sway(OWN).map(([p, q]) => p * Math.cos(w) - q * Math.sin(w)), lean = limit(s * 1.1, -24, 24);
    tip = lean;
    const bend = (y) => X + lean * ((GROUND - y) / (GROUND - TOP)) ** 1.6, side = (k, from, to) => Array.from({ length: 11 }, (_, i) => { const y = from + (to - from) * i / 10; return `${round(bend(y) + k * 27, 1)} ${round(y, 1)}`; }).join('L');
    svg.set(body, { d: `M${side(-1, GROUND, TOP)}L${side(1, TOP, GROUND)}Z` });
    const y = HANG + rope * M, x = bend(y) + limit((b - s) * 0.45, -11, 11), hx = bend(HANG);
    svg.set(line, { d: `M${hx - 12} ${HANG}h24M${hx} ${HANG}L${x} ${y}` });
    for (const e of ball) svg.set(e, { cx: x, cy: y });
    svg.set(oil, { d: `M${bend(y) - 26} ${y + 20}L${x - 6} ${y + 9}M${bend(y) + 26} ${y + 20}L${x + 6} ${y + 9}`, style: `stroke-width:${round(1 + brake / 12, 1)}` });
    svg.show(oil, brake > 0);
    curve.redo((T) => size(T));
    svg.set(dot, { cx: plot.X(OWN), cy: plot.Y(Math.min(CUT, size(OWN))) });
  }
  const motion = stage.motion((s) => { clock = (clock + s) % 2.2; stage.update(); });
  stage.drawn(draw);
  stage.numbers(() => `[b:Rope] ${say(rope, 1)} m | Highest top [a:${say(highest(), 1)}] | At 5 s [d:${say(size(OWN), 1)}]`);
  const hang = (v) => { rope = limit(snap(v, 0.1), 3, 11); };
  stage.handle({ at: () => [X + tip * 0.6, HANG + rope * M], way: 'upright', to: (x, y) => hang((y - HANG) / M), axes: [{ label: 'Length of the rope', min: 3, max: 11, step: 0.1, get: () => rope, set: hang, say: (v) => `${say(v, 1)} m` }] });
  stage.slider({ label: 'Brake', color: 'c', min: 0, max: 60, step: 1, get: () => brake, set: (v) => { brake = v; }, say: (v) => (v ? `${say(v)}% of critical` : 'none') });
  const put = (l, b) => () => { rope = l; brake = b; stage.update(); };
  return {
    checks: { still: () => !stage.held && !brake && size(OWN) <= 2, best: () => !stage.held && brake > 0 && highest() <= 7, stuck: () => !stage.held && brake >= 50 && rope >= 5.5 && rope <= 8 },
    solve: { still: put(6.2, 0), best: put(6.8, 13), stuck: put(6.8, 60) },
  };
});
