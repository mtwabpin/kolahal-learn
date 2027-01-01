// Two short lists of numbers and the table of all their products. The sums along the slanted lines are the convolution. The finger changes the upper list and moves the line.
visual('engineering-convolution-table', (stage) => {
  const MOST = 4, b = [2, 0, 1];
  let a = [1, 2, 3], k = 0;

  // ---- The numbers ----
  const result = () => { const out = [0, 0, 0, 0, 0]; a.forEach((v, i) => b.forEach((w, j) => { out[i + j] += v * w; })); return out; };
  const same = (list) => result().join() === list.join();

  const svg = stage.svg(360, 322, 'A table of nine products with a slanted band, and five sums below it');
  const X = (i) => 124 + i * 72, Y = (j) => 96 + j * 46, R = (n) => 52 + n * 64, ROW = 250, BAR = 292;
  const band = svg.add('path', { class: 'd', style: 'stroke-width:38;stroke-opacity:.28;stroke-linecap:round' }), lead = svg.add('path', { class: 'd dashed bold' });
  const chosen = svg.add('rect', { width: 48, height: 34, rx: 10, y: ROW - 17, class: 'd area' });
  svg.add('path', { d: `M84 72H${X(2) + 30}M84 72V${Y(2) + 22}`, class: 'f' });
  b.forEach((v, j) => svg.add('text', { x: 56, y: Y(j) + 6, class: 'b middle strong', style: 'font-size:19px' }, v));
  const cells = a.map((_, i) => b.map((_, j) => svg.add('text', { x: X(i), y: Y(j) + 6, class: 'middle', style: 'font-size:17px' })));
  const sums = [0, 1, 2, 3, 4].map((n) => svg.add('text', { x: R(n), y: ROW + 6, class: 'd middle strong', style: 'font-size:19px' }));
  const place = (i) => [X(i), 53 - a[i] * 8], tiles = a.map((_, i) => [svg.add('path', { d: `M${X(i)} 53V21`, class: 'f' }), svg.add('circle', { r: 15, class: 'a solid' }), svg.add('text', { class: 'middle on', style: 'font-size:17px' })]);
  svg.add('path', { d: `M${R(0)} ${BAR}H${R(4)}`, class: 'f' });
  const grips = [svg.add('circle', { r: 14, class: 'd halo' }), svg.add('circle', { r: 8, class: 'd grip' })];

  stage.drawn(() => {
    const r = result(), on = [0, 1, 2].filter((i) => k - i >= 0 && k - i <= 2), [p, q] = [on[0], on.at(-1)];
    svg.set(band, { d: `M${X(q)} ${Y(k - q)}L${X(p) - 0.1} ${Y(k - p)}` });
    svg.set(lead, { d: `M${X(p) - (k < 3 ? 20 : 12)} ${Y(k - p) + 20}L${R(k)} ${ROW - 19}` });
    svg.set(chosen, { x: R(k) - 24 });
    cells.forEach((col, i) => col.forEach((t, j) => svg.set(t, { class: i + j === k ? 'middle strong d' : 'middle', style: 'font-size:17px' }, a[i] * b[j])));
    sums.forEach((t, n) => svg.set(t, {}, r[n]));
    tiles.forEach(([, c, t], i) => { const [x, y] = place(i); svg.set(c, { cx: x, cy: y }); svg.set(t, { x, y: y + 6 }, a[i]); });
    for (const g of grips) svg.set(g, { cx: R(k), cy: BAR });
  });
  stage.numbers(() => `[d:Result ${k}]: ${a.map((v, i) => (b[k - i] === undefined ? '' : `[a:${v}] · [b:${b[k - i]}]`)).filter(Boolean).join(' + ')} = ${result()[k]}`);
  const pick = (v) => { k = limit(Math.round(v), 0, 4); };
  stage.handle({ at: () => [R(k), BAR], way: 'sideways', to: (x) => pick((x - R(0)) / 64), axes: [{ label: 'Which result', min: 0, max: 4, step: 1, get: () => k, set: pick }] });
  a.forEach((_, i) => {
    const set = (v) => { a = a.map((w, n) => (n === i ? limit(Math.round(v), 0, MOST) : w)); };
    stage.handle({ at: () => place(i), way: 'upright', to: (_, y) => set((53 - y) / 8), axes: [{ label: `Number ${i} of the upper list`, min: 0, max: MOST, step: 1, get: () => a[i], set }] });
  });
  const go = (...v) => () => { a = v; stage.update(); };
  return {
    checks: {
      middle: () => !stage.held && k === 2,
      back: () => !stage.held && same([4, 2, 2, 1, 0]),
      one: () => !stage.held && a.filter((v) => v === 1).length === 1 && a.filter((v) => v === 0).length === 2,
    },
    solve: { middle: () => { k = 2; stage.update(); }, back: go(2, 1, 0), one: go(0, 1, 0) },
  };
});
