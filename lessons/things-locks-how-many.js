// Every key there can be, as a square of its own. Each cut of the key picks one quarter of what the cut before it left.
visual('things-locks-how-many', (stage) => {
  const DEPTHS = 4, MOST = 5, MARKED = [2, 1, 3]; // the key that belongs to the marked square, with three cuts
  const cuts = [1, 2, 0, 1, 3];
  let count = 2, moved = new Set();
  const keys = () => DEPTHS ** count;
  /** The square that the first [n] cuts of [list] lead to: [column, row, how many there are on a side]. */
  const square = (list, n) => list.slice(0, n).reduce(([c, r, s], d) => [c * 2 + d % 2, r * 2 + Math.floor(d / 2), s * 2], [0, 0, 1]);

  const W = 360, H = 318, EDGE = 20, STEP = 11, LOW = 78, SIDE = 208, LEFT = 76, TOP = 102;
  const X = (i) => 98 + i * 57;
  const svg = stage.svg(W, H, 'A key, and below it a large square with a small square for every key there can be');
  const key = svg.add('path', { class: 'f area' });
  svg.add('circle', { cx: 22, cy: 48, r: 6, style: 'fill:var(--card)' });
  const grips = cuts.map(() => [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })]);
  const lines = Array.from({ length: MOST }, (_, k) => svg.add('path', { class: 'f', style: `stroke-width:${[2.5, 1.6, 1.1, 0.7, 0.5][k]};stroke-opacity:${[1, 0.9, 0.8, 0.7, 0.6][k]}` }));
  svg.add('rect', { x: LEFT, y: TOP, width: SIDE, height: SIDE, class: 'f bold' });
  const marked = svg.add('rect', { class: 'd area bold' }), picked = cuts.map((_, k) => svg.add('rect', { class: 'e area', style: `fill-opacity:${0.12 + 0.03 * k}` })), yours = svg.add('rect', { class: 'e solid plain' });
  const sign = svg.add('text', { class: 'd strong', x: LEFT + SIDE + 8 }, 'find it');
  lines.forEach((e, k) => {
    const n = 2 ** (k + 1), step = SIDE / n;
    svg.set(e, { d: Array.from({ length: n / 2 }, (_, j) => (2 * j + 1) * step).map((v) => `M${round(LEFT + v, 2)} ${TOP}v${SIDE}M${LEFT} ${round(TOP + v, 2)}h${SIDE}`).join('') });
  });

  const box = ([c, r, s]) => ({ x: LEFT + c * SIDE / s, y: TOP + r * SIDE / s, width: SIDE / s, height: SIDE / s });
  const edge = (i) => EDGE + cuts[i] * STEP, end = () => X(count - 1) + 24;
  function draw() {
    let d = `M58 ${LOW}V68A28 30 0 1 1 58 28V${EDGE - 6}`;
    for (let i = 0; i < count; i++) { const w = (edge(i) - EDGE + 6) * 0.45; d += `H${round(X(i) - 10 - w, 1)}L${X(i) - 10} ${edge(i)}H${X(i) + 10}L${round(X(i) + 10 + w, 1)} ${EDGE - 6}`; }
    svg.set(key, { d: `${d}H${Math.max(end(), X(count - 1) + 30)}L${end() + 2} ${LOW}Z` });
    cuts.forEach((_, i) => {
      for (const g of grips[i]) { svg.set(g, { cx: X(i), cy: edge(i) + 13 }); svg.show(g, i < count); }
      svg.show(lines[i], i < count);
      svg.show(picked[i], i < count);
      svg.set(picked[i], box(square(cuts, i + 1)));
      holds?.[i].show(i < count);
    });
    const [c, r, s] = square(cuts, count), q = box([c, r, s]), m = box(square(MARKED, 3));
    svg.set(yours, q);
    svg.set(marked, m);
    svg.set(sign, { y: m.y + m.height / 2 + 5 });
    for (const e of [marked, sign]) svg.show(e, count === 3);
  }
  let holds = null;
  const pull = (i, v) => { const to = limit(Math.round(v), 0, DEPTHS - 1); if (to !== cuts[i]) { cuts[i] = to; moved.add(i); } };
  stage.drawn(draw);
  holds = cuts.map((_, i) => stage.handle({
    at: () => [X(i), edge(i) + 13], to: (x, y) => pull(i, (y - 13 - EDGE) / STEP), way: 'upright',
    axes: [{ label: `Cut ${i + 1}`, min: 0, max: DEPTHS - 1, step: 1, get: () => cuts[i], set: (v) => pull(i, v), say: (v) => `depth ${v + 1} of ${DEPTHS}` }],
  }));
  stage.numbers(() => `${Array(count).fill(DEPTHS).join(' · ')}${count > 1 ? ` = ${keys()}` : ''} different keys | [e:yours] is one of them`);
  const many = (v) => { count = v; moved = new Set(); };
  stage.stepper({ label: 'Cuts in the key', min: 1, max: MOST, get: () => count, set: many });
  draw();
  return {
    checks: { three: () => count === 3, marked: () => count === 3 && MARKED.every((d, i) => cuts[i] === d), five: () => count === 5 && moved.has(0) && moved.has(4) },
    solve: {
      three: () => { many(3); stage.update(); },
      marked: () => { many(3); MARKED.forEach((d, i) => { cuts[i] = d; }); stage.update(); },
      five: () => { many(5); pull(4, (cuts[4] + 2) % 4); pull(0, (cuts[0] + 1) % 4); stage.update(); },
    },
    film: { five: async (film) => { await film.set(5, 5); await film.set(4, (cuts[4] + 2) % 4); await film.wait(0.5); await film.set(0, (cuts[0] + 1) % 4); } },
  };
});
