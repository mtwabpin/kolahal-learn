// The circle by its compass: the needle sets the center, the pencil the radius. The two steps from the needle to the
// pencil make a right triangle whose long side is always the radius: that is the equation.
visual('math-conic-compass', (stage) => {
  const W = 360, H = 306, S = 24, X = (x) => 180 + x * S, Y = (y) => 153 - y * S, LEG = 96;
  let h = -1, k = 1, r = 3, angle = 40; // the center, the radius, and where the pencil is, in degrees
  const pencil = () => [h + r * Math.cos(angle * Math.PI / 180), k + r * Math.sin(angle * Math.PI / 180)];
  /** Turns the pencil on until it is in the picture. */
  function fit() {
    for (let i = 0; i < 72; i++) {
      const at = angle, turn = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 5;
      angle = at + turn;
      const [x, y] = pencil();
      if (Math.abs(x) <= 7 && Math.abs(y) <= 5.9) break;
      angle = at;
    }
    angle = ((Math.round(angle) % 360) + 360) % 360;
  }
  const svg = stage.svg(W, H, 'A circle with its center and a compass, and the two steps from the center to the pencil');
  const plot = stage.plot({ svg, x: [-7.3, 7.3], y: [-6.2, 6.2], box: [X(-7.3), Y(6.2), X(7.3), Y(-6.2)], xStep: 1, yStep: 1, xName: 'x', yName: 'y', xSay: (v) => (v % 2 ? '' : say(v)), ySay: (v) => (v % 2 ? '' : say(v)) });
  const ring = plot.inside.add('circle', { class: 'e heavy' });
  const across = svg.add('line', { class: 'a heavy' }), up = svg.add('line', { class: 'b heavy' }), radius = svg.add('line', { class: 'e' });
  const legs = svg.add('path', { style: 'stroke-width:6;stroke-opacity:.45', class: 'f' }), knob = svg.add('circle', { r: 7, class: 'f dot' });
  const dots = ['d', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  function draw() {
    const [x, y] = pencil(), [cx, cy, px, py] = [X(h), Y(k), X(x), Y(y)];
    svg.set(ring, { cx, cy, r: r * S });
    svg.set(across, { x1: cx, y1: cy, x2: px, y2: cy });
    svg.set(up, { x1: px, y1: cy, x2: px, y2: py });
    svg.set(radius, { x1: cx, y1: cy, x2: px, y2: py });
    // The knob of the compass, as if it lay on the paper: both legs are equally long. It is on the side away from the two steps.
    const l = r * S, out = Math.sqrt(LEG * LEG - l * l / 4), side = (px - cx) * (py - cy) > 0 ? -1 : 1;
    // On the other side where the picture ends.
    const place = (s) => [(cx + px) / 2 - s * (py - cy) / l * out, (cy + py) / 2 + s * (px - cx) / l * out], fits = ([x, y]) => x > 8 && x < W - 8 && y > 8 && y < H - 8;
    const [kx, ky] = place(!fits(place(side)) && fits(place(-side)) ? -side : side);
    svg.set(legs, { d: `M${cx} ${cy}L${kx} ${ky}L${px} ${py}` });
    svg.set(knob, { cx: kx, cy: ky });
    [[cx, cy], [px, py]].forEach(([a, b], i) => { for (const e of dots[i]) svg.set(e, { cx: a, cy: b }); });
  }
  stage.drawn(draw);
  const less = (v, n) => (n === 0 ? `${v}²` : `(${v} ${n < 0 ? '+' : '−'} ${Math.abs(n)})²`), plus = (n, v = '') => (n === 0 ? '' : ` ${n < 0 ? '−' : '+'} ${Math.abs(n)}${v}`);
  stage.numbers(() => `[a:${less('x', h)}] + [b:${less('y', k)}] = [e:${r}²] = ${r * r} | x² + y²${plus(-2 * h, 'x')}${plus(-2 * k, 'y')}${plus(h * h + k * k - r * r)} = 0`);
  const center = (x, y) => { [h, k] = [limit(Math.round(x), -4, 4), limit(Math.round(y), -4, 4)]; fit(); };
  const point = (x, y) => { r = limit(Math.round(Math.hypot(x - h, y - k)), 2, 6); angle = Math.atan2(y - k, x - h) * 180 / Math.PI; fit(); };
  stage.handle({ at: () => [X(h), Y(k)], to: (x, y) => center(plot.xAt(x), plot.yAt(y)), axes: [{ label: 'Center: x', min: -4, max: 4, step: 1, get: () => h, set: (v) => center(v, k) }, { label: 'Center: y', min: -4, max: 4, step: 1, get: () => k, set: (v) => center(h, v) }] });
  stage.handle({
    at: () => { const [x, y] = pencil(); return [X(x), Y(y)]; }, to: (x, y) => point(plot.xAt(x), plot.yAt(y)),
    axes: [{ label: 'Radius', min: 2, max: 6, step: 1, get: () => r, set: (v) => { r = limit(Math.round(v), 2, 6); fit(); } }, { label: 'Place of the pencil on the circle, in degrees', min: 0, max: 359, step: 1, get: () => angle, set: (v) => { angle = v; fit(); } }],
  });
  const go = (...v) => () => { [h, k, r] = v; fit(); stage.update(); };
  return {
    checks: { moved: () => h === 2 && k === -1 && r === 4, written: () => h === -3 && k === 2 && r === 2, origin: () => r === 5 && h * h + k * k === 25 && h * k !== 0 },
    solve: { moved: go(2, -1, 4), written: go(-3, 2, 2), origin: go(3, -4, 5) },
  };
});
