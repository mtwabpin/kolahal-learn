// A square with the side 3 that grows by δ. What is added is two strips and a corner. Below, the three pieces lie in a row that is 7 long and δ high:
// the corner has a slot that is 1 long. While it fits into its slot, the added area is at most 7δ. Both drawings have the same scale.
visual('math-epsilon-strips', (stage) => {
  const A = 3, U = 44, X0 = 22, Y0 = 210, ROW = 312, SIZES = [3.5, 1.4, 0.7];
  let size = 0, d = 0.9;
  const e = () => SIZES[size], added = (v = d) => (A + v) ** 2 - A * A, slots = () => (2 * A + 1) * d;

  const svg = stage.svg(360, 330, 'A square that has grown by a strip on two sides and a corner, and below it the same pieces in a row');
  const shape = (className) => svg.add('rect', { class: className });
  svg.add('rect', { x: X0, y: Y0 - A * U, width: A * U, height: A * U, class: 'f area' });
  svg.add('text', { x: X0 + A * U / 2, y: Y0 - A * U / 2 + 5, class: 'strong middle' }, '3 · 3 = 9');
  svg.add('text', { x: X0 + A * U / 2, y: Y0 + 18, class: 'middle' }, '3');
  const right = shape('a area'), top = shape('a area'), corner = shape('b area'), low = [shape('a area'), shape('a area')], slot = svg.add('rect', { class: 'dashed', style: 'stroke:var(--text)' }), last = shape('b area');
  const may = svg.add('path', { class: 'd bold dashed' }), word = svg.add('text', { class: 'd strong end', x: 350 });
  svg.add('path', { d: `M${X0} ${ROW}H${X0 + 7 * U}`, class: 'axis' });
  [[1.5, '3'], [4.5, '3'], [6.5, '1']].forEach(([x, t]) => svg.add('text', { x: X0 + x * U, y: ROW + 15, class: 'middle' }, t));
  const side = svg.add('text', { class: 'middle' }, 'δ'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const P = () => [X0 + (A + d) * U, Y0 - (A + d) * U];
  stage.drawn(() => {
    const s = d * U, x = X0 + A * U, y = Y0 - A * U, [px, py] = P();
    svg.set(right, { x, y, width: s, height: A * U });
    svg.set(top, { x: X0, y: y - s, width: A * U, height: s });
    svg.set(corner, { x, y: y - s, width: s, height: s });
    low.forEach((r, i) => svg.set(r, { x: X0 + i * A * U, y: ROW - s, width: A * U, height: s }));
    svg.set(slot, { x: X0 + 6 * U, y: ROW - s, width: U, height: s });
    svg.set(last, { x: X0 + 6 * U, y: ROW - s, width: s, height: s });
    const h = ROW - e() / 7 * U;
    svg.set(may, { d: `M${X0} ${h}H${X0 + 7 * U}` });
    svg.set(word, { y: ROW - 76 }, `dashed: ε/7 = ${say(e() / 7)}`);
    svg.set(side, { x: x + s / 2, y: Y0 + 18 });
    for (const g of [halo, grip]) svg.set(g, { cx: px, cy: py });
  });
  stage.numbers(() => `δ = ${say(d)} | added area ${is(added())} | row with its slot: 7δ = ${say(slots())}`);
  const put = (v) => { const to = e() / 7; d = Math.abs(v - to) < 0.1 ? round(to) : limit(snap(v, 0.02), 0.02, 1.4); }; // it catches at the dashed line
  stage.handle({ at: P, to: (x, y) => put(((x - X0) / U + (Y0 - y) / U) / 2 - A), axes: [{ label: 'δ, how much longer the side is', min: 0.02, max: 1.4, step: 0.02, get: () => d, set: put }] });
  stage.choice({ label: 'ε, how much area may be added', options: SIZES.map((s) => `ε = ${s}`), get: () => size, set: (i) => { size = i; } });
  const go = (i, v) => () => { [size, d] = [i, v]; stage.update(); };
  return {
    checks: {
      near: () => !stage.held && size === 0 && added() < 3.5 && added() > 2.4,
      line: () => !stage.held && size === 1 && Math.abs(d - 0.2) < 1e-6,
      out: () => !stage.held && d > 1.05,
    },
    solve: { near: go(0, 0.5), line: go(1, 0.2), out: go(1, 1.3) },
  };
});
