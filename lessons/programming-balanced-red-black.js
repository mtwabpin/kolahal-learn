// A red-black tree: a new node falls into a free place as a red one, and two reds in a row are repaired step by step, by new colors or by a turn.
visual('programming-balanced-red-black', (stage) => {
  const W = 360, H = 300, MOST = 11, HOME = [180, 24], STEP = 42, TOP = 76, INK = 'stroke:none;fill:var(--text);font-weight:600';
  let root, fault, repairs, said, drag, aim; // a node: { red, low, high, over }. fault: a red node under a red one
  const node = (red, over = null) => ({ red, low: null, high: null, over });
  function begin() {
    root = node(false);
    root.low = node(false, root);
    root.high = node(false, root);
    [fault, repairs, said, drag, aim] = [null, 0, '', null, 0];
  }
  begin();
  const list = (t = root) => (t ? [...list(t.low), t, ...list(t.high)] : []);
  const level = (t) => { let n = 0; for (let k = t; k.over; k = k.over) n++; return n; };
  /** The free places from left to right: under whom, on which side, and how many nodes and black ones are on the way there. */
  function places(t = root, nodes = 1, black = t.red ? 0 : 1) {
    return ['low', 'high'].flatMap((side) => (t[side] ? places(t[side], nodes + 1, black + (t[side].red ? 0 : 1)) : [{ over: t, side, nodes, black }]));
  }
  /** Turns [t] up over the one above it. */
  function turn(t) {
    const p = t.over, top = p.over, [side, other] = p.low === t ? ['low', 'high'] : ['high', 'low'], mid = t[other];
    p[side] = mid;
    if (mid) mid.over = p;
    t[other] = p;
    p.over = t;
    t.over = top;
    if (!top) root = t; else top[top.low === p ? 'low' : 'high'] = t;
  }
  const look = (t) => { fault = t.over?.red ? t : null; };
  function put(i) {
    const at = places()[i];
    if (!at || fault || list().length >= MOST) return;
    const t = at.over[at.side] = node(true, at.over);
    look(t);
    said = fault ? '[c:Two reds in a row]' : 'Nothing to repair';
  }
  /** One step of the repair, as in every textbook: the parent's sibling decides. */
  function repair() {
    if (!fault) return;
    const t = fault, p = t.over, top = p.over, beside = top.low === p ? top.high : top.low;
    repairs++;
    if (beside?.red) {
      p.red = beside.red = false;
      top.red = top !== root;
      said = top === root ? 'New colors, and the top stays black' : 'New colors';
      look(top);
    } else {
      const bent = (p.low === t) !== (top.low === p), up = bent ? t : p;
      if (bent) turn(t);
      turn(up);
      up.red = false;
      top.red = true;
      said = bent ? 'Two turns, and new colors' : 'A turn, and new colors';
      fault = null;
    }
  }
  const svg = stage.svg(W, H, 'A tree of red and black nodes, its free places with the number of black nodes on the way, and a red one to drop');
  const g = svg.group(), full = () => list().length >= MOST;
  /** Nodes and free places share the width, from left to right as they are in the order. */
  const wide = () => Math.min(26, (W - 30) / (2 * list().length)), X = (k) => 180 + (k - list().length) * wide(), Y = (l) => TOP + l * STEP;
  const near = (x) => limit(Math.round(((x - 180) / wide() + list().length) / 2), 0, list().length);
  stage.drawn(() => {
    if (drag && !stage.held) { const [x, y] = drag; drag = null; if (y > 60) put(near(x)); }
    g.clear();
    const all = list(), free = places(), over = drag && drag[1] > 60 ? near(drag[0]) : aim - 1, at = (t) => [X(2 * all.indexOf(t) + 1), Y(level(t))];
    for (const t of all) if (t.over) { const [[x1, y1], [x2, y2]] = [at(t.over), at(t)]; g.add('line', { x1, y1, x2, y2, class: t === fault ? 'c heavy dashed' : t.red ? 'c bold' : 'f bold' }); }
    free.forEach((f, i) => {
      const [x1, y1] = at(f.over), x = X(2 * i), y = Y(level(f.over) + 1) - 6, hit = i === over;
      g.add('line', { x1, y1, x2: x, y2: y, class: hit ? 'b bold' : 'f dashed' });
      g.add('rect', { x: x - 9, y: y - 9, width: 18, height: 18, rx: 4, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x - 9, y: y - 9, width: 18, height: 18, rx: 4, class: hit ? 'b bold' : 'f' });
      g.add('text', { x, y: y + 4.5, class: 'middle', style: 'fill:var(--text);stroke:none' }, f.black);
    });
    const ball = (x, y, red, mark) => {
      g.add('circle', { cx: x, cy: y, r: 12.5, style: `stroke:none;fill:var(--${red ? 'card' : 'text'})` });
      if (red) g.add('circle', { cx: x, cy: y, r: 12.5, class: `c area ${mark ? 'heavy' : 'bold'}` });
      g.add('text', { x, y: y + 5, class: 'middle', style: red ? INK : 'stroke:none;fill:var(--card);font-weight:600' }, red ? 'R' : 'B');
    };
    for (const t of all) ball(...at(t), t.red, t === fault || t === fault?.over);
    if (fault || full()) g.add('text', { x: 180, y: 29, class: 'middle' }, fault ? 'First the repair, then the next one' : 'The drawing is full');
    else {
      const [x, y] = drag ?? HOME;
      if (!drag) g.add('text', { x: 152, y: 29, class: 'end' }, 'A new one is red');
      g.add('circle', { cx: x, cy: y, r: 18, class: 'c halo' });
      ball(x, y, true);
    }
  });
  const grip = stage.handle({
    at: () => drag ?? HOME, to: (x, y) => { if (!fault && !full()) drag = [limit(x, 16, W - 16), limit(y, 18, H - 16)]; },
    axes: [{ label: 'Free place for the new one, from the left', min: 0, max: MOST + 1, step: 1, get: () => aim, set: (v) => { const i = Math.round(v); aim = 0; if (i) put(i - 1); }, say: (v) => (v ? `place ${v}` : 'none yet') }],
  });
  const show = () => grip.show(!fault && !full());
  stage.again.push(show);
  const ways = () => { const n = places().map((p) => p.nodes); return [Math.min(...n), Math.max(...n)]; };
  stage.numbers(() => `Shortest way: ${ways()[0]} | longest: ${ways()[1]}${said ? ` | ${said}` : ''}`);
  stage.buttons([['Repair', repair], ['Start again', begin]]);
  const fill = (list_) => { begin(); for (const i of list_) { put(i); while (fault) repair(); } };
  const last = () => list().length; // the place at the far right
  const film = (until) => async (film) => {
    for (let n = 0; n < 6 && !until(); n++) {
      if (fault) await film.press('Repair', 0.8);
      else { const i = last(), p = places()[i]; await film.move(HOME, [X(2 * i), Y(level(p.over) + 1) - 6], 0.9); }
    }
  };
  const checks = { drop: () => !stage.held && list().length > 3, repair: () => !stage.held && repairs > 0 && !fault, twice: () => !stage.held && !fault && ways()[1] === 2 * ways()[0] };
  return {
    checks,
    solve: { drop: () => { fill([3]); stage.update(); }, repair: () => { fill([3, 4]); stage.update(); }, twice: () => { fill([3, 4, 5]); stage.update(); } },
    film: { drop: film(checks.drop), repair: film(checks.repair), twice: film(checks.twice) },
  };
});
