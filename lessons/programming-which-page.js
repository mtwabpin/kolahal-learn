// Which page is about the words that are searched? Bars count them on eight pages. A finger pulls how much each word counts, and the pages change places.
visual('programming-which-page', (stage) => {
  const W = 360, H = 312, WIDE = 66, LEVER = 50, TOP = 92, ROW = 27, BAR = 124, MOST = 3;
  const WORDS = [['the', 'a', 12], ['blue', 'b', 138], ['whale', 'c', 264]];
  // How often the three words are on each page. Each page has 200 words.
  const PAGES = [['Blue whales', 4, 2, 5], ['The night bus', 14, 0, 0], ['Painting a wall', 7, 6, 0], ['Sea and sky', 7, 5, 0], ['Old trains', 10, 0, 0], ['Chess for two', 9, 0, 0], ['Making cheese', 8, 0, 0], ['My first jeans', 5, 3, 0]];
  let own = [1, 1, 1], rare = false, bus = 0; // own: what a word counts, by hand. bus: how often "whale" was written on the page about the bus
  const counts = () => PAGES.map(([name, ...n], i) => ({ name, i, n: i === 1 ? [n[0], n[1], bus] : n }));
  const pagesWith = (w) => counts().filter((p) => p.n[w] > 0).length;
  /** How much a word counts: by hand, or by how rare it is, which is how often the 8 pages are halved until those with the word are left. */
  const weight = (w) => (rare ? Math.log2(PAGES.length / pagesWith(w)) : own[w]);
  const ranked = () => counts().map((p) => ({ ...p, points: p.n.reduce((s, n, w) => s + n * weight(w), 0) })).sort((p, q) => q.points - p.points || p.i - q.i);
  const first = (i) => { const [p, q] = ranked(); return p.i === i && p.points > q.points + 1e-9; };
  const svg = stage.svg(W, H, 'Three words with how much each one counts, and under them eight pages with their points, the best on top');
  const shapes = svg.group(), leverAt = (w) => WORDS[w][2] + 8 + weight(w) / MOST * WIDE;
  function draw() {
    shapes.clear();
    WORDS.forEach(([word, c, x], w) => {
      shapes.add('text', { x, y: 14, class: `${c} strong` }, word);
      shapes.add('text', { x, y: 31 }, `counts ${say(weight(w), 1)}`);
      shapes.add('line', { x1: x + 8, x2: x + 8 + WIDE, y1: LEVER, y2: LEVER, class: 'grid', style: 'stroke-width:8' });
      if (weight(w) > 0) shapes.add('line', { x1: x + 8, x2: leverAt(w), y1: LEVER, y2: LEVER, class: c, style: 'stroke-width:8' });
      if (rare) { shapes.add('text', { x, y: LEVER + 24 }, `on ${pagesWith(w)} of 8`); return; }
      shapes.add('circle', { cx: leverAt(w), cy: LEVER, r: 14, class: `${c} halo` });
      shapes.add('circle', { cx: leverAt(w), cy: LEVER, r: 8, class: `${c} grip` });
    });
    const list = ranked(), scale = (W - BAR - 34) / Math.max(20, list[0].points);
    list.forEach((p, k) => {
      const y = TOP + k * ROW, bold = `fill:var(--text);font-weight:${k ? 400 : 700}`;
      shapes.add('text', { x: 2, y: y + 15, style: bold }, p.name);
      let x = BAR;
      p.n.forEach((n, w) => {
        const wide = n * weight(w) * scale;
        if (wide > 0.5) shapes.add('rect', { x, y: y + 1, width: wide, height: ROW - 8, rx: 3, class: `${WORDS[w][1]} area` });
        x += wide;
      });
      shapes.add('text', { x: x + 6, y: y + 15, style: bold }, say(p.points, 1));
    });
  }
  stage.drawn(draw);
  const grips = WORDS.map(([word, , x], w) => stage.handle({
    at: () => [leverAt(w), LEVER], way: 'sideways',
    to: (px) => { if (!rare) own[w] = limit(snap((px - x - 8) / WIDE * MOST, 0.5), 0, MOST); },
    axes: [{ label: `How much "${word}" counts`, min: 0, max: MOST, step: 0.5, get: () => own[w], set: (v) => { own[w] = v; } }],
  }));
  stage.again.push(() => grips.forEach((g) => g.show(!rare)));
  stage.numbers(() => `Search: [a:the] [b:blue] [c:whale]`);
  stage.choice({ label: 'What a word counts', options: ['By hand', 'By how rare it is'], get: () => Number(rare), set: (i) => { rare = i === 1; } });
  stage.stepper({ label: '"whale" on the bus page', color: 'c', min: 0, max: 12, get: () => bus, set: (v) => { bus = v; } });
  const set = (w, r, b) => () => { [own, rare, bus] = [[...w], r, b]; stage.update(); };
  return {
    checks: {
      whales: () => !rare && bus === 0 && first(0) && !stage.held,
      alone: () => !rare && bus === 0 && own.filter((v) => v === 0).length === 2 && first(0) && !stage.held,
      trick: () => rare && first(1),
    },
    solve: { whales: set([1, 1, 2], false, 0), alone: set([0, 0, 2], false, 0), trick: set([0, 0, 2], true, 7) },
  };
});
