// Multiplying as a triangle that is turned and stretched: 0, 1 and z make one triangle, and 0, w and z · w the same one,
// larger or smaller, standing on w.
visual('math-complex-twin-triangles', (stage) => {
  const W = 360, H = 304, U = 32, CX = 172, CY = 156, MOST = 2.1, w = [2, 1];
  let z = [1, 1];
  const times = ([a, b], [c, d]) => [a * c - b * d + 0, a * d + b * c + 0], long = (v) => Math.hypot(...v);
  /** The angle in degrees, from 0 to 360. */
  const angle = ([x, y]) => (Math.atan2(y, x) * 360 / TAU + 360) % 360;
  const see = ([x, y]) => [CX + x * U, CY - y * U], path = (...points) => `M${points.map((p) => see(p).map((v) => v.toFixed(1)).join(' ')).join('L')}`;
  const name = ([x, y]) => (y === 0 ? say(x) : `${x ? `${say(x)} ${y < 0 ? '−' : '+'} ` : y < 0 ? '−' : ''}${Math.abs(y) === 1 ? '' : say(Math.abs(y))}i`);
  const arc = (r, from, by) => path(...Array.from({ length: 31 }, (_, k) => { const t = (from + by * k / 30) * TAU / 360; return [r * Math.cos(t), r * Math.sin(t)]; }));

  const svg = stage.svg(W, H, 'Two triangles of the same shape: one on the number 1, one on the number w');
  let d = '';
  for (let k = -5; k <= 5; k++) d += `M${CX + k * U} 0V${H}`;
  for (let k = -4; k <= 4; k++) d += `M0 ${CY - k * U}H${W}`;
  svg.add('path', { d, class: 'grid' });
  svg.add('path', { d: `M0 ${CY}H${W}M${CX} 0V${H}`, class: 'axis' });
  const big = svg.add('path', { class: 'd area' }), small = svg.add('path', { class: 'a area' });
  const arcs = [svg.add('path', { class: 'a bold' }), svg.add('path', { class: 'a bold' })];
  const base = svg.arrow('b bold'), one = svg.arrow('f bold'), product = svg.arrow('d heavy'), arrow = svg.arrow('a bold');
  const halo = svg.add('circle', { r: 14, class: 'a area', style: 'stroke-opacity:.5' });
  one.to(CX, CY, ...see([1, 0]));
  base.to(CX, CY, ...see(w));
  svg.add('text', { x: CX + U + 2, y: CY + 17, class: 'middle' }, '1');
  svg.add('text', { x: see(w)[0] + 15, y: see(w)[1] + 13, class: 'b strong middle' }, 'w');
  const names = [svg.add('text', { class: 'a strong middle' }, 'z'), svg.add('text', { class: 'd strong middle' }, 'z · w')];

  function draw() {
    const p = times(z, w), O = [0, 0], turn = angle(z) > 180 ? angle(z) - 360 : angle(z);
    svg.set(small, { d: `${path(O, [1, 0], z)}Z` });
    svg.set(big, { d: `${path(O, w, p)}Z` });
    svg.set(arcs[0], { d: arc(0.62, 0, turn) });
    svg.set(arcs[1], { d: arc(0.95, angle(w), turn) });
    for (const e of arcs) svg.show(e, long(z) > 0);
    arrow.to(CX, CY, ...see(z));
    product.to(CX, CY, ...see(p));
    svg.set(halo, { cx: see(z)[0], cy: see(z)[1] });
    [[z, 24, 23], [p, 28, 17]].forEach(([v, far, up], k) => {
      const l = long(v) || 1, [x, y] = see(v), level = k && Math.abs(v[1]) < 0.3 * l; // a level arrow has its name over it
      svg.set(names[k], { x: limit(level ? x - Math.sign(v[0]) * 16 : x + v[0] / l * far, 22, W - 22), y: limit(level ? y + (Math.hypot(v[0] - w[0], v[1] - w[1]) < 1.7 ? 24 : -12) : y - v[1] / l * up + 5, 14, H - 5) });
    });
    // z on w: one name for the place is enough.
    svg.show(names[0], z.join() !== w.join());
    svg.show(names[1], long(p) > 0.4 && Math.hypot(p[0] - z[0], p[1] - z[1]) > 1.1 && Math.hypot(p[0] - w[0], p[1] - w[1]) > 0.9);
  }
  stage.drawn(draw);
  /** From −180 to 180, so that angles that cancel out are seen to. */
  const own = (v) => (angle(v) > 180 ? angle(v) - 360 : angle(v));
  const polar = (c, letter, v, d = own(v)) => `[${c}:${letter}] = ${name(v)}: ${is(long(v)).replace('= ', '')} long, at ${is(d, 0).replace('= ', '')}°`;
  stage.numbers(() => `${polar('a', 'z', z)} | ${polar('b', 'w', w)} | ${polar('d', 'z · w', times(z, w), own(z) + own(w))}`);
  const set = ([x, y]) => { const l = Math.max(1, Math.hypot(x, y) / MOST), v = [x / l, y / l].map((n) => snap(n, 0.5)); if (long(v) <= 2.3) z = v; };
  stage.handle({
    at: () => see(z), to: (x, y) => set([(x - CX) / U, (CY - y) / U]),
    axes: ['Real part of z', 'Imaginary part of z'].map((label, i) => ({ label, min: -2, max: 2, step: 0.5, get: () => z[i], set: (v) => { const p = [...z]; p[i] = v; set(p); } })),
  });
  const go = (...v) => () => { z = v; stage.update(); };
  return {
    checks: { quarter: () => z.join() === '0,1', real: () => { const [x, y] = times(z, w); return y === 0 && x > 0; }, opposite: () => z.join() === '-2,0' },
    solve: { quarter: go(0, 1), real: go(2, -1), opposite: go(-2, 0) },
  };
});
