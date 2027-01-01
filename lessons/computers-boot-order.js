// The boot order: a list of places to start from, tried from the top. Rows are pulled up and down, and the first one that has a starter is taken.
visual('computers-boot-order', (stage) => {
  const W = 360, ROW = 76, TOP = 34, H = TOP + 3 * ROW + 2, LEFT = 30, INK = 'stroke:none;fill:var(--text)';
  const PLACES = [{ name: 'USB stick', c: 'b' }, { name: 'Disk', c: 'a' }, { name: 'Network', c: 'd' }];
  const STICK = ['not plugged in', 'only photos on it', 'with a system'], DISK = ['with a system', 'empty'];
  let order = [1, 0, 2], stick = 2, disk = 0, held = -1, heldY = 0; // order: which place is at which row

  // ---- The rule ----

  /** What the firmware finds at a place: is something there, and is there a program to start? */
  const looks = (p) => (p === 0 ? { there: stick > 0, starter: stick === 2, words: STICK[stick] } : p === 1 ? { there: true, starter: disk === 0, words: DISK[disk] } : { there: true, starter: true, words: 'with a start server' });
  const taken = () => order.findIndex((p) => looks(p).starter);

  // ---- The picture ----

  const Y = (row) => TOP + row * ROW;
  const svg = stage.svg(W, H, 'A list of three places to start from. They are tried from the top, and the first one with a starter is taken');
  const under = svg.group(), way = svg.arrow('e heavy'), rows = PLACES.map(() => svg.group());
  stage.drawn(() => {
    under.clear();
    const at = taken();
    under.add('text', { x: LEFT - 16, y: 20, style: INK }, 'The firmware tries, from the top:');
    way.to(12, TOP + 2, 12, Y(at) + 34, 10);
    PLACES.forEach(({ name, c }, p) => {
      const g = rows[p], row = order.indexOf(p), y = held === p ? heldY : Y(row), l = looks(p), tried = row <= at, won = row === at;
      g.clear();
      g.add('rect', { x: LEFT, y, width: W - LEFT - 6, height: ROW - 10, rx: 14, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: LEFT, y, width: W - LEFT - 6, height: ROW - 10, rx: 14, class: `${won ? 'd' : 'f'} area ${won ? 'bold' : ''}`, style: won ? null : `fill-opacity:.1;stroke-opacity:${tried ? 0.8 : 0.35}` });
      g.add('circle', { cx: LEFT + 28, cy: y + 33, r: 14, class: 'e halo' });
      g.add('circle', { cx: LEFT + 28, cy: y + 33, r: 8, class: 'e grip' });
      g.add('text', { x: LEFT + 54, y: y + 27, class: 'strong', style: INK }, name);
      g.add('text', { x: LEFT + 54, y: y + 48, style: 'stroke:none' }, l.words);
      g.add('text', { x: W - 20, y: y + 38, class: `${won ? 'strong' : ''} end`, style: won ? INK : 'stroke:none' }, won ? 'starts here' : tried ? (l.there ? 'no starter: next' : 'not there: next') : 'not asked');
    });
  });
  /** Puts place p at a row, and the others close up. */
  const put = (p, row) => { const rest = order.filter((q) => q !== p); rest.splice(limit(Math.round(row), 0, 2), 0, p); order = rest; };
  PLACES.forEach(({ name }, p) => stage.handle({
    at: () => [LEFT + 28, (held === p ? heldY : Y(order.indexOf(p))) + 33], way: 'upright',
    to: (x, y) => { held = p; heldY = limit(y - 33, Y(0) - 8, Y(2) + 8); put(p, (heldY - TOP) / ROW); },
    axes: [{ label: `Place of ${name} in the list`, min: 1, max: 3, step: 1, get: () => order.indexOf(p) + 1, set: (v) => put(p, v - 1) }],
  }));
  // A row that was let go goes to its full place.
  const settle = stage.draw;
  stage.draw = () => { if (!stage.held) held = -1; settle(); };
  stage.choice({ label: 'The USB stick', options: ['No stick', 'Photos', 'System'], get: () => stick, set: (v) => { stick = v; } });
  stage.choice({ label: 'The disk', options: ['Disk: system', 'Disk: empty'], get: () => disk, set: (v) => { disk = v; } });
  const from = (p) => !stage.held && order[taken()] === p;
  const go = (o, s, d) => () => { order = o; stick = s; disk = d; stage.update(); };
  return {
    checks: { stick: () => from(0) && disk === 0, gone: () => from(1) && order.indexOf(0) < order.indexOf(1), network: () => from(2) && order[2] === 2 },
    solve: { stick: go([0, 1, 2], 2, 0), gone: go([0, 1, 2], 0, 0), network: go([0, 1, 2], 0, 1) },
  };
});
