// Layers of rock as a calendar: a cliff, and five things that happened there as cards. The finger puts the cards in an order, and
// beside them is the cliff that this order would make. It has to become the real one.
visual('physics-rock-layers', (stage) => {
  const CARDS = [
    { id: 'sand', words: ['Sand'], color: 'b' },
    { id: 'mud', words: ['Mud'], color: 'd' },
    { id: 'lime', words: ['Limestone'], color: 'a' },
    { id: 'tilt', words: ['Tilted, then', 'worn flat'] },
    { id: 'magma', words: ['Magma', 'in a crack'], color: 'c' },
  ];
  const CLIFFS = [['sand', 'mud', 'lime', 'tilt', 'magma'], ['mud', 'lime', 'magma', 'tilt', 'sand'], ['lime', 'tilt', 'sand', 'magma', 'mud']];
  const NAMES = Object.fromEntries(CARDS.map((c) => [c.id, c.words.join(' ')]));
  let order = ['tilt', 'lime', 'magma', 'sand', 'mud'], cliff = 0, pulled = null, pulledTo = 0; // order: the first is the oldest

  // ---- The numbers: what an order of events makes ----
  const WIDE = 208, N = 42, THICK = 27, CRACK = [23, 27], RISE = 46;
  /** The layers, oldest first: each with the height of its lower and upper edge in N + 1 places. The crack is one over a few places. */
  function make(list) {
    const flat = (v) => Array(N + 1).fill(v), layers = [{ id: 'base', low: flat(-80), top: flat(25) }];
    let level = 25; // the ground is flat after each event
    for (const id of list) {
      if (id === 'tilt') {
        for (const l of layers) for (const edge of [l.low, l.top]) edge.forEach((v, i) => { edge[i] = Math.min(level, v + RISE * i / N); });
      } else if (id === 'magma') layers.push({ id, low: flat(-80), top: flat(level), from: CRACK[0], to: CRACK[1] });
      else { layers.push({ id, low: flat(level), top: flat(level + THICK) }); level += THICK; }
    }
    return layers;
  }
  /** Two orders can make the same cliff, such as the last two events of the first one. Then both are right. */
  const key = (list) => JSON.stringify(make(list).map(({ id, top }) => [id, top]).sort((p, q) => (p[0] < q[0] ? -1 : 1)));
  const same = (a, b) => key(a) === key(b);

  // ---- The drawing ----
  const W = 360, H = 330, TALL = 134, X = 148, PITCH = 59, FIRST = 18;
  const svg = stage.svg(W, H, 'Five events as cards in an order, a cliff, and the cliff that this order makes');
  const pattern = (id, size, d, color) => { const p = svg.add('pattern', { id: `rock-layers-${id}`, width: size[0], height: size[1], patternUnits: 'userSpaceOnUse' }); p.append(svg.add('path', { d, class: color, style: 'stroke-width:1.6' })); };
  pattern('sand', [9, 8], 'M2 2h.1M6.5 6h.1', 'b');
  pattern('mud', [16, 8], 'M1 2h7M9 6h6', 'd');
  pattern('lime', [20, 12], 'M0 .8H20M0 6.8H20M5 1v6M15 7v5', 'a');
  function picture(y, label) {
    svg.add('text', { x: X, y: y - 6 }, label);
    const id = `rock-layers-${y}`, clip = svg.add('clipPath', { id });
    clip.append(svg.add('rect', { x: X, y, width: WIDE, height: TALL, rx: 10 }));
    svg.add('rect', { x: X, y, width: WIDE, height: TALL, rx: 10, class: 'a area plain', style: 'fill-opacity:.1' });
    const g = svg.group({ 'clip-path': `url(#${id})` });
    return (list) => {
      g.clear();
      for (const l of make(list)) {
        const places = Array.from({ length: N + 1 }, (_, i) => i).filter((i) => i >= (l.from ?? 0) && i <= (l.to ?? N));
        const p = (i, edge) => `${(X + i * WIDE / N).toFixed(1)} ${(y + TALL - edge[i]).toFixed(1)}`;
        const d = `M${places.map((i) => p(i, l.top)).join('L')}L${places.reverse().map((i) => p(i, l.low)).join('L')}Z`, color = CARDS.find((c) => c.id === l.id)?.color ?? 'f';
        g.add('path', { d, style: 'fill:var(--card);stroke:none' });
        g.add('path', { d, class: `${color} area`, style: `fill-opacity:${l.id === 'magma' ? 0.9 : 0.35}` });
        if (['sand', 'mud', 'lime'].includes(l.id)) g.add('path', { d, style: `fill:url(#rock-layers-${l.id});stroke:none` });
      }
    };
  }
  const real = picture(20, 'The cliff'), mine = picture(179, 'What your order makes');
  svg.add('text', { x: 4, y: 12 }, 'last');
  svg.add('text', { x: 4, y: H - 2 }, 'first');
  const slot = (i) => FIRST + (CARDS.length - 1 - i) * PITCH + PITCH / 2;
  const at = (id) => (stage.held && pulled === id ? pulledTo : slot(order.indexOf(id)));
  const cards = CARDS.map((c) => {
    const g = svg.group();
    g.add('rect', { x: 2, y: -25, width: 130, height: 50, rx: 12, style: 'fill:var(--card);stroke:var(--muted)' });
    if (c.color) {
      g.add('rect', { x: 11, y: -12, width: 24, height: 24, rx: 5, class: `${c.color} area`, style: c.id === 'magma' ? 'fill-opacity:.9' : null });
      if (c.id !== 'magma') g.add('rect', { x: 11, y: -12, width: 24, height: 24, rx: 5, style: `fill:url(#rock-layers-${c.id});stroke:none` });
    } else g.add('path', { d: 'M11 9L35 -1M11 1L29 -7M11 -9H35', style: 'stroke:var(--text);stroke-width:2' });
    c.words.forEach((w, k) => g.add('text', { x: 43, y: 5 + (k - (c.words.length - 1) / 2) * 16, style: 'fill:var(--text);stroke:none' }, w));
    return g;
  });
  function draw() {
    CARDS.forEach((c, i) => svg.set(cards[i].root, { transform: `translate(0 ${at(c.id)})` }));
    if (stage.held && pulled) svg.root.append(cards[CARDS.findIndex((c) => c.id === pulled)].root); // over the others
    real(CLIFFS[cliff]);
    mine(order);
  }
  stage.drawn(draw);
  stage.numbers(() => (same(order, CLIFFS[cliff]) ? '**The same cliff**' : 'Not the same cliff yet'));
  const move = (id, to) => { order = order.filter((o) => o !== id); order.splice(to, 0, id); };
  for (const { id } of CARDS) {
    stage.handle({
      at: () => [66, slot(order.indexOf(id))], way: 'upright',
      to: (x, y) => { pulled = id; pulledTo = limit(y, slot(4), slot(0)); move(id, limit(Math.round(4 - (y - FIRST - PITCH / 2) / PITCH), 0, 4)); },
      axes: [{ label: `${NAMES[id]}: its place in the order`, min: 1, max: 5, step: 1, get: () => order.indexOf(id) + 1, set: (v) => { move(id, limit(Math.round(v), 1, 5) - 1); }, say: (v) => `number ${v}` }],
    });
  }
  stage.choice({ label: 'Which cliff', options: ['Cliff 1', 'Cliff 2', 'Cliff 3'], get: () => cliff, set: (i) => { cliff = i; } });
  const checks = {}, solve = {}, film = {};
  ['cut', 'flat', 'between'].forEach((name, k) => {
    checks[name] = () => cliff === k && same(order, CLIFFS[k]);
    solve[name] = () => { [cliff, order] = [k, [...CLIFFS[k]]]; stage.update(); };
    film[name] = async (f) => {
      if (k) await f.press(`Cliff ${k + 1}`);
      // From the oldest up: each card to its place.
      for (let i = 0; i < 5; i++) if (order[i] !== CLIFFS[k][i] && !checks[name]()) await f.move([66, slot(order.indexOf(CLIFFS[k][i]))], [66, slot(i)], 0.8);
    };
  });
  return { checks, solve, film };
});
