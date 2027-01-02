// What a stall has and what it owes, as two bars of one length. The finger pulls the debt, and what the cart is worth.
visual('economy-books-own-owe', (stage) => {
  const LEFT = 20, UNIT = 1.6, BARE = -20; // BARE: what would be in the till without any debt
  let cart = 100, debt = 60;
  const till = () => BARE + debt, all = () => cart + till(), mine = () => all() - debt, X = (coins) => LEFT + coins * UNIT;

  const svg = stage.svg(360, 262, 'Two bars. The upper one is what the stall has: a cart and a till. The lower one is what it owes, and the rest, which is its own');
  const words = (y, parts) => { const t = svg.add('text', { x: LEFT, y, style: 'stroke:none;fill:var(--text)' }); return parts.map((c) => t.appendChild(svg.add('tspan', { class: c, style: c ? 'fill:var(--c);font-weight:700' : null }))); };
  const bar = (y, c, more = 'area bold') => svg.add('rect', { y, height: 52, rx: 4, class: `${c} ${more}` });
  const has = words(18, ['', 'b', '', 'a']), owes = words(250, ['', 'c', '', 'd']);
  const parts = { cart: bar(50, 'b'), till: bar(50, 'a'), debt: bar(166, 'c'), mine: bar(166, 'd'), missing: svg.add('path', { class: 'c dashed bold' }) };
  const lines = [svg.add('line', { y1: 102, y2: 166, class: 'dashed' }), svg.add('line', { y1: 102, y2: 166, class: 'dashed' })];
  const sum = svg.add('text', { y: 139, class: 'middle', style: 'fill:var(--text)' });
  const grips = [['b', 50], ['c', 218]].map(([c, y]) => [svg.add('circle', { cy: y, r: 14, class: `${c} halo` }), svg.add('circle', { cy: y, r: 8, class: `${c} grip` })]);
  stage.drawn(() => {
    const put = (e, from, to) => { svg.show(e, to > from); svg.set(e, { x: X(from), width: (to - from) * UNIT }); };
    put(parts.cart, 0, cart); put(parts.till, cart, all()); put(parts.debt, 0, debt); put(parts.mine, debt, all());
    // More is owed than is there: the part that nothing stands for.
    svg.show(parts.missing, mine() < 0);
    svg.set(parts.missing, { d: `M${X(all())} 50H${X(debt)}V102H${X(all())}` });
    svg.set(lines[0], { x1: LEFT, x2: LEFT }); svg.set(lines[1], { x1: X(all()), x2: X(all()) });
    svg.set(sum, { x: all() < 60 ? X(all()) + 36 : X(all() / 2) }, `${all()} coins`);
    ['I have: ', `cart ${cart}`, ', ', `till ${till()}`].forEach((t, i) => svg.set(has[i], {}, t));
    ['I owe ', String(debt), ', and mine is ', say(mine())].forEach((t, i) => svg.set(owes[i], {}, t));
    grips[0].forEach((e) => svg.set(e, { cx: X(cart) })); grips[1].forEach((e) => svg.set(e, { cx: X(debt) }));
  });
  const setCart = (v) => { cart = limit(snap(v, 5), 0, 100); }, setDebt = (v) => { debt = limit(snap(v, 5), 20, 120); };
  stage.handle({ at: () => [X(debt), 218], way: 'sideways', to: (x) => setDebt((x - LEFT) / UNIT), axes: [{ label: 'What is owed, in coins', min: 20, max: 120, step: 5, get: () => debt, set: setDebt }] });
  stage.handle({ at: () => [X(cart), 50], way: 'sideways', to: (x) => setCart((x - LEFT) / UNIT), axes: [{ label: 'What the cart is worth, in coins', min: 0, max: 100, step: 5, get: () => cart, set: setCart }] });
  stage.numbers(() => `[b:${cart}] + [a:${till()}] − [c:${debt}] = [d:${say(mine())}]`);
  const set = (c, d) => () => { [cart, debt] = [c, d]; stage.update(); };
  return {
    checks: { borrow: () => !stage.held && debt === 100, back: () => !stage.held && debt === 20, none: () => !stage.held && mine() === 0 },
    solve: { borrow: set(100, 100), back: set(100, 20), none: set(20, 20) },
  };
});
