// Two coins with a sun on one side and a moon on the other. A tap turns one over: they can lie in four ways, and two of these are one of each. Many throws make four heaps.
visual('primary-chance-two-coins', (stage) => {
  const COIN = [[150, 42], [258, 42]], R = 35, WIDE = 82, X = (w) => 47 + w * 88.7, CARD = 90, BASE = 272, MOST = 80, NAMES = ['sun', 'moon'];
  const WAYS = [[0, 0], [0, 1], [1, 0], [1, 1]], GROUPS = [[[0], 'two suns'], [[1, 2], 'one of each'], [[3], 'two moons']];
  let coins = [0, 0], found = [true, false, false, false], heaps = [0, 0, 0, 0], left = 0, clock = 0;
  const way = () => coins[0] * 2 + coins[1], total = () => heaps.reduce((a, b) => a + b, 0);

  const svg = stage.svg(360, 306, 'Two coins with a sun on one side and a moon on the other, and the four ways they can lie');
  stage.view.root.setAttribute('role', 'group'); // the coins are buttons, so it isn't one picture
  /** A coin with its sun or its moon up, [r] large. */
  function coin(into, x, y, r, side, edge) {
    into.add('circle', { cx: x, cy: y, r, class: `${side ? 'a' : 'b'} area`, style: `stroke:var(--${edge ? 'bad' : 'text'});stroke-width:${r / 12 + 0.6}` });
    const k = r / 35, g = into.group({ transform: `translate(${x} ${y}) scale(${k})` });
    if (side) { g.add('path', { d: 'M8 -19A19 19 0 1 0 19 7A15 15 0 0 1 8 -19Z', class: 'a solid plain' }); return; }
    g.add('circle', { r: 11, class: 'b solid plain' });
    for (let i = 0; i < 8; i++) { const [s, c] = [Math.sin(i * TAU / 8), Math.cos(i * TAU / 8)]; g.add('path', { d: `M${16 * s} ${16 * c}L${23 * s} ${23 * c}`, class: 'b', style: 'stroke-width:4' }); }
  }
  const top = svg.group(), cards = svg.group(), dots = svg.group();
  svg.add('text', { x: 62, y: 47, class: 'middle' }, 'tap a coin');
  svg.add('path', { d: `M6 ${BASE + 4}H354`, class: 'f bold' });
  const labels = GROUPS.map(([list]) => svg.add('text', { x: (X(list[0]) + X(list.at(-1))) / 2, y: BASE + 25, class: 'strong middle' }));
  const turn = (i) => { finish(); coins[i] = 1 - coins[i]; found[way()] = true; stage.update(); };
  const buttons = COIN.map(([cx, cy], i) => {
    const b = svg.add('circle', { cx, cy, r: R + 2, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); turn(i); } });
    return b;
  });
  stage.tap((x, y) => { const i = COIN.findIndex(([a, b]) => Math.hypot(a - x, b - y) < R + 8); if (i >= 0) turn(i); });
  stage.drawn(() => {
    for (const g of [top, cards, dots]) g.clear();
    // Each coin has an edge of its own, so that one can tell them apart.
    COIN.forEach(([x, y], i) => { coin(top, x, y, R, coins[i], i); svg.set(buttons[i], { 'aria-label': `Coin ${i + 1} shows the ${NAMES[coins[i]]}. Turn it over` }); });
    WAYS.forEach((w, k) => {
      const x = X(k), here = k === way();
      cards.add('rect', { x: x - WIDE / 2, y: CARD, width: WIDE, height: 40, rx: 10, class: here ? 'e area bold' : found[k] ? 'f area' : 'f dashed', style: here || !found[k] ? '' : 'fill-opacity:.15;stroke:none' });
      if (found[k]) w.forEach((side, i) => coin(cards, x - 18 + i * 36, CARD + 20, 14, side, i));
      else cards.add('text', { x, y: CARD + 26, class: 'strong middle' }, '?');
      for (let n = 0; n < heaps[k]; n++) dots.add('circle', { cx: x - 30 + n % 5 * 15, cy: BASE - 6 - Math.floor(n / 5) * 14, r: 5.5, class: `${k === 0 ? 'b' : k === 3 ? 'a' : 'd'} solid plain` });
    });
    GROUPS.forEach(([list, name], i) => svg.set(labels[i], {}, total() ? `${name}: ${list.reduce((s, k) => s + heaps[k], 0)}` : name));
  });
  stage.numbers(() => (total() ? `Throws: **${total()}**` : `Ways found: **${found.filter(Boolean).length}**`));
  function cast() { coins = coins.map(() => (Math.random() < 0.5 ? 0 : 1)); found[way()] = true; heaps[way()]++; }
  function finish() { for (; left > 0; left--) cast(); }
  const motion = stage.motion((s) => {
    clock += s;
    while (clock > 0.05 && left) { clock -= 0.05; left--; cast(); }
    if (!left) motion.rest();
    stage.update();
  }, { go: false });
  function toss(n) {
    finish();
    if (total() + n > MOST) heaps = [0, 0, 0, 0];
    if (n === 1 || stage.calm) { for (let k = 0; k < n; k++) cast(); return; }
    [left, clock] = [n, 0];
    motion.go();
  }
  stage.buttons([['Throw both', () => toss(1)], ['Throw 40 times', () => toss(40)]]);
  return {
    checks: { ways: () => found.every(Boolean), forty: () => !left && total() >= 40 },
    solve: { ways: () => { found = [true, true, true, true]; coins = [1, 0]; stage.update(); }, forty: () => { finish(); while (total() < 40) cast(); stage.update(); } },
    film: {
      ways: async (film) => { await film.tap(...COIN[1]); await film.tap(...COIN[0]); await film.tap(...COIN[1]); await film.wait(0.5); },
      forty: async (film) => { await film.press('Throw 40 times', 2.8); },
    },
  };
});
