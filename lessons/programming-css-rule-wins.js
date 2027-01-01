// Which rule wins: three CSS rules, whose selectors are put together by tapping their parts, and three buttons that take the color of the winner.
visual('programming-css-rule-wins', (stage) => {
  const W = 360, H = 306, FIRST = 116, ROW = 64;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;font-size:13px';
  // What each button of the page is, and what a selector can ask for. Weights go by place: id, class, tag.
  const THINGS = [{ words: 'Print', has: ['button'] }, { words: 'Share', has: ['button', '.go'] }, { words: 'Call', has: ['button', '.go', '#call'] }];
  const PARTS = [['button', 44, 58], ['.go', 106, 40], ['#call', 150, 52]], PLACES = ['#call', '.go', 'button'], SPOT = [222, 254, 284];
  const COLORS = { a: 'blue', b: 'gold', d: 'green' };
  let rules, order, seen, few; // rules: the parts of each selector. order: from the first rule to the last. seen: the button looked at
  function start() {
    rules = { a: ['button'], b: ['button'], d: ['button'] };
    [order, seen, few] = [['d', 'b', 'a'], 2, false];
  }
  start();
  let pulled = null; // a rule under a finger, { c, y }

  // ---- The rule of CSS ----
  const fits = (c, i) => rules[c].every((part) => THINGS[i].has.includes(part));
  const weight = (c) => PLACES.map((p) => Number(rules[c].includes(p)));
  /** The color a button gets: of all rules that fit, the one with the greatest weight, and the later of two that are equal. */
  function winner(i) {
    let best = null;
    for (const c of order) if (fits(c, i) && (!best || Number(weight(c).join('')) >= Number(weight(best).join('')))) best = c;
    return best;
  }
  const colors = () => THINGS.map((_, i) => winner(i)).join('');

  const svg = stage.svg(W, H, 'Three buttons of a page, and under them three CSS rules');
  stage.view.root.setAttribute('role', 'group');
  const shapes = svg.group(), taps = svg.group();
  const rowY = (i) => FIRST + i * ROW + ROW / 2, buttonX = (i) => 62 + i * 118;
  function toggle(c, part) {
    const on = rules[c].includes(part);
    few = on && rules[c].length === 1;
    if (!few) rules[c] = PARTS.map(([p]) => p).filter((p) => (p === part ? !on : rules[c].includes(p)));
    stage.update();
  }
  /** Places that a finger, a keyboard and a screen reader reach: the three buttons and the parts of each selector. */
  function target(attributes, act) {
    const e = taps.add('rect', { class: 'plain', role: 'button', tabindex: 0, rx: 8, style: 'pointer-events:all;cursor:pointer', ...attributes });
    e.addEventListener('click', act);
    // A finger or a mouse leaves no focus ring behind. Only a keyboard needs it.
    e.addEventListener('mousedown', (m) => m.preventDefault());
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); act(); } });
    return e;
  }
  THINGS.forEach(({ words }, i) => target({ x: buttonX(i) - 57, y: 4, width: 114, height: 76, 'aria-label': `Look at ${words}` }, () => { seen = i; few = false; stage.update(); }));
  const chips = {};
  for (const c of Object.keys(COLORS)) for (const [part, x, w] of PARTS) chips[c + part] = target({ x: x - 2, width: w + 4, height: 52 }, () => toggle(c, part));

  function draw() {
    // Let go, a rule goes to its place.
    if (pulled && !stage.held) pulled = null;
    shapes.clear();
    const won = winner(seen);
    shapes.add('path', { d: `M${buttonX(seen) - 8} 86l8 8l8 -8`, class: 'f bold' });
    shapes.add('rect', { x: buttonX(seen) - 56, y: 5, width: 112, height: 76, rx: 14, class: 'f area', style: 'fill-opacity:.14' });
    THINGS.forEach(({ words, has }, i) => {
      const x = buttonX(i), c = winner(i);
      shapes.add('rect', { x: x - 44, y: 12, width: 88, height: 36, rx: 18, class: c ? `${c} solid plain` : 'f' });
      shapes.add('text', { x, y: 35, class: c ? 'middle on' : 'middle', style: 'font-size:15px' }, words);
      shapes.add('text', { x, y: 68, class: 'middle', style: `${MONO};fill:var(--text);font-size:12px` }, ['button', 'button.go', 'button.go#call'][i]);
    });
    ['id', 'class', 'tag'].forEach((t, k) => shapes.add('text', { x: SPOT[k], y: 110, class: 'middle', style: 'stroke:none' }, t));
    order.forEach((c, i) => {
      const y = pulled?.c === c ? pulled.y : rowY(i), ok = fits(c, seen), wins = won === c, faint = ok ? '' : 'opacity:.45;';
      shapes.add('rect', { x: 3, y: y - 29, width: W - 6, height: 58, rx: 12, class: wins ? `${c} bold area` : 'f area', style: wins ? 'fill-opacity:.16' : 'stroke:none;fill-opacity:.1' });
      shapes.add('circle', { cx: 22, cy: y, r: 11, class: `${c} grip` });
      shapes.add('path', { d: `M18 ${y - 2}l4 -4l4 4M18 ${y + 2}l4 4l4 -4`, style: 'stroke:var(--card);stroke-width:2' });
      for (const [part, x, w] of PARTS) {
        const on = rules[c].includes(part);
        shapes.add('rect', { x, y: y - 17, width: w, height: 34, rx: 8, class: on ? 'f area' : 'f dashed', style: on ? 'stroke:none;fill-opacity:.3' : 'stroke-opacity:.7' });
        shapes.add('text', { x: x + w / 2, y: y + 4.5, class: 'middle', style: `${MONO};fill:${on ? 'var(--text)' : 'var(--muted)'}${on ? ';font-weight:700' : ''}` }, part);
        svg.set(chips[c + part], { y: y - 26, 'aria-pressed': on, 'aria-label': `Rule ${COLORS[c]}: ${part}` });
      }
      // The weight: a number for each place, read from the left.
      weight(c).forEach((n, k) => shapes.add('text', { x: SPOT[k], y: y + 6, class: 'middle', style: `${faint}stroke:none;font-size:17px;font-weight:${n ? 700 : 400};fill:${n ? 'var(--text)' : 'var(--muted)'}` }, n));
      shapes.add('text', { x: 328, y: y + 5, class: `${c} middle`, style: `${MONO};${faint}font-weight:700;fill:var(--c)` }, COLORS[c]);
      if (ok && !wins) shapes.add('line', { x1: 306, x2: 350, y1: y, y2: y, class: 'f bold' });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (few) return 'A selector needs at least one part';
    const fit = order.filter((c) => fits(c, seen)), won = winner(seen), name = `**${THINGS[seen].words}**`;
    if (!won) return `${name}: no rule fits`;
    const same = fit.filter((c) => weight(c).join('') === weight(won).join('')).length > 1;
    return `${name} is [${won}:${COLORS[won]}]: ${fit.length === 1 ? 'only this rule fits' : same ? 'the last of the heaviest rules' : 'the heaviest rule that fits'}`;
  });
  for (const c of Object.keys(COLORS)) {
    stage.handle({
      at: () => [22, pulled?.c === c ? pulled.y : rowY(order.indexOf(c))], way: 'upright',
      to: (x, y) => { pulled = { c, y: limit(y, rowY(0) - 6, rowY(2) + 6) }; put(c, Math.round((pulled.y - rowY(0)) / ROW)); },
      axes: [{ label: `Place of the rule ${COLORS[c]}`, min: 1, max: 3, step: 1, get: () => order.indexOf(c) + 1, set: (v) => put(c, v - 1) }],
    });
  }
  function put(c, to) { order = order.filter((o) => o !== c); order.splice(limit(to, 0, 2), 0, c); few = false; }
  stage.buttons([['Start again', start]]);

  const set = (given, places) => () => { [rules, order, few] = [given, places, false]; stage.update(); };
  const tapPart = (film, c, part) => { const [, x, w] = PARTS.find(([p]) => p === part); return film.tap(x + w / 2, rowY(order.indexOf(c))); };
  return {
    checks: {
      later: () => !pulled && colors() === 'bbb',
      class: () => !pulled && order[0] === 'd' && colors() === 'bdd',
      id: () => !pulled && order[2] !== 'a' && colors() === 'bda',
    },
    solve: {
      later: set({ a: ['button'], b: ['button'], d: ['button'] }, ['d', 'a', 'b']),
      class: set({ a: ['button'], b: ['button'], d: ['.go'] }, ['d', 'a', 'b']),
      id: set({ a: ['#call'], b: ['button'], d: ['.go'] }, ['d', 'a', 'b']),
    },
    film: {
      later: (film) => film.move([22, rowY(order.indexOf('b'))], [22, rowY(2)], 1.1),
      class: async (film) => { await tapPart(film, 'd', '.go'); if (rules.d.includes('button')) await tapPart(film, 'd', 'button'); },
      id: async (film) => { await tapPart(film, 'a', '#call'); if (rules.a.includes('button')) await tapPart(film, 'a', 'button'); },
    },
  };
});
