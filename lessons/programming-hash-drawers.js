// A hash table: a name goes into the drawer that a rule works out from it. A finger puts names in, and pulls the cabinet longer or shorter.
visual('programming-hash-drawers', (stage) => {
  const W = 360, H = 318, TOP = 6, ROW = 28, LEFT = 158, RIGHT = 352, HOME = [66, 96];
  // The number of a name is the place of its first letter in the alphabet.
  const NAMES = [['Ada', 1], ['Cem', 3], ['Eva', 5], ['Hal', 8], ['Kim', 11], ['Oda', 15]];
  let drawers = 5, put = 0, byHand = 0, pull = null, said = ''; // put: how many names are in. said: what was wrong with the last try
  const rule = (k) => NAMES[k][1] % drawers;
  const inside = (d) => NAMES.filter((_, k) => k < put && rule(k) === d);
  const fullest = () => Math.max(...Array.from({ length: drawers }, (_, d) => inside(d).length));
  const over = () => (pull && pull[0] > LEFT - 24 ? Math.floor((pull[1] - TOP) / ROW) : -1);
  function drop() {
    const d = over(), [name, number] = NAMES[put];
    if (d < 0 || d >= drawers) return;
    if (d === rule(put)) { put++; byHand++; said = ''; } else said = `The remainder of ${number} ÷ ${drawers} isn't ${d}. ${name} stays out`;
  }
  const svg = stage.svg(W, H, 'A cabinet with numbered drawers, and a card with a name that belongs in one of them');
  const shapes = svg.group(), foot = () => TOP + drawers * ROW;
  const chip = (x, y, text, c, wide = 34, tall = 20) => {
    shapes.add('rect', { x: x - wide / 2, y: y - tall / 2, width: wide, height: tall, rx: 5, class: c });
    shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, text);
  };
  function draw() {
    if (pull && !stage.held) { if (put < NAMES.length) drop(); pull = null; }
    shapes.clear();
    const now = over();
    for (let d = 0; d < drawers; d++) {
      const y = TOP + d * ROW, names = inside(d);
      shapes.add('rect', { x: LEFT, y: y + 1, width: RIGHT - LEFT, height: ROW - 2, rx: 5, class: d === now ? 'e bold' : names.length > 1 ? 'b' : 'f' });
      shapes.add('text', { x: LEFT - 8, y: y + 19, class: 'strong end' }, d);
      names.forEach(([name], k) => chip(LEFT + 20 + k * 37, y + ROW / 2, name, names.length > 1 ? 'b area' : 'a area'));
    }
    // The foot of the cabinet, to pull.
    const x = (LEFT + RIGHT) / 2, y = foot() + 12;
    shapes.add('line', { x1: LEFT, x2: RIGHT, y1: foot() + 2, y2: foot() + 2, class: 'e bold' });
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    if (put < NAMES.length) {
      const [name, number] = NAMES[put];
      shapes.add('text', { x: HOME[0], y: 24, class: 'middle' }, 'Next name');
      shapes.add('text', { x: HOME[0], y: 44, class: 'middle' }, `${name[0]} is letter ${number}`);
      shapes.add('text', { x: HOME[0], y: 146, class: 'middle' }, 'Its drawer: the');
      shapes.add('text', { x: HOME[0], y: 164, class: 'middle' }, 'remainder of');
      shapes.add('text', { x: HOME[0], y: 186, class: 'middle strong' }, `${number} ÷ ${drawers}`);
      if (!pull) shapes.add('path', { d: `M${HOME[0] + 34} ${HOME[1]}H${HOME[0] + 52}M${HOME[0] + 47} ${HOME[1] - 5}L${HOME[0] + 53} ${HOME[1]}L${HOME[0] + 47} ${HOME[1] + 5}`, class: 'e' });
      chip(...(pull ?? HOME), name, 'e area bold', 54, 36);
    } else {
      shapes.add('text', { x: HOME[0], y: 24, class: 'middle' }, 'All six are in');
      NAMES.forEach(([name, number], k) => shapes.add('text', { x: HOME[0], y: 54 + k * 24, class: `middle ${inside(rule(k)).length > 1 ? 'b' : 'a'}` }, `${name}: ${number} → ${rule(k)}`));
    }
  }
  stage.drawn(draw);
  const card = stage.handle({
    at: () => pull ?? HOME,
    to: (x, y) => { if (put < NAMES.length) pull = [limit(x, 28, W - 28), limit(y, 20, H - 20)]; },
    axes: [{ label: 'The drawer for this name, 0 is the first', min: -1, max: 9, step: 1, get: () => -1, set: (v) => { if (put < NAMES.length && v === rule(put)) { put++; byHand++; } } }],
  });
  stage.again.push(() => card.show(put < NAMES.length));
  stage.handle({
    at: () => [(LEFT + RIGHT) / 2, foot() + 12], way: 'upright',
    to: (x, y) => { drawers = limit(Math.round((y - 12 - TOP) / ROW), 2, 10); said = ''; },
    axes: [{ label: 'How many drawers', min: 2, max: 10, step: 1, get: () => drawers, set: (v) => { drawers = v; said = ''; } }],
  });
  stage.numbers(() => said || `${drawers} drawers | ${put ? `at most ${fullest()} in one` : 'all empty'}`);
  stage.buttons([['Put the rest in', () => { put = NAMES.length; said = ''; }], ['Empty it', () => { [put, byHand, said] = [0, 0, '']; }]]);
  const set = (n, count, hand) => () => { [drawers, put, byHand, said] = [n, count, hand, '']; stage.update(); };
  const all = () => put === NAMES.length && !stage.held; // not while the cabinet is pulled past
  return {
    checks: { three: () => byHand >= 3, alone: () => all() && fullest() === 1, worst: () => all() && fullest() === 5 },
    solve: { three: set(5, 3, 3), alone: set(9, 6, 3), worst: set(2, 6, 3) },
    film: {
      three: async (film) => {
        for (let n = 0; n < 3 && byHand < 3 && put < NAMES.length; n++) await film.move(HOME, [LEFT + 40, TOP + (rule(put) + 0.5) * ROW], 0.8);
      },
    },
  };
});
