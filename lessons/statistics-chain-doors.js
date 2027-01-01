// Where a chain settles: 280 visitors in six rooms. Each minute half of the people in a room stay, and the others leave by its doors, as many by each. Who
// does what is drawn by chance. The crowd settles, the single visitor doesn't, and a room has as many people as its number of doors says.
visual('statistics-chain-doors', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 300, PEOPLE = 280, LONG = 40, ROOM = [114, 142], EDGE = [9, 8], GAP = 30, NAMES = 'ABCDEF';
  const DOORS = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]];
  const corner = (r) => [EDGE[0] + (r % 3) * ROOM[0], EDGE[1] + Math.floor(r / 3) * ROOM[1]], middle = (r) => corner(r).map((v, i) => v + ROOM[i] / 2);
  const between = ([a, b]) => middle(a).map((v, i) => (v + middle(b)[i]) / 2);
  let open = DOORS.map(() => true), random = draws(11), at = Array.from({ length: PEOPLE }, (_, i) => i % 6), minutes = 0, todo = 0, met = []; // met: the rooms everyone was called to
  const next = (r) => DOORS.flatMap(([a, b], i) => (open[i] && (a === r || b === r) ? [a === r ? b : a] : []));
  const count = () => { const c = Array(6).fill(0); for (const r of at) c[r]++; return c; };
  function minute() {
    const here = NAMES.split('').map(() => []);
    at.forEach((r, i) => here[r].push(i));
    here.forEach((list, r) => {
      const ways = next(r), first = Math.floor(random() * 2), door = Math.floor(random() * ways.length);
      for (let i = list.length - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [list[i], list[k]] = [list[k], list[i]]; }
      if (ways.length) list.forEach((who, k) => { if ((k + first) % 2) at[who] = ways[(door + (k >> 1)) % ways.length]; });
    });
    minutes++;
  }
  /** Which rooms one can get to from the first. */
  const parts = () => { const seen = new Set([0]); for (const r of seen) for (const q of next(r)) seen.add(q); return seen.size; };
  const gather = (r) => { at = at.map(() => r); met.push(r); minutes = todo = 0; }, turn = (i) => { open[i] = !open[i]; minutes = todo = 0; };

  const svg = stage.svg(W, H, 'The plan of six rooms with doors between them, and a dot for each of 280 visitors');
  const walls = svg.add('path', { class: 'f', style: 'stroke-width:5;stroke:var(--text);stroke-opacity:.75' }), ways = svg.add('path', { class: 'd', style: 'stroke-width:3' });
  const crowd = svg.add('path', { class: 'a', style: 'stroke-width:5;stroke-opacity:.85' }), one = svg.add('circle', { r: 6, class: 'c dot' });
  const numbers = NAMES.split('').map((_, r) => svg.add('text', { x: corner(r)[0] + 9, y: corner(r)[1] + 21, class: 'strong' }));
  /** A place in the room for each visitor: 14 in a row, in an order that fills the room evenly. */
  const ORDER = [], free = Array.from({ length: PEOPLE }, (_, k) => k);
  for (let k = 0; k < PEOPLE; k++) {
    // The free place nearest to the next point of a sequence that never clumps (M. Roberts' R2).
    const x = (0.5 + k * 0.7548777) % 1 * 14, y = (0.5 + k * 0.5698403) % 1 * 20, far = (i) => Math.hypot(i % 14 + 0.5 - x, Math.floor(i / 14) + 0.5 - y);
    let best = 0;
    for (let i = 1; i < free.length; i++) if (far(free[i]) < far(free[best])) best = i;
    ORDER.push(free.splice(best, 1)[0]);
  }
  const spot = (r, k) => { const [x, y] = corner(r); return [x + 11 + (ORDER[k] % 14) * 7, y + 32 + Math.floor(ORDER[k] / 14) * 5]; };

  function draw() {
    let d = '';
    for (let r = 0; r < 6; r++) { const [x, y] = corner(r); if (r % 3 === 0) d += `M${x} ${y}v${ROOM[1]}`; if (r % 3 === 2) d += `M${x + ROOM[0]} ${y}v${ROOM[1]}`; d += r < 3 ? `M${x} ${y}h${ROOM[0]}` : `M${x} ${y + ROOM[1]}h${ROOM[0]}`; }
    let way = '';
    DOORS.forEach((door, i) => {
      const [x, y] = between(door), side = i < 4, half = ROOM[side ? 1 : 0] / 2, line = (a, b) => (side ? `M${x} ${y + a}V${y + b}` : `M${x + a} ${y}H${x + b}`);
      if (!open[i]) { d += line(-half, half); return; }
      d += line(-half, -GAP / 2) + line(GAP / 2, half);
      // An open door: its leaf stands out from the wall.
      way += side ? `M${x} ${y - GAP / 2}l14 9` : `M${x - GAP / 2} ${y}l9 14`;
    });
    svg.set(walls, { d });
    svg.set(ways, { d: way || null });
    const filled = Array(6).fill(0);
    let dots = '', mine;
    // The marked visitor is the last one in the list.
    at.forEach((r, i) => { const p = spot(r, filled[r]++); if (i === PEOPLE - 1) mine = p; else dots += `M${p[0]} ${p[1]}h0`; });
    svg.set(crowd, { d: dots });
    svg.set(one, { cx: mine[0], cy: mine[1] });
    count().forEach((n, r) => svg.set(numbers[r], {}, n));
    rooms.forEach((b, r) => b.setAttribute('aria-label', `Room ${NAMES[r]}, ${count()[r]} visitors, ${next(r).length} doors. Call everyone here`));
    doors.forEach((b, i) => { b.setAttribute('aria-label', `Door between ${NAMES[DOORS[i][0]]} and ${NAMES[DOORS[i][1]]}`); b.setAttribute('aria-pressed', open[i]); });
  }
  /** A button over a place of the drawing. */
  function over([x, y], wide, high, act) {
    const b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:12px;transform:translate(-50%,-50%);left:${x / W * 100}%;top:${y / H * 100}%;width:${wide};height:${high}`;
    press(b, () => { act(); stage.update(); });
    stage.box.append(b);
    return b;
  }
  const rooms = NAMES.split('').map((_, r) => over(middle(r), `calc(${ROOM[0] / W * 100}% - 50px)`, `calc(${ROOM[1] / H * 100}% - 50px)`, () => gather(r)));
  const doors = DOORS.map((d, i) => over(between(d), '48px', '48px', () => turn(i)));
  for (const b of rooms) b.style.minWidth = b.style.minHeight = '48px';
  stage.drawn(draw);
  stage.numbers(() => `minute ${minutes} | open doors: [d:${open.filter(Boolean).length}]`);
  let wait = 0;
  const motion = stage.motion((s) => { wait += s; if (wait < 0.065) return; wait = 0; if (todo > 0) { minute(); todo--; } if (!todo) motion.rest(); stage.update(); }, { go: false });
  const many = () => { todo = LONG; if (stage.calm) { for (; todo; todo--) minute(); } else motion.go(); };
  stage.buttons([['1 minute', () => { todo = 0; minute(); }], [`${LONG} minutes`, many]]);
  const later = () => { while (minutes < LONG) minute(); todo = 0; stage.update(); }, done = () => minutes >= LONG && !todo;
  const set = (list) => { open = DOORS.map((_, i) => list.includes(i)); minutes = 0; };
  const all = [0, 1, 2, 3, 4, 5, 6], call = async (film, r) => { await film.tap(...middle(r)); await film.press(`${LONG} minutes`, 3); };
  return {
    checks: {
      one: () => done() && open.every(Boolean) && met.length > 0,
      other: () => done() && open.every(Boolean) && met.length > 1 && met.at(-1) !== met.at(-2),
      even: () => done() && [0, 1, 2, 3, 4, 5].every((r) => next(r).length === 2) && parts() === 6,
      split: () => done() && parts() < 6 && count().some((n) => !n),
    },
    solve: {
      one: () => { gather(0); later(); },
      other: () => { if (!met.length) gather(0); gather(met.at(-1) === 5 ? 0 : 5); later(); },
      even: () => { set(all.filter((i) => i !== 5)); later(); },
      split: () => { set([0, 2, 4, 5, 6]); gather(0); later(); },
    },
    film: {
      one: (film) => call(film, 0), other: (film) => call(film, 5),
      even: async (film) => { await film.tap(...between(DOORS[5])); await film.press(`${LONG} minutes`, 3); },
      split: async (film) => { await film.tap(...between(DOORS[1])); await film.tap(...between(DOORS[3])); await call(film, 0); },
    },
  };
});
