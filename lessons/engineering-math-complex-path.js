// A path from −1.5 to 1.5 that a finger bends, and on the right the integral along it as it adds up. For 1/z its end stays where it is, until the path is pulled over 0.
visual('engineering-math-complex-path', (stage) => {
  const TOP = 22, H = 230, LX = 4, LW = 206, UL = 52, CX = LX + LW / 2, CY = TOP + H / 2, RX = 222, RW = 134, UR = 31, DX = RX + 84, N = 120, A = 1.5;
  let which = 0, m = [0, 0.7];
  // ---- The numbers ----
  /** The path: a parabola through −1.5, the grip and 1.5. */
  const at = (t) => [-A * (1 - t) ** 2 + 4 * t * (1 - t) * m[0] + A * t * t, 4 * t * (1 - t) * m[1]];
  /** The integral from the start to each of the points. */
  function sums() {
    const out = [[0, 0]];
    let [x, y] = at(0), [u, v] = [0, 0];
    for (let k = 1; k <= N; k++) {
      const [p, q] = at(k / N);
      if (which) { u += (p * p + q * q - x * x - y * y) / 4; v += (x * q - y * p) / 2; } // ½ z̄ dz, exact for a straight piece
      else { u += Math.log(Math.hypot(p, q) / Math.hypot(x, y)); v += Math.atan2(x * q - y * p, x * p + y * q); } // dz / z: the change of ln|z| and of the angle
      out.push([u, v]);
      [x, y] = [p, q];
    }
    return out;
  }
  const total = () => sums()[N];

  const svg = stage.svg(360, 262, 'On the left a path between two points beside a hole at 0, on the right the integral along it as a curve');
  [[LX, LW, 'the path of z'], [RX, RW, 'the integral']].forEach(([x, w, t]) => { svg.add('rect', { x, y: TOP, width: w, height: H, rx: 10, class: 'f area plain', style: 'fill-opacity:.1' }); svg.add('text', { x: x + w / 2, y: 14, class: 'middle' }, t); });
  svg.add('path', { d: `M${LX} ${CY}h${LW}M${CX} ${TOP}v${H}M${RX} ${CY}h${RW}M${DX} ${TOP}v${H}`, class: 'axis', style: 'stroke-opacity:.5' });
  for (const v of [-3, -2, -1, 1, 2, 3]) { svg.add('path', { d: `M${DX - 3} ${CY - v * UR}h6`, class: 'axis' }); svg.add('text', { x: DX + 18, y: CY - v * UR + 5 }, v === 1 ? 'i' : v === -1 ? '−i' : `${say(v)}i`); }
  const hole = svg.group();
  hole.add('circle', { cx: CX, cy: CY, r: 6, class: 'c bold', style: 'fill:var(--card)' });
  const zero = hole.add('text', { x: CX - 14, class: 'c strong middle' }, '0');
  const way = svg.add('path', { class: 'a heavy' }), sum = svg.add('path', { class: 'b heavy' });
  const marks = [0.25, 0.5, 0.75].map((t) => [t, svg.add('circle', { r: 4, class: 'a dot' }), svg.add('circle', { r: 4, class: 'b dot' })]), heads = [0.34, 0.7].map((t) => [t, svg.add('path', { class: 'a solid plain' })]), names = [];
  for (const s of [-1, 1]) { svg.add('circle', { cx: CX + s * A * UL, cy: CY, r: 5, class: 'a dot' }); names.push(svg.add('text', { x: CX + s * A * UL, class: 'a strong middle' }, say(s * A))); }
  svg.add('circle', { cx: DX, cy: CY, r: 4, class: 'b dot' });
  const end = svg.add('circle', { r: 7, class: 'd dot' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const L = ([x, y]) => [CX + x * UL, CY - y * UL], R = ([x, y]) => [DX + x * UR, CY - y * UR], line = (list) => `M${list.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}`;
  stage.drawn(() => {
    const s = sums(), [x, y] = L(m);
    svg.show(hole, !which);
    for (const n of [...names, zero]) svg.set(n, { y: CY + (m[1] < 0 ? -12 : 22) }); // on the side without the path
    svg.set(way, { d: line(s.map((_, k) => L(at(k / N)))) });
    svg.set(sum, { d: line(s.map(R)) });
    for (const [t, a, b] of marks) { const p = L(at(t)), q = R(s[t * N]); svg.set(a, { cx: p[0], cy: p[1] }); svg.set(b, { cx: q[0], cy: q[1] }); }
    heads.forEach(([t, head]) => { const [p, q] = [L(at(t - 0.02)), L(at(t + 0.02))], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[0] - p[0]) / l, v = (q[1] - p[1]) / l; svg.set(head, { d: `M${q[0] + u * 6} ${q[1] + v * 6}L${q[0] - u * 6 - v * 7} ${q[1] - v * 6 + u * 7}L${q[0] - u * 6 + v * 7} ${q[1] - v * 6 - u * 7}Z` }); });
    const e = R(s[N]);
    svg.set(end, { cx: e[0], cy: e[1] });
    for (const g of [halo, grip]) svg.set(g, { cx: x, cy: y });
  });
  stage.numbers(() => `[a:grip] at height ${say(m[1])} | [d:whole integral] ${is(total()[1])}i`);
  // The path may not run through 0, where 1/z has no value: near it, the grip jumps to the other side.
  const put = (x, y) => {
    m = [snap(limit(x, -1, 1), 0.05), snap(limit(y, -1.75, 1.75), 0.05)]; if (which && Math.abs(y + 1) < 0.2) m[1] = -1; // it catches where the integral is 2i
    if (!which && Math.abs(m[1]) < 0.2) m[1] = y < 0 ? -0.2 : 0.2;
  };
  stage.choice({ label: 'The function', options: ['$f(z) = \\frac{1}{z}$', '$f(z) = \\frac{\\bar{z}}{2}$'], get: () => which, set: (i) => { if (i !== which && i) m = [0, 0.7]; which = i; put(...m); } }); // the second function starts above, or its task could be done at once
  stage.handle({ at: () => L(m), to: (x, y) => put((x - CX) / UL, (CY - y) / UL), axes: ['to the right', 'up'].map((name, i) => ({
    label: `The middle of the path, ${name}`, min: i ? -1.75 : -1, max: i ? 1.75 : 1, step: 0.05, get: () => m[i],
    set: (v) => put(...(i ? [m[0], v] : [v, m[1]])), say: () => `the integral is ${say(total()[1])} i` })) });
  const go = (i, x, y) => () => { which = i; put(x, y); stage.update(); };
  return {
    checks: { far: () => !stage.held && !which && m[1] >= 1.4, over: () => !stage.held && !which && m[1] < 0, two: () => !stage.held && which === 1 && Math.abs(total()[1] - 2) < 0.06 },
    solve: { far: go(0, 0.5, 1.6), over: go(0, 0.2, -0.9), two: go(1, 0, -1) },
  };
});
