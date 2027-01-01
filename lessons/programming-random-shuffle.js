// Shuffling fairly: three cards and three swaps. In step k, the card at place k changes places with the one that the arrow points to. Every way to set the three arrows is
// one block in the heap of the order that comes out. If any place may be chosen, 27 ways fall on 6 orders, and that can't be even.
visual('programming-random-shuffle', (stage) => {
  const W = 360, CARDS = 'ABC', COLORS = 'abd', CX = (p) => 92 + p * 88, STEP = 61, TOP = 22, CY = (k) => TOP + k * STEP, BASE = 311, H = 330;
  const ORDERS = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
  let fair = 0, choice = [1, 1, 1], tried = new Set(); // choice: the place that each step swaps with, from 0. tried: the ways that were tried, '012' and so on
  const allowed = (k) => (fair ? [0, 1, 2].slice(k) : [0, 1, 2]);
  /** The cards after each step, and at the start. */
  function steps(list) { const out = [[...CARDS]]; list.forEach((j, k) => { const c = [...out.at(-1)]; [c[k], c[j]] = [c[j], c[k]]; out.push(c); }); return out; }
  const result = (list) => steps(list).at(-1).join('');
  const ways = () => allowed(0).flatMap((a) => allowed(1).flatMap((b) => allowed(2).map((c) => [a, b, c])));
  const key = () => choice.join(''), heap = (order) => [...tried].filter((w) => result([...w].map(Number)) === order);
  tried.add(key());
  const svg = stage.svg(W, H, 'Three cards in a row, swapped in three steps, and below them six heaps for the six orders'), g = svg.group();
  stage.drawn(() => {
    if (!stage.held) tried.add(key());
    g.clear();
    const rows = steps(choice);
    rows.forEach((cards, k) => {
      cards.forEach((c, p) => {
        g.add('rect', { x: CX(p) - 17, y: CY(k) - 15, width: 34, height: 30, rx: 8, class: `${COLORS[CARDS.indexOf(c)]} solid`, style: 'stroke:none' });
        g.add('text', { x: CX(p), y: CY(k) + 5.5, class: 'on middle', style: 'font-size:16px' }, c);
      });
      if (k === 3) { g.add('text', { x: 8, y: CY(3) + 5 }, 'result'); return; }
      // The step: from place k to the place of the grip.
      const y = CY(k) + STEP / 2, j = choice[k];
      g.add('text', { x: 8, y: y + 4.5, style: 'font-weight:600' }, `step ${k + 1}`);
      for (const p of allowed(k)) g.add('circle', { cx: CX(p), cy: y, r: 4, class: 'f solid plain' });
      if (j !== k) g.add('line', { x1: CX(k), x2: CX(j), y1: y, y2: y, class: 'e heavy' });
      g.add('circle', { cx: CX(k), cy: y, r: 6, class: 'e solid' });
      g.add('circle', { cx: CX(j), cy: y, r: 13, class: 'e halo' });
      g.add('circle', { cx: CX(j), cy: y, r: 8, class: 'e grip' });
    });
    ORDERS.forEach((o, i) => {
      const x = 30 + i * 60, now = result(choice) === o, list = heap(o);
      if (now) g.add('rect', { x: x - 25, y: BASE - 65, width: 50, height: 82, rx: 9, class: 'e area plain' });
      list.forEach((w, n) => g.add('rect', { x: x - 17, y: BASE - 11 - n * 11, width: 34, height: 9, rx: 3, class: w === key() ? 'e solid' : 'f solid', style: 'stroke:none' }));
      g.add('text', { x, y: BASE + 13, class: 'middle', style: 'font-weight:600;fill:var(--text);font-family:var(--mono)' }, o);
    });
  });
  [0, 1, 2].forEach((k) => {
    const set = (p) => { const can = allowed(k); choice[k] = can.reduce((best, q) => (Math.abs(q - p) < Math.abs(best - p) ? q : best)); };
    const h = stage.handle({
      at: () => [CX(choice[k]), CY(k) + STEP / 2], way: 'sideways', to: (x) => set((x - CX(0)) / 88),
      axes: [{ label: `Step ${k + 1}: the card at place ${k + 1} changes with place`, min: 1, max: 3, step: 1, get: () => choice[k] + 1, set: (v) => set(v - 1) }],
    });
    const show = () => h.show(allowed(k).length > 1);
    stage.again.push(show);
    show();
  });
  stage.numbers(() => { const n = ORDERS.map((o) => heap(o).length); return `ways tried: ${tried.size} of ${ways().length} | ways to each order: ${n.join(', ')}`; });
  stage.choice({ label: 'The card changes places with', options: ['Any place', 'Itself or later'], get: () => fair, set: (v) => { if (v !== fair) { fair = v; choice = [1, 1, 2].map((c, k) => Math.max(c, v ? k : 0)); tried = new Set([key()]); } } });
  stage.buttons([['All ways', () => { for (const w of ways()) tried.add(w.join('')); }]]);
  const every = () => tried.size === ways().length;
  const set = (f, c, all) => () => { [fair, choice] = [f, [...c]]; tried = new Set(all ? ways().map((w) => w.join('')) : [key()]); stage.update(); };
  return {
    checks: { cba: () => !stage.held && !fair && result(choice) === 'CBA', all: () => !stage.held && !fair && every(), fair: () => !stage.held && !!fair && every() },
    solve: { cba: set(0, [2, 1, 2], false), all: set(0, [2, 1, 2], true), fair: set(1, [1, 1, 2], true) },
    film: {
      cba: async (film) => { await film.set(0, 3); await film.set(2, 3); await film.wait(0.4); },
      all: async (film) => { await film.press('All ways', 1); },
      fair: async (film) => { await film.press('Itself or later', 0.6); await film.press('All ways', 1); },
    },
  };
});
