// Filling an atom with electrons: a box for each orbital, as high as its energy. A tap puts an electron in, a third tap
// takes both out. The line below says whether they could be lower.
visual('chemistry-orbital-boxes', (stage) => {
  const NAMES = `hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminum silicon phosphorus sulfur
    chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc`.split(/\s+/);
  // In the order they fill. The heights show the order and aren't to scale.
  const ROWS = [['1s', 1, 298], ['2s', 1, 238], ['2p', 3, 208], ['3s', 1, 160], ['3p', 3, 130], ['4s', 1, 82], ['3d', 5, 42]];
  const W = 360, H = 322, WIDE = 42, TALL = 32, LEFT = { s: 44, p: 122, d: 146 };
  const boxes = ROWS.flatMap(([name, many, y], row) => Array.from({ length: many }, (_, i) => ({ row, x: LEFT[name[1]] + WIDE * (i + 0.5), y, n: 0 })));
  const of = (row) => boxes.filter((b) => b.row === row), inRow = (row) => of(row).reduce((s, b) => s + b.n, 0), count = () => boxes.reduce((s, b) => s + b.n, 0);
  /** How many electrons each row has when the atom's energy is lowest. Two atoms of these thirty are exceptions: chromium and copper. */
  function lowest(n) {
    const all = n, list = ROWS.map(([, many]) => { const k = Math.min(n, 2 * many); n -= k; return k; });
    if (all === 24 || all === 29) { list[5]--; list[6]++; }
    return list;
  }
  /** What could still be better, or null. */
  function wrong() {
    const goal = lowest(count());
    if (ROWS.some((_, r) => inRow(r) !== goal[r])) return [24, 29].includes(count()) && inRow(5) === 2 ? 'an exception: one from 4s goes to 3d' : 'one could go lower';
    if (ROWS.some((_, r) => of(r).some((b) => b.n === 2) && of(r).some((b) => b.n === 0))) return 'two share a box beside a free one';
    return null;
  }
  function fill(n) { const goal = lowest(n); ROWS.forEach((_, r) => { const mine = of(r); mine.forEach((b, i) => { b.n = goal[r] > i ? 1 + (goal[r] > i + mine.length ? 1 : 0) : 0; }); }); }
  fill(2);

  const svg = stage.svg(W, H, 'Boxes for electrons, those of higher energy further up');
  svg.arrow('f').to(14, 312, 14, 26);
  svg.add('text', { x: 6, y: 16 }, 'energy');
  for (const [name, many, y] of ROWS) svg.add('text', { x: LEFT[name[1]] - 7, y: y + 5, class: 'strong end' }, name);
  const things = boxes.map((b) => {
    const box = svg.add('rect', { x: b.x - WIDE / 2 + 1, y: b.y - TALL / 2, width: WIDE - 2, height: TALL, rx: 6 });
    return { box, up: svg.arrow('a bold'), down: svg.arrow('a bold') };
  });
  function draw() {
    boxes.forEach((b, i) => {
      const t = things[i];
      svg.set(t.box, { class: b.n ? 'a area' : 'axis', style: b.n ? null : 'fill:var(--card)' });
      t.up.to(b.x - 7, b.y + 11, b.x - 7, b.y - 11, 9);
      t.down.to(b.x + 7, b.y - 11, b.x + 7, b.y + 11, 9);
      t.up.show(b.n > 0);
      t.down.show(b.n > 1);
    });
  }
  stage.drawn(draw);
  stage.tap((x, y) => {
    const near = boxes.map((b) => [Math.max(Math.abs(b.x - x) / 21, Math.abs(b.y - y) / 25), b]).sort((p, q) => p[0] - q[0])[0];
    if (near[0] > 1.05) return;
    near[1].n = (near[1].n + 1) % 3;
    stage.update();
  });
  stage.numbers(() => { const n = count(), w = wrong(); return `[a:${n} electron${n === 1 ? '' : 's'}]${n ? `: **${NAMES[n - 1]}**` : ''} | ${!n ? 'tap a box' : w ?? '[d:lowest energy]'}`; });
  stage.buttons([['Empty', () => fill(0)], ['As in neon', () => fill(10)], ['As in argon', () => fill(18)]]);
  const at = (row, i = 0) => { const b = of(row)[i]; return [b.x, b.y]; };
  const is = (n) => () => count() === n && !wrong(), go = (n) => () => { fill(n); stage.update(); };
  return {
    checks: { carbon: is(6), oxygen: is(8), scandium: is(21) },
    solve: { carbon: go(6), oxygen: go(8), scandium: go(21) },
    film: {
      carbon: async (film) => { for (const p of [at(1), at(1), at(2, 0), at(2, 1)]) await film.tap(...p); },
      oxygen: async (film) => { for (const p of [at(2, 2), at(2, 0)]) await film.tap(...p); },
      scandium: async (film) => { await film.press('As in argon', 0.6); for (const p of [at(5), at(5), at(6, 0)]) await film.tap(...p); },
    },
  };
});
