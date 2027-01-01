// The Nyquist curve of a loop. The finger pulls a point along it, and an arrow from -1 to the point counts how far it turns around -1.
visual('engineering-stability-turns', (stage) => {
  // The frequency runs from 0 to endless as the tangent of an angle f from 0° to 90°. Then 1 / (1 + iw) = cos f · e^(-if).
  // Loop 0: K / (s + 1)⁴, which is stable by itself. Loop 1: K / (s - 1), which has one pole on the wrong side.
  let kind = 0, gain = 2, f = 0, sliding = false;
  const rad = (deg) => deg / 360 * TAU;
  /** The value of the loop at f degrees. */
  function loop(deg) {
    const c = deg >= 90 ? 0 : Math.cos(rad(deg));
    return kind ? [-gain * c * Math.cos(rad(deg)), -gain * c * Math.sin(rad(deg))] : [gain * c ** 4 * Math.cos(rad(4 * deg)), -gain * c ** 4 * Math.sin(rad(4 * deg))];
  }
  const through = () => Math.abs(gain - (kind ? 1 : 4)) < 0.01, from = () => (kind && gain > 1 ? 180 : 0);
  /** How far the arrow from -1 has turned since f = 0, in degrees: + against the clock. The small steps are added up. */
  function turned(to = f) {
    let sum = 0, before = null;
    for (let d = 0; d <= to + 1e-9; d += 0.25) {
      const [x, y] = loop(d), a = Math.atan2(y, x + 1);
      if (before !== null) { let step = a - before; if (step > Math.PI) step -= TAU; if (step < -Math.PI) step += TAU; sum += step; }
      before = a;
    }
    return sum * 360 / TAU;
  }

  const W = 360, H = 328, svg = stage.svg(W, H, 'A curve in the plane of complex numbers, and an arrow from the point −1 to a point on it');
  const view = () => (kind ? { ox: 276, u: 46 } : { ox: 98, u: 37 }), OY = 164, X = (x) => view().ox + x * view().u, Y = (y) => OY - y * view().u;
  const axes = svg.add('path', { class: 'axis' }), one = svg.add('text', { y: OY + 28, class: 'middle' }), other = svg.add('path', { class: 'a dashed' }), line = svg.add('path', { class: 'a bold' });
  const arc = svg.add('path', { class: 'b bold' }), arrow = svg.arrow('e bold'), center = svg.add('circle', { cy: OY, r: 5, class: 'c dot' }), name = svg.add('text', { y: OY - 20, class: 'c middle strong' }, '−1');
  const flow = svg.arrow('a'), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  svg.add('text', { x: 356, y: 324, class: 'end' }, 'dashed: mirrored');

  const spot = (deg = f) => { const [x, y] = loop(deg); return [X(x), Y(y)]; };
  stage.drawn(() => {
    const { ox, u } = view(), pts = Array.from({ length: 181 }, (_, k) => loop(k / 2));
    svg.set(axes, { d: `M4 ${OY}H356M${ox} 8V${H - 8}` });
    svg.set(one, { x: X(1) }, '1');
    svg.set(line, { d: pts.map(([x, y], k) => `${k ? 'L' : 'M'}${round(X(x), 1)} ${round(Y(y), 1)}`).join('') });
    svg.set(other, { d: pts.map(([x, y], k) => `${k ? 'L' : 'M'}${round(X(x), 1)} ${round(Y(-y), 1)}`).join('') });
    svg.set(center, { cx: X(-1) });
    svg.set(name, { x: X(-1) - 22 });
    const [x, y] = spot(), t = turned(), steps = Math.max(1, Math.ceil(Math.abs(t) / 6));
    const far = Math.hypot(x - X(-1), y - OY), cut = far > 24 ? 1 - 11 / far : 1;
    arrow.to(X(-1), OY, X(-1) + (x - X(-1)) * cut, OY + (y - OY) * cut);
    // The turning so far, as a spiral around -1.
    svg.set(arc, { d: Array.from({ length: steps + 1 }, (_, k) => { const a = rad(from() + t * k / steps), r = 15 + 7 * Math.abs(t) * k / steps / 360; return `${k ? 'L' : 'M'}${round(X(-1) + r * Math.cos(a), 1)} ${round(OY - r * Math.sin(a), 1)}`; }).join('') });
    const [a, b] = [spot(kind ? 40 : 17), spot(kind ? 44 : 20)];
    flow.to(...a, b[0] + (b[0] - a[0]) * 0.5, b[1] + (b[1] - a[1]) * 0.5, 12);
    flow.show(u * gain > 60);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  const words = () => {
    if (through()) return 'the curve goes through −1';
    const t = Math.round(turned());
    return `turned by ${t ? `${Math.abs(t)}° ${t < 0 ? 'clockwise' : 'against the clock'}` : '0°'}`;
  };
  stage.numbers(() => `ω = ${f >= 90 ? '∞' : say(Math.tan(rad(f)), 2)} | [b:${words()}]`);
  const put = (v) => { const [x, y] = loop(v); f = v > 45 && Math.hypot(x, y) * view().u < 2 ? 90 : limit(round(v, 1), 0, 90); };
  // Another curve is followed from its start. The controls come first, so that a film sets them before it moves the point.
  stage.choice({ label: 'The loop', options: ['$\\frac{K}{(s+1)^4}$', '$\\frac{K}{s-1}$'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; f = 0; } } });
  stage.slider({ label: 'Gain K', color: 'a', min: 0.5, max: 5.5, step: 0.5, get: () => gain, set: (v) => { if (v !== gain) { gain = v; f = 0; } }, say: (v) => say(v, 1) });
  stage.handle({
    at: () => spot(),
    // Along the curve from where the point is, so that it can't jump to another part that passes nearby.
    to: (x, y) => {
      const far = (d) => { const [a, b] = spot(d); return Math.hypot(a - x, b - y); };
      let best = f;
      for (let go = 0; go < 12; go++) { const start = best; for (let d = Math.max(0, start - 25); d <= Math.min(90, start + 25); d += 0.5) if (far(d) < far(best) - 1e-9) best = d; if (best === start) break; }
      put(best);
    },
    axes: [{ label: 'The point on the curve, from frequency 0 to endless', min: 0, max: 90, step: 1, get: () => f, set: put, say: (v) => (v >= 90 ? 'endless frequency' : `${say(Math.tan(rad(v)))} per second`) }],
  });
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  const end = () => !stage.held && !sliding && f === 90, solve = (i, k) => () => { kind = i; gain = k; f = 90; stage.update(); };
  return {
    checks: { none: () => end() && !kind && gain < 3.9, two: () => end() && !kind && gain > 4.1, one: () => end() && kind === 1 && gain > 1.1 },
    solve: { none: solve(0, 2), two: solve(0, 5.5), one: solve(1, 3) },
  };
});
