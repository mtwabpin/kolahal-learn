// Where a method is found: a finger puts the methods into a tree of classes, and the same call looks for one in its own class first, then a step up, and so on.
visual('programming-object-climb', (stage) => {
  const W = 360, H = 318, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px';
  const CLASSES = [['Animal', 126, 36, -1], ['Dog', 64, 122, 0], ['Bird', 192, 122, 0], ['Penguin', 192, 208, 2]]; // the name, the middle of its box, and the class above
  const THINGS = [['rex', 1, 'a'], ['robin', 2, 'd'], ['pip', 3, 'b']], MOVES = ['walks', 'flies', 'swims'], TRAY = 290, HALF = 56;
  let at, pull = null; // at: the class each method is in, -1 for none
  const start = () => { [at, pull] = [[0, -1, -1], null]; };
  start();
  const spot = (m, c = at[m]) => (c < 0 ? [64 + m * 116, TRAY] : [CLASSES[c][1], CLASSES[c][2] + 12]);
  /** The way up from class [c] to the first one with a method: the classes looked at, and the method or -1. */
  function find(c) {
    const way = [];
    for (let k = c; k >= 0; k = CLASSES[k][3]) { way.push(k); if (at.includes(k)) return { way, move: at.indexOf(k) }; }
    return { way, move: -1 };
  }
  const answer = (t) => { const { move } = find(THINGS[t][1]); return move < 0 ? null : MOVES[move]; };
  const put = (m, c) => { if (c >= 0) at = at.map((v, k) => (k !== m && v === c ? -1 : v)); at[m] = c; };
  const over = (x, y) => CLASSES.findIndex(([, cx, cy]) => Math.abs(x - cx) < HALF + 6 && Math.abs(y - cy - 8) < 40);
  const svg = stage.svg(W, H, 'A tree of classes: Animal at the top, Dog and Bird below it, and Penguin below Bird'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { const c = over(pull.x, pull.y); if (c >= 0 || pull.y > 255) put(pull.m, c); pull = null; }
    shapes.clear();
    const aim = pull ? over(pull.x, pull.y) : -1;
    for (const [, x, y, up] of CLASSES) if (up >= 0) { const [, ux, uy] = CLASSES[up]; shapes.arrow('f').to(x, y - 30, limit(x, ux - 40, ux + 40), uy + 31, 9); }
    CLASSES.forEach(([name, x, y], c) => {
      shapes.add('rect', { x: x - HALF, y: y - 29, width: HALF * 2, height: 58, rx: 12, class: aim === c ? 'e bold' : 'f', style: 'fill:color-mix(in srgb, var(--muted) 12%, var(--card))' });
      shapes.add('text', { x, y: y - 11, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:14px;font-weight:600' }, name);
      if (!at.includes(c)) shapes.add('rect', { x: x - 44, y: y - 2, width: 88, height: 27, rx: 8, class: 'f dashed', style: 'stroke-opacity:.6' });
    });
    THINGS.forEach(([name, c, color], t) => {
      const { way, move } = find(c), right = t > 0, x = right ? 306 : 64, y = right ? CLASSES[c][2] - 15 : 170;
      shapes.add('text', { x, y, class: 'middle', style: MONO }, `${name}.move()`);
      shapes.add('text', { x, y: y + 20, class: `${move < 0 ? 'c' : color} middle`, style: 'font-size:16px;font-weight:600' }, move < 0 ? 'Error' : MOVES[move]);
      shapes.add('text', { x, y: y + 37, class: 'middle' }, move < 0 ? 'not found' : `from ${CLASSES[way.at(-1)][0]}`);
    });
    shapes.add('path', { d: 'M8 258H352', class: 'grid' });
    MOVES.map((_, m) => m).sort((a, b) => (a === pull?.m) - (b === pull?.m)).forEach((m) => {
      const held = pull?.m === m, [x, y] = held ? [pull.x, pull.y] : spot(m);
      shapes.add('rect', { x: x - 44, y: y - 14, width: 88, height: 28, rx: 8, class: 'e', style: `fill:color-mix(in srgb, var(--c) ${held ? 50 : 30}%, var(--card));stroke-width:${held ? 3 : 1.5}` });
      shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:14px;font-weight:600' }, MOVES[m]);
    });
  });
  MOVES.forEach((name, m) => stage.handle({
    at: () => (pull?.m === m ? [pull.x, pull.y] : spot(m)),
    to: (x, y) => { if (!pull || pull.m === m) pull = { m, x: limit(x, 46, W - 46), y: limit(y, 16, H - 16) }; },
    axes: [{ label: `The method "${name}": the class it is in`, min: 0, max: 4, step: 1, get: () => at[m] + 1, set: (v) => put(m, Math.round(v) - 1), say: (v) => CLASSES[Math.round(v) - 1]?.[0] ?? 'none' }],
  }));
  stage.numbers(() => THINGS.map(([name, , c], t) => `${name} [${answer(t) ? c : 'c'}:${answer(t) ?? 'has no move'}]`).join(' | '));
  const says = (...list) => () => !stage.held && list.every((v, t) => answer(t) === v), go = (...list) => () => { at = list; stage.update(); };
  const pulls = (m, c) => (film) => film.move(spot(m), spot(m, c), 1.1);
  return {
    checks: { fly: says('walks', 'flies', 'flies'), swim: says('walks', 'flies', 'swims'), gone: says(null, 'flies', 'swims') },
    solve: { fly: go(0, 2, -1), swim: go(0, 2, 3), gone: go(-1, 2, 3) },
    film: { fly: pulls(1, 2), swim: pulls(2, 3), gone: async (film) => { if (at[2] !== 3) await pulls(2, 3)(film); await pulls(0, -1)(film); } },
  };
});
