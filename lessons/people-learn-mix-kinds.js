// Mix the kinds: nine problems of three kinds on a sheet. A finger swaps the cards. Under each stands whether one has to find out what kind it is,
// or knows it from the card before. Below, what a study measured for a grouped and for a mixed sheet.
visual('people-learn-mix-kinds', (stage) => {
  const W = 360, H = 318, KINDS = [['area', 'a'], ['edge', 'b'], ['diagonal', 'd']], SIDES = [[3, 4], [6, 8], [5, 12]];
  const cards = [0, 0, 1, 1, 2, 0, 1, 2, 2].map((kind, i, all) => ({ kind, sides: SIDES[all.slice(0, i).filter((k) => k === kind).length] }));
  const X = (p) => 62 + 118 * (p % 3), Y = (p) => 32 + 70 * Math.floor(p / 3);
  let order = cards.map((_, i) => i), drag = null; // order: which card is at each place. drag: the card under a finger and where it is
  const placeOf = (i) => order.indexOf(i), kindAt = (p) => cards[order[p]].kind, asks = (p) => !p || kindAt(p) !== kindAt(p - 1), count = () => order.filter((_, p) => asks(p)).length;
  const swap = (i, p) => { const q = placeOf(i); if (p !== q) { const l = [...order]; [l[q], l[p]] = [l[p], l[q]]; order = l; } };
  const svg = stage.svg(W, H, 'Nine cards with a rectangle each, in three rows: the area, the edge or the diagonal is asked');
  const shapes = svg.group(), TEXT = 'stroke:none;fill:var(--text);font-weight:600';
  const BARS = [['grouped', 20, 'f'], ['mixed', 63, 'e']];
  svg.add('text', { x: 9, y: 233 }, 'right in a test one week later, as measured');
  const bars = BARS.map(([name, v, c], i) => {
    const y = 256 + 34 * i;
    svg.add('text', { x: 78, y: y + 5, class: 'end', style: 'fill:var(--text)' }, name);
    svg.add('line', { x1: 88, x2: 308, y1: y, y2: y, class: 'grid', style: 'stroke-width:14' });
    const bar = svg.add('line', { x1: 88, x2: 88 + 2.2 * v, y1: y, y2: y, class: c, style: 'stroke-width:14' });
    svg.add('text', { x: 318, y: y + 5, style: 'fill:var(--text);font-weight:600' }, `${v}%`);
    return bar;
  });
  function draw() {
    if (!stage.held) drag = null;
    shapes.clear();
    const list = [...order].sort((a, b) => (drag?.i === a) - (drag?.i === b));
    for (const i of list) {
      const p = placeOf(i), { kind, sides } = cards[i], [x, y] = drag?.i === i ? drag.at : [X(p), Y(p)], c = KINDS[kind][1], g = shapes.group({ class: c });
      g.add('rect', { x: x - 55, y: y - 27, width: 110, height: 54, rx: 12, class: c, style: `fill:color-mix(in srgb, var(--c) 12%, var(--card));stroke-opacity:.6${drag?.i === i ? ';stroke-width:2.5' : ''}` });
      // The rectangle of the problem, with what is asked in color.
      const [l, t, w, h] = [x - 46, y - 11, 34, 22];
      g.add('rect', { x: l, y: t, width: w, height: h, class: kind === 1 ? `${c} heavy` : `${c}${kind === 0 ? ' area' : ''}`, style: kind === 0 ? 'fill-opacity:.75' : null });
      if (kind === 2) g.add('line', { x1: l, y1: t + h, x2: l + w, y2: t, class: `${c} heavy` });
      g.add('text', { x: x - 4, y: y - 5, style: `${TEXT};font-size:14px` }, `${sides[0]} by ${sides[1]}`);
      g.add('text', { x: x - 4, y: y + 15, class: c, style: 'stroke:none' }, KINDS[kind][0]);
    }
    for (let p = 0; p < 9; p++) shapes.add('circle', { cx: X(p) + 48, cy: Y(p) - 20, r: 5.5, class: asks(p) ? 'e solid' : 'f', style: asks(p) ? null : 'fill:var(--card)' });
    const n = count();
    bars.forEach((b, i) => svg.set(b, { style: `stroke-width:14;stroke-opacity:${n === (i ? 9 : 3) ? 1 : 0.45}` }));
  }
  stage.drawn(draw);
  stage.numbers(() => `Cards of another kind than before: [e:${count()} of 9]`);
  cards.forEach((_, i) => {
    const place = (x, y) => limit(Math.round((x - 62) / 118), 0, 2) + 3 * limit(Math.round((y - 32) / 70), 0, 2);
    stage.handle({
      at: () => [X(placeOf(i)), Y(placeOf(i))],
      to: (x, y) => { drag = { i, at: [limit(x, 56, W - 56), limit(y, 28, 180)] }; goal = [i, place(x, y)]; },
      axes: [{ label: `Place of a card, ${KINDS[cards[i].kind][0]} of ${cards[i].sides.join(' by ')}`, min: 0, max: 8, step: 1, get: () => placeOf(i), set: (v) => swap(i, Math.round(v)), say: (v) => `place ${v + 1}` }],
    });
  });
  // The cards change places when the finger lets go: until then the others lie still.
  let goal = null;
  stage.again.push(() => { if (!stage.held && goal) { const [i, p] = goal; goal = null; swap(i, p); drag = null; stage.update(); } });
  const swaps = (...pairs) => () => { order = cards.map((_, i) => i); for (const [a, b] of pairs) [order[a], order[b]] = [order[b], order[a]]; stage.update(); };
  const pull = (film, a, b) => { const i = order[a]; return film.move([X(a), Y(a)], [X(b), Y(b)], 1, (x, y) => { if (Math.hypot(x - X(b), y - Y(b)) < 1) { drag = null; if (placeOf(i) !== b) swap(i, b); } else { stage.held = true; drag = { i, at: [x, y] }; draw(); stage.held = false; } }); };
  return {
    checks: { grouped: () => !stage.held && !goal && count() === 3, mixed: () => !stage.held && !goal && count() === 9 },
    solve: { grouped: swaps([2, 5], [4, 6]), mixed: swaps([2, 5], [4, 6], [1, 4], [1, 7]) },
    film: { grouped: async (film) => { await pull(film, 2, 5); await pull(film, 4, 6); }, mixed: async (film) => { await pull(film, 1, 4); await pull(film, 1, 7); } },
  };
});
