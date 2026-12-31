// A body made by turning a curve about the x axis: the strips under the curve go round with it and become disks.
// It is seen from the left and a little from the front, without perspective, so each circle is an ellipse.
visual('math-volume-of-turning', (stage) => {
  const END = 4, UNIT = 62, FLAT = 0.3, LEFT = 34, MIDDLE = 144, FULL = 360;
  const LIST = [{ f: (x) => Math.sqrt(x), name: 'y = √x', exact: 8 }, { f: (x) => x / 2, name: 'y = x/2', exact: 16 / 3 }];
  let which = 0, n = 4, angle = 75;
  const f = (x) => LIST[which].f(x);
  /** All disks together, in units of π. Each has the height of the curve at its right side as its radius, so it is a bit too large. */
  const disks = () => { let s = 0; for (let i = 1; i <= n; i++) s += f(i * END / n) ** 2; return s * END / n; };

  const svg = stage.svg(360, 290, 'A curve that turns about the x axis, and the disks that its strips become');
  const body = svg.group(), axis = svg.group(), over = svg.group();
  /** Where a point is seen: x along the axis, r from it, turned by a degrees from straight up, first toward the eye. */
  const see = (x, r, a) => { const t = a * TAU / FULL; return [LEFT + (x + FLAT * r * Math.sin(t)) * UNIT, MIDDLE - r * Math.cos(t) * UNIT]; };
  const path = (points) => `M${points.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
  const arc = (x, r, from, to) => { const k = Math.max(1, Math.ceil((to - from) / 6)); return Array.from({ length: k + 1 }, (_, i) => see(x, r, from + (to - from) * i / k)); };
  const fill = (percent) => `fill:color-mix(in srgb, var(--c) ${Math.round(percent)}%, var(--card));stroke-width:${n > 14 ? 0.6 : 1}`;
  const curve = (a) => Array.from({ length: 61 }, (_, i) => see(i / 60 * END, f(i / 60 * END), a).map((v) => v.toFixed(1)).join(' ')).join('L');

  function draw() {
    body.clear();
    axis.clear();
    over.clear();
    const w = END / n, up = Math.cos(angle * TAU / FULL) > 0;
    // From the back to the front, which is from the right to the left. Only the sides that face the eye are drawn.
    for (let i = n; i >= 1; i--) {
      const l = (i - 1) * w, r = i * w, h = f(r);
      const cut = () => { if (up && angle < FULL) body.add('path', { d: path([see(l, 0, 0), see(r, 0, 0), see(r, h, angle), see(l, h, angle)]), class: 'd', style: fill(45) }); };
      if (angle >= 90) cut();
      for (let a = 0; a < Math.min(angle, 180); a += 15) {
        const b = Math.min(a + 15, angle, 180);
        // The light comes from above, a little from the front.
        const light = Math.max(0, Math.cos((a - 40) * TAU / FULL));
        body.add('path', { d: path([...arc(l, h, a, b), ...arc(r, h, a, b).reverse()]), class: 'a plain', style: `${fill(62 - 36 * light)};stroke:color-mix(in srgb, var(--c) ${Math.round(62 - 36 * light)}%, var(--card))` });
      }
      if (angle > 0) {
        body.add('path', { d: `M${arc(r, h, 0, Math.min(angle, 180)).map((p) => p.join(' ')).join('L')}`, class: 'a', style: 'stroke-width:1' });
        body.add('path', { d: path([...(angle < FULL ? [see(l, 0, 0)] : []), ...arc(l, h, 0, angle)]), class: 'a', style: fill(30) });
      }
      if (angle < 90) cut();
    }
    axis.add('line', { x1: 8, x2: LEFT, y1: MIDDLE, y2: MIDDLE, class: 'axis' });
    axis.add('line', { x1: see(END, 0, 0)[0] + (angle > 80 ? f(END) * FLAT * UNIT : 0), x2: 352, y1: MIDDLE, y2: MIDDLE, class: 'axis' });
    axis.add('text', { x: 352, y: MIDDLE - 7, class: 'end' }, 'x');
    over.add('path', { d: `M${curve(0)}`, class: 'b bold' });
    if (angle < 180) over.add('path', { d: `M${curve(angle)}`, class: 'b bold' });
    const [cx, cy] = grip();
    over.add('path', { d: `M${arc(END, f(END), angle, FULL).map((p) => p.join(' ')).join('L')}`, class: 'grid dashed' });
    over.add('circle', { cx, cy, r: 14, class: 'b halo' });
    over.add('circle', { cx, cy, r: 8, class: 'b grip' });
    over.add('text', { x: 96, y: 28, class: 'b strong end' }, LIST[which].name);
  }
  const grip = () => see(END, f(END), angle);
  stage.drawn(draw);
  stage.numbers(() => (angle === FULL ? `[a:Disks together] ${is(disks())}π ≈ ${say(disks() * Math.PI, 1)}` : `Turned ${say(angle, 0)}° | ${n} strips`));
  const setAngle = (a) => { angle = limit(a, 0, FULL); if (angle > 352) angle = FULL; };
  stage.handle({
    at: grip,
    to: (x, y) => {
      const c = see(END, 0, 0), a = Math.atan2((x - c[0]) / FLAT, c[1] - y) * FULL / TAU;
      // The way round that is nearest to where it was, so that it doesn't jump from all the way to none.
      const by = ((a - angle) % FULL + FULL * 1.5) % FULL - FULL / 2;
      if (Math.abs(by) < 120) setAngle(angle + by);
    },
    axes: [{ label: 'How far it is turned', min: 0, max: FULL, step: 5, get: () => angle, set: setAngle, say: (a) => `${say(a, 0)}°` }],
  });
  stage.slider({ label: 'Strips', color: 'a', min: 2, max: 32, get: () => n, set: (v) => { n = v; } });
  stage.choice({ label: 'The curve', options: LIST.map((c) => c.name), get: () => which, set: (i) => { which = i; } });
  const near = () => disks() < LIST[which].exact * 1.05 + 1e-9;
  const go = (i, k) => () => { which = i; n = k; angle = FULL; stage.update(); };
  return {
    checks: { round: () => angle === FULL, thin: () => angle === FULL && which === 0 && near(), cone: () => angle === FULL && which === 1 && n >= 24 },
    solve: { round: go(0, 4), thin: go(0, 20), cone: go(1, 32) },
  };
});
