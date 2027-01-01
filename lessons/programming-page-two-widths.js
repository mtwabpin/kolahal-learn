// One page on a phone and on a large screen: the edge of the window is pulled, and two flags on the ruler say from which width there are two and three columns.
visual('programming-page-two-widths', (stage) => {
  const W = 360, H = 316, L = 10, SCALE = 0.34, RULER = 44, TOP = 66, BOTTOM = 240, CARD = 58, NEED = 240, LEAST = 320, WIDEST = 1000, APART = 160;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  const CATS = ['Miso', 'Fig', 'Luna', 'Otto', 'Nala', 'Kiki', 'Leo', 'Mimi', 'Pip'];
  let wide = 900, two = 400, three = 600; // all in px of the window

  // ---- The rules ----
  const columns = (w = wide) => (w >= three ? 3 : w >= two ? 2 : 1);
  const card = () => wide / columns();

  const X = (px) => L + px * SCALE;
  const svg = stage.svg(W, H, 'A window with cards of cats. Above it is a ruler with two flags, below it two lines of CSS');
  const cut = svg.add('clipPath', { id: 'page-two-widths-cut' }), hole = svg.add('rect', { x: L, y: TOP, width: 10, height: BOTTOM - TOP, rx: 10 });
  cut.append(hole);
  const shapes = svg.group(), page = svg.group({ 'clip-path': 'url(#page-two-widths-cut)' }), over = svg.group();
  function draw() {
    for (const g of [shapes, page, over]) g.clear();
    const n = columns(), w = card() * SCALE, fits = card() >= NEED, edge = X(wide);
    // The ruler: a band for one, two and three columns.
    [[0, two, 'f', 1], [two, three, 'a', 2], [three, WIDEST, 'd', 3]].forEach(([from, to, c, k]) => {
      shapes.add('rect', { x: X(from), y: RULER - 6, width: (to - from) * SCALE, height: 12, class: `${c} area plain`, style: `fill-opacity:${k === n ? 0.7 : 0.25}` });
    });
    for (const v of [0, 200, 400, 600, 800, 1000]) shapes.add('line', { x1: X(v), x2: X(v), y1: RULER + 6, y2: RULER + 11, class: 'f' });
    [[two, 'a'], [three, 'd']].forEach(([v, c], k) => {
      const x = X(v), later = Math.min(X(three) - 8, W - 56);
      over.add('circle', { cx: x, cy: RULER, r: 14, class: `${c} halo` });
      over.add('circle', { cx: x, cy: RULER, r: 9, class: `${c} grip` });
      over.add('text', { x: k ? later : Math.min(x + 8, later - 7), y: 20, class: `${c} ${k ? '' : 'end'}`, style: 'stroke:none;font-weight:600' }, `${v} px`);
    });
    // The window, as wide as it is pulled, and the cards in it.
    svg.set(hole, { width: Math.max(edge - L, 1) });
    CATS.forEach((name, i) => {
      const x = L + (i % n) * w, y = TOP + 4 + Math.floor(i / n) * CARD;
      if (y > BOTTOM) return;
      const g = page.group(), bx = x + 3, bw = w - 6;
      g.add('rect', { x: bx, y: y + 2, width: bw, height: CARD - 5, rx: 7, class: `${fits ? 'f' : 'c'} area`, style: 'fill-opacity:.16' });
      const cx = bx + 22, cy = y + CARD / 2 + 2;
      g.add('path', { d: `M${cx - 13} ${cy - 2}l1 -15l7 5h10l7 -5l1 15c0 18 -26 18 -26 0Z`, class: 'f area' });
      for (const s of [-5, 5]) g.add('circle', { cx: cx + s, cy: cy - 1, r: 1.6, class: 'f solid plain' });
      // A name that has no room is cut off at the edge of its card.
      const id = `page-two-widths-${i}`, own = g.add('clipPath', { id });
      own.append(g.add('rect', { x: bx, y, width: Math.max(bw - 2, 1), height: CARD }));
      g.add('text', { x: bx + 41, y: cy + 4, 'clip-path': `url(#${id})`, style: 'stroke:none;font-weight:600;font-size:14px;fill:var(--text)' }, name);
      for (let k = 0; k < 2 && w > 122; k++) g.add('line', { x1: bx + 82, x2: Math.min(bx + bw - 10, bx + (k ? 150 : 190)), y1: cy - 5 + k * 11, y2: cy - 5 + k * 11, class: 'f', style: 'stroke-width:3;stroke-opacity:.45' });
    });
    shapes.add('line', { x1: edge, x2: edge, y1: RULER + 7, y2: TOP, class: 'e dashed' });
    over.add('rect', { x: L, y: TOP, width: edge - L, height: BOTTOM - TOP, rx: 10, class: 'f bold' });
    over.add('circle', { cx: edge, cy: 170, r: 14, class: 'e halo' });
    over.add('circle', { cx: edge, cy: 170, r: 8, class: 'e grip' });
    // The code: a rule counts from its width on, and the later one wins.
    [[two, 'a', '1fr 1fr', 2], [three, 'd', '1fr 1fr 1fr', 3]].forEach(([v, c, how, k], i) => {
      const y = 264 + i * 34;
      shapes.add('rect', { x: 4, y: y - 14, width: W - 8, height: 30, rx: 8, class: `${c} area ${n === k ? 'bold' : 'plain'}`, style: `fill-opacity:${n === k ? 0.25 : 0.12}` });
      shapes.add('text', { x: 12, y: y + 5.5, style: MONO }, `@media (min-width: ${v}px)`);
      shapes.add('text', { x: W - 12, y: y + 5.5, class: 'end', style: MONO }, how);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Window [e:${wide} px] | ${columns()} ${columns() === 1 ? 'column' : 'columns'} | cards ${card() >= NEED ? `${exact(card(), 0) ? '' : '≈ '}${say(card(), 0)} px` : `[c:${exact(card(), 0) ? '' : '≈ '}${say(card(), 0)} px, too narrow]`}`);
  const axis = (label, min, max, get, set) => [{ label, min, max, step: 20, get, set }];
  // The flag for two columns pushes the other one along, so that it never stops without a reason to be seen.
  const setTwo = (v) => { two = limit(v, 400, WIDEST - APART); three = Math.max(three, two + APART); }, setThree = (v) => { three = limit(v, two + APART, WIDEST); }, setWide = (v) => { wide = limit(v, LEAST, WIDEST); };
  const px = (x) => snap((x - L) / SCALE, 20);
  stage.handle({ at: () => [X(two), RULER], way: 'sideways', to: (x) => setTwo(px(x)), axes: axis('Two columns from this width on', 400, WIDEST - APART, () => two, setTwo) });
  stage.handle({ at: () => [X(three), RULER], way: 'sideways', to: (x) => setThree(px(x)), axes: axis('Three columns from this width on', 400 + APART, WIDEST, () => three, setThree) });
  stage.handle({ at: () => [X(wide), 170], way: 'sideways', to: (x) => setWide(px(x)), axes: axis('Width of the window in pixels', LEAST, WIDEST, () => wide, setWide) });
  const set = (w, a, b) => () => { [wide, two, three] = [w, a, b]; stage.update(); };
  return {
    checks: {
      phone: () => !stage.held && wide === 360,
      fit: () => !stage.held && two === 2 * NEED && three === 3 * NEED,
      tablet: () => !stage.held && wide === 800 && columns() === 2,
    },
    solve: { phone: set(360, 400, 600), fit: set(720, 480, 720), tablet: set(800, 480, 900) },
    film: {
      // The later flag goes first, so that the other doesn't push it.
      fit: async (film) => { await film.set(1, 720); await film.set(0, 480); await film.set(2, 720); },
    },
  };
});
