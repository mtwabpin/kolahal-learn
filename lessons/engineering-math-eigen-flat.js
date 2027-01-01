// The characteristic equation: λ is taken off the diagonal, and the parallelogram of the two columns gets flat at the eigenvalues. Below, its area over λ.
visual('engineering-math-eigen-flat', (stage) => {
  const W = 360, H = 330, U = 19, CX = 170, CY = 104, MAX = 7;
  const ALL = [{ name: 'A', m: [[4, 1], [2, 3]], zeros: [2, 5] }, { name: 'B', m: [[3, -1], [1, 3]], zeros: [] }];
  let which = 0, k = 0;
  const found = new Set();

  // ---- The numbers ----
  const less = (l = k) => { const [[a, b], [c, d]] = ALL[which].m; return [[a - l, b], [c, d - l]]; };
  const area = (l = k) => { const [[a, b], [c, d]] = less(l); return a * d - b * c; };
  const flat = () => Math.abs(area()) < 1e-6;

  // ---- The drawing ----
  const at = (x, y) => [CX + x * U, CY - y * U], path = (list) => `M${list.map((p) => at(...p).map((n) => n.toFixed(1)).join(' ')).join('L')}`;
  const svg = stage.svg(W, H, 'The parallelogram of the two columns of a matrix, and under it a curve of its area');
  for (let i = -8; i <= 9; i++) svg.add('path', { d: `M${CX + i * U} 6V186`, class: i ? 'grid' : 'axis' });
  for (let i = -4; i <= 5; i++) svg.add('path', { d: `M${CX - 8 * U} ${CY - i * U}H${CX + 9 * U}`, class: i ? 'grid' : 'axis' });
  const shape = svg.add('path', { class: 'd area' });
  const columns = ['a', 'b'].map((c) => svg.arrow(`${c} heavy`));
  const size = svg.add('text', { x: 22, y: 26, class: 'd strong' });
  const plot = stage.plot({ svg, x: [0, MAX], y: [-3.4, 11], box: [34, 200, 340, 308], yStep: 5, xStep: 1, grid: false, numbers: false });
  // The numbers stand under the curve, which would cross them at the axis.
  for (let i = 0; i <= MAX; i++) svg.add('text', { x: plot.X(i), y: 325, class: 'middle' }, i);
  svg.add('path', { d: Array.from({ length: MAX + 1 }, (_, i) => `M${plot.X(i)} ${plot.Y(0) - 3}v6`).join(''), class: 'f' });
  const curve = plot.curve((l) => area(l), 'd bold');
  svg.add('text', { x: 346, y: plot.Y(0) + 5, class: 'e strong' }, 'λ');
  svg.add('text', { x: 42, y: 210, class: 'd' }, 'area');
  const marks = [0, 1].map(() => svg.add('circle', { r: 6, class: 'd dot' }));
  const stem = svg.add('path', { class: 'd bold' }), dot = svg.add('circle', { r: 5, class: 'd dot' });
  const grip = svg.add('circle', { r: 8, class: 'e grip' }), halo = svg.add('circle', { r: 14, class: 'e halo' });
  let shown = -1;
  function draw() {
    if (flat() && !stage.held) found.add(k);
    if (shown !== which) { shown = which; curve.redo((l) => area(l)); }
    const [[a, b], [c, d]] = less(), s = round(area(), 2), color = s < 0 ? 'c' : 'd';
    svg.set(shape, { d: `${path([[0, 0], [a, c], [a + b, c + d], [b, d]])}Z`, class: `${color} area${s ? '' : ' heavy'}` });
    const o = at(0, 0);
    columns[0].to(...o, ...at(a, c));
    columns[1].to(...o, ...at(b, d));
    svg.set(size, { class: `${color} strong` }, s ? `area ${is(s, 1)}` : 'flat: area = 0');
    ALL[0].zeros.forEach((z, i) => { svg.show(marks[i], !which && found.has(z)); svg.set(marks[i], { cx: plot.X(z), cy: plot.Y(0) }); });
    const x = plot.X(k), y = plot.Y(0), top = limit(plot.Y(area()), plot.top, plot.bottom);
    svg.set(stem, { d: `M${x} ${y}V${top}`, class: `${color} bold` });
    svg.set(dot, { cx: x, cy: top, class: `${color} dot` });
    svg.show(dot, area() <= 11 && !flat());
    for (const e of [grip, halo]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const m = less().map((row) => row.map((n) => say(n).replace('−', '-')));
    return `$${ALL[which].name} - \\e{λ}I = \\matrix{\\a{${m[0][0]}} & \\b{${m[0][1]}} \\\\ \\a{${m[1][0]}} & \\b{${m[1][1]}}}$ | [e:λ] ${is(k)}`;
  });
  stage.handle({
    at: () => [plot.X(k), plot.Y(0)], way: 'sideways',
    to: (x) => { const v = plot.xAt(x), near = [2, 3, 5].find((n) => Math.abs(n - v) < 0.13); k = limit(near ?? snap(v, 0.05), 0, MAX); },
    axes: [{ label: 'λ', min: 0, max: MAX, step: 0.1, get: () => k, set: (v) => { k = limit(round(v, 2), 0, MAX); }, say: () => `${say(k)}, area ${say(area(), 1)}` }],
  });
  stage.choice({ label: 'The matrix', options: ['Matrix A', 'Matrix B'], get: () => which, set: (i) => { if (i !== which) { which = i; k = 0; } } });
  const go = (i, v) => () => { which = i; k = v; stage.update(); };
  return {
    checks: {
      flat: () => !stage.held && !which && flat(),
      both: () => !stage.held && !which && flat() && found.size === 2,
      least: () => !stage.held && which === 1 && Math.abs(k - 3) < 0.051,
    },
    solve: { flat: go(0, 2), both: () => { go(0, found.has(5) ? 2 : 5)(); }, least: go(1, 3) },
  };
});
