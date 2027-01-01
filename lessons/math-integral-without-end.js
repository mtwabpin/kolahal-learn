// An area without an end: under 1/x² and 1/x from 1 as far as one likes. Each doubling of the end brings one more piece, and the
// pieces are piled up beside the curves: one pile stays under 1, the other grows by the same height each time.
visual('math-integral-without-end', (stage) => {
  const W = 360, H = 324, MOST = 10, AXIS = 282, FLOOR = 250, UNIT = 32, PILES = { a: 264, b: 312 };
  const far = (k) => 2 ** k, small = (k) => 1 - 1 / far(k), large = (k) => k * Math.LN2;
  // How often the end was doubled.
  let k = 2;

  const svg = stage.svg(W, H, 'The curves 1/x and 1/x² with the area under them, and the same areas piled up');
  const plot = stage.plot({ svg, x: [0, 9], y: [0, 1.1], box: [34, 30, 236, 232], xStep: 2, yStep: 0.5 });
  const wide = plot.area((x) => 1 / x, 1, 4, 'b area plain'), narrow = plot.area((x) => 1 / (x * x), 1, 4, 'a area plain'), cuts = plot.inside.group();
  plot.curve((x) => 1 / x, 'b bold', 0.8);
  plot.curve((x) => 1 / (x * x), 'a bold', 0.8);
  svg.add('text', { x: plot.X(2.5), y: plot.Y(0.52), class: 'b strong' }, '1/x');
  // Under the curve, where it is clear of the other one: the arrow is not needed then.
  svg.add('text', { x: 150, y: 44, class: 'a strong' }, '1/x²');
  svg.add('path', { d: `M146 42C110 50 104 66 ${plot.X(1.25)} ${plot.Y(0.66)}`, class: 'a' });
  const on = svg.add('text', { x: 236, y: 196, class: 'end' });
  const piles = svg.group();
  for (const c of ['a', 'b']) svg.add('line', { x1: PILES[c] - 4, x2: PILES[c] + 32, y1: FLOOR, y2: FLOOR, class: 'axis' });
  svg.add('line', { x1: PILES.a - 8, x2: 348, y1: FLOOR - UNIT, y2: FLOOR - UNIT, class: 'dashed', style: 'stroke:var(--text)' });
  svg.add('text', { x: PILES.a - 12, y: FLOOR - UNIT + 5, class: 'strong end' }, '1');
  // The end, on a scale where each step doubles it.
  const X = (v) => 34 + v * 30;
  svg.add('line', { x1: X(0), x2: X(MOST), y1: AXIS, y2: AXIS, class: 'axis' });
  const reach = svg.add('line', { x1: X(0), y1: AXIS, y2: AXIS, class: 'e heavy' });
  for (let i = 0; i <= MOST; i++) {
    svg.add('line', { x1: X(i), x2: X(i), y1: AXIS - 5, y2: AXIS + 5, class: 'axis' });
    if (i % 2 === 0) svg.add('text', { x: X(i), y: AXIS + 30, class: 'middle' }, far(i));
  }
  const grip = [svg.add('circle', { cy: AXIS, r: 14, class: 'e halo' }), svg.add('circle', { cy: AXIS, r: 8, class: 'e grip' })];

  function draw() {
    const end = Math.min(far(k), 9);
    wide.redo((x) => 1 / x, 1, end);
    narrow.redo((x) => 1 / (x * x), 1, end);
    cuts.clear();
    piles.clear();
    for (let i = 0; i <= k && far(i) < 9; i++) cuts.add('line', { x1: plot.X(far(i)), x2: plot.X(far(i)), y1: plot.Y(0), y2: plot.Y(1 / far(i)), class: 'b' });
    for (let i = 0; i < k; i++) {
      for (const [c, sum] of [['a', small], ['b', large]]) {
        piles.add('rect', { x: PILES[c], y: FLOOR - sum(i + 1) * UNIT, width: 28, height: (sum(i + 1) - sum(i)) * UNIT, class: `${c} area`, style: 'stroke-width:1' });
      }
    }
    svg.show(on, k > 3);
    svg.set(on, {}, `on to ${far(k)} →`);
    svg.set(reach, { x2: X(k) });
    for (const g of grip) svg.set(g, { cx: X(k) });
  }
  stage.drawn(draw);
  stage.numbers(() => `from 1 to **${far(k)}** | [a:1/x²] ${is(small(k), 3)} | [b:1/x] ${is(large(k), 2)}`);
  const set = (v) => { k = limit(Math.round(v), 0, MOST); };
  stage.handle({ at: () => [X(k), AXIS], to: (x) => set((x - 34) / 30), way: 'sideways', axes: [{ label: 'The end of the area', min: 0, max: MOST, step: 1, get: () => k, set, say: (v) => say(far(v)) }] });
  const go = (v) => () => { set(v); stage.update(); };
  return { checks: { first: () => k === 1, nearly: () => small(k) > 0.99, over: () => large(k) > 6 }, solve: { first: go(1), nearly: go(7), over: go(9) } };
});
