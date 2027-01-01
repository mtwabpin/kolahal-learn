// Above: the plane of complex numbers with the two poles of 1/((x - p)² + q²) and the circle around the center a that reaches to the nearest one.
// Below, on the same axis: the function for real x, and its Taylor polynomial around a.
visual('engineering-math-sums-reach', (stage) => {
  const U = 60, CX = 180, CY = 98, UP = 1.55, FAR = 2.9;
  let a = 0, p = 0, q = 1, n = 4;

  // ---- The numbers ----
  const f = (x) => 1 / ((x - p) ** 2 + q * q), radius = () => Math.hypot(a - p, q);
  /** The factors c_k of (x - a)^k. f is the imaginary part of 1/(x - z), over q, with z = p + iq, so c_k = -Im(w^(k+1)) / q with w = 1/(z - a). */
  const factors = () => {
    const d = (p - a) ** 2 + q * q, [re, im] = [(p - a) / d, -q / d], out = [];
    let [x, y] = [re, im];
    for (let k = 0; k <= n; k++) { out.push(-y / q); [x, y] = [x * re - y * im, x * im + y * re]; }
    return out;
  };

  const svg = stage.svg(360, 326, 'Above a circle between two poles in the plane, below a curve and its approximation');
  const cut = svg.add('clipPath', { id: 'sumsreach' });
  cut.append(svg.add('rect', { x: 4, y: 2, width: 352, height: 192 }));
  const X = (v) => CX + v * U, plane = svg.group({ 'clip-path': 'url(#sumsreach)' });
  for (const v of [-2, -1, 1, 2]) plane.add('path', { d: `M${X(v)} 2V194`, class: 'grid' });
  for (const v of [-1, 1]) plane.add('path', { d: `M4 ${CY - v * U}H356`, class: 'grid' });
  plane.add('path', { d: `M4 ${CY}H356M${CX} 2V194`, class: 'axis' });
  const disc = plane.add('circle', { class: 'd area' }), ray = plane.add('path', { class: 'd bold' });
  const poles = [1, -1].map(() => svg.add('path', { class: 'c heavy' })), words = [['i', -1], ['−i', 1]].map(([t, s]) => svg.add('text', { x: CX - 19, y: CY + s * U + 5, class: 'c strong end' }, t));
  const plot = stage.plot({ svg, x: [-176 / U, 176 / U], y: [-0.25, 1.25], box: [4, 206, 356, 306], xStep: 1, yStep: 1, numbers: false });
  const sides = plot.inside.add('rect', { class: 'd area plain', y: 200, height: 120 });
  for (const v of [-2, -1, 0, 1, 2]) svg.add('text', { x: X(v), y: 322, class: 'middle' }, say(v));
  const curve = plot.curve(f, 'a heavy'), guess = plot.points([[0, 0]], 'b bold');
  const grips = { a: [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })], z: [svg.add('circle', { r: 14, class: 'c halo' })] };
  const r = svg.add('text', { class: 'd strong middle' }), name = svg.add('text', { class: 'b strong middle' }, 'a');

  stage.drawn(() => {
    const R = radius(), c = factors(), near = [X(p), CY - q * U];
    svg.set(disc, { cx: X(a), cy: CY, r: R * U });
    svg.set(ray, { d: `M${X(a)} ${CY}L${near[0]} ${near[1]}` });
    poles.forEach((e, i) => { const y = CY + (i ? q : -q) * U; svg.set(e, { d: `M${X(p) - 7} ${y - 7}l14 14m0 -14l-14 14` }); });
    words.forEach((t) => svg.show(t, p === 0 && q === 1));
    svg.set(sides, { x: X(a - R), width: 2 * R * U });
    curve.redo(f);
    const list = [];
    for (let k = 0; k <= 200; k++) { const x = -FAR + 2 * FAR * k / 200; let v = 0; for (let j = n; j >= 0; j--) v = v * (x - a) + c[j]; list.push([x, limit(v, -3, 4)]); }
    guess.redo(list);
    for (const e of grips.a) svg.set(e, { cx: X(a), cy: CY });
    svg.set(grips.z[0], { cx: near[0], cy: near[1] });
    svg.set(name, { x: X(a), y: CY + 30 });
    // Beside the middle of the radius, on the side away from the pole's own line.
    const [dx, dy] = [near[0] - X(a), near[1] - CY], l = Math.hypot(dx, dy), s = dx > 0 ? -1 : 1;
    svg.set(r, { x: X(a) + dx / 2 - s * dy / l * 20, y: CY + dy / 2 + s * dx / l * 20 + 5 }, 'R');
  });
  stage.numbers(() => `[b:Center a] = ${say(a)} | [c:pole] at ${say(p)} + ${say(q)}i | [d:radius R] ${is(radius())}`);
  const center = (v) => { a = snap(limit(v, -2, 2), 0.05); }, aside = (v) => { p = snap(limit(v, -2, 2), 0.1); }, up = (v) => { q = snap(limit(v, 1, 1.5), 0.1); };
  stage.handle({ at: () => [X(a), CY], way: 'sideways', to: (x) => center((x - CX) / U), axes: [{ label: 'The center', min: -2, max: 2, step: 0.05, get: () => a, set: center }] });
  stage.handle({ at: () => [X(p), CY - q * U], to: (x, y) => { aside((x - CX) / U); up((CY - y) / U); }, axes: [
    { label: 'The pole, sideways', min: -2, max: 2, step: 0.1, get: () => p, set: aside }, { label: 'The pole, up', min: 1, max: 1.5, step: 0.1, get: () => q, set: up }] });
  stage.slider({ label: 'Highest power', color: 'b', min: 0, max: 40, get: () => n, set: (v) => { n = v; } });
  const go = (...v) => () => { [a, p, q, n] = v; stage.update(); }, is_ = (v) => !stage.held && Math.abs(radius() - v) < 1e-6;
  return {
    checks: { terms: () => !stage.held && n >= 20 && a === 0 && p === 0 && q === 1, center: () => is_(1.25), pole: () => is_(1.5) && a === 0 },
    solve: { terms: go(0, 0, 1, 24), center: go(0.75, 0, 1, 24), pole: go(0, 0, 1.5, 24) },
  };
});
