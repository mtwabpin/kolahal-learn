// A town of 25 houses, cut into five districts of five. A finger paints a district over its neighbors, and each district sends one person.
visual('math-voting-map-lines', (stage) => {
  const W = 360, N = 5, CELL = 54, LEFT = 45, TOP = 6, H = N * CELL + 12;
  const BLUE = [...'ByyyyyByBBByBBByyyyyBByyy'].map((c) => c === 'B'), ROWS = Array.from({ length: 25 }, (_, i) => Math.floor(i / 5));
  const OTHER = ROWS.map((k, i) => (i === 9 ? 0 : i === 0 ? 1 : k));
  let map = [...ROWS], at = [0, 0], brush = null; // map: the district of each house
  const near = (i) => [i % 5 ? i - 1 : -1, i % 5 < 4 ? i + 1 : -1, i - 5, i + 5 < 25 ? i + 5 : -1].filter((k) => k >= 0);
  const houses = (k) => map.flatMap((v, i) => (v === k ? [i] : []));
  function whole(k) { const all = houses(k); if (!all.length) return false; const seen = new Set([all[0]]); for (const i of seen) for (const n of near(i)) if (map[n] === k) seen.add(n); return seen.size === all.length; }
  const fine = (k) => houses(k).length === 5 && whole(k), winner = (k) => houses(k).filter((i) => BLUE[i]).length >= 3;
  const valid = () => [0, 1, 2, 3, 4].every(fine), seats = () => [0, 1, 2, 3, 4].filter((k) => fine(k) && winner(k)).length;

  const svg = stage.svg(W, H, 'A map of 25 houses in five rows, 10 blue and round, 15 yellow and square, with thick lines around five districts');
  const shapes = svg.group(), board = make('div');
  board.tabIndex = 0;
  board.setAttribute('role', 'button');
  board.style.cssText = `position:absolute;touch-action:none;cursor:pointer;left:${LEFT / W * 100}%;top:${TOP / H * 100}%;width:${N * CELL / W * 100}%;height:${N * CELL / H * 100}%`;
  stage.box.append(board);
  let finger = null, last = null;
  const put = (i) => { if (brush === null) return; map[i] = brush; };
  function stroke(e) {
    const [x, y] = stage.place(e), c = Math.floor((x - LEFT) / CELL), r = Math.floor((y - TOP) / CELL);
    if (c < 0 || r < 0 || c >= N || r >= N) return;
    // Near a corner of four cells a finger on a slant would take one it doesn't want: the outer edge of a cell doesn't count.
    const [u, v] = [(x - LEFT) / CELL - c, (y - TOP) / CELL - r];
    if (last && Math.min(u, v, 1 - u, 1 - v) < 0.12) return;
    const to = [r, c], from = last ?? to, n = Math.max(1, Math.abs(to[0] - from[0]) + Math.abs(to[1] - from[1]));
    for (let k = 0; k <= n; k++) put(Math.round(from[0] + (to[0] - from[0]) * k / n) * 5 + Math.round(from[1] + (to[1] - from[1]) * k / n));
    last = at = to;
    stage.update();
  }
  board.addEventListener('pointerdown', (e) => {
    if (finger !== null) return;
    finger = e.pointerId;
    try { board.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    const [x, y] = stage.place(e), c = limit(Math.floor((x - LEFT) / CELL), 0, 4), r = limit(Math.floor((y - TOP) / CELL), 0, 4);
    stage.held = true; brush = map[r * 5 + c]; last = null;
    stroke(e);
  });
  board.addEventListener('pointermove', (e) => { if (e.pointerId === finger) stroke(e); });
  for (const end of ['pointerup', 'pointercancel']) board.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; brush = null; stage.held = false; stage.update(); } });
  // With a keyboard: the arrows go from house to house, and with Shift they take the district along.
  board.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (!way) return;
    const from = map[at[0] * 5 + at[1]];
    at = at.map((v, i) => limit(v + way[i], 0, 4));
    if (e.shiftKey) map[at[0] * 5 + at[1]] = from;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) board.addEventListener(e, () => draw());
  function draw() {
    shapes.clear();
    board.setAttribute('aria-label', `The map, row ${at[0] + 1}, house ${at[1] + 1}: ${BLUE[at[0] * 5 + at[1]] ? 'blue' : 'yellow'}. The arrow keys go to a house, with Shift they take its district along`);
    map.forEach((k, i) => {
      const x = LEFT + i % 5 * CELL, y = TOP + Math.floor(i / 5) * CELL, ok = fine(k), blue = BLUE[i];
      shapes.add('rect', { x, y, width: CELL, height: CELL, class: `${ok ? (winner(k) ? 'a' : 'b') : 'f'} area plain`, style: `fill-opacity:${ok ? 0.3 : 0.08}` });
      const [cx, cy] = [x + CELL / 2, y + CELL / 2];
      if (blue) shapes.add('circle', { cx, cy, r: 11, class: 'a solid plain' }); else shapes.add('rect', { x: cx - 9.5, y: cy - 9.5, width: 19, height: 19, rx: 2, class: 'b solid plain' });
    });
    let thin = '', thick = '';
    map.forEach((k, i) => {
      const c = i % 5, r = Math.floor(i / 5), x = LEFT + c * CELL, y = TOP + r * CELL;
      if (c < 4) { const s = `M${x + CELL} ${y}v${CELL}`; if (map[i + 1] === k) thin += s; else thick += s; }
      if (r < 4) { const s = `M${x} ${y + CELL}h${CELL}`; if (map[i + 5] === k) thin += s; else thick += s; }
    });
    shapes.add('path', { d: thin, class: 'grid' });
    shapes.add('path', { d: `${thick}M${LEFT} ${TOP}h${N * CELL}v${N * CELL}h${-N * CELL}Z`, style: 'stroke:var(--text);stroke-width:4;fill:none;stroke-linecap:round;stroke-linejoin:round' });
    // A district with too many or too few houses says so at its first house.
    for (let k = 0; k < 5; k++) {
      const all = houses(k);
      if (!all.length || fine(k)) continue;
      const x = LEFT + all[0] % 5 * CELL, y = TOP + Math.floor(all[0] / 5) * CELL;
      shapes.add('text', { x: x + 7, y: y + 16, class: 'c strong' }, all.length);
    }
    if (board.matches(':focus-visible')) shapes.add('rect', { x: LEFT + at[1] * CELL + 5, y: TOP + at[0] * CELL + 5, width: CELL - 10, height: CELL - 10, rx: 6, class: 'e bold', style: 'fill:none' });
  }
  stage.drawn(draw);
  stage.numbers(() => `votes: [a:blue] 10, [b:yellow] 15 | ${valid() ? `seats: **[a:blue] ${seats()}, [b:yellow] ${5 - seats()}**` : houses(0).length && [0, 1, 2, 3, 4].every((k) => houses(k).length) ? 'each district needs 5 houses in one piece' : 'a district is gone'}`);
  stage.buttons([['Rows again', () => { map = [...ROWS]; }]]);

  /** The cut with [goal] blue seats that is nearest to the rows, found by trying all of them. */
  function search(goal) {
    const mask = (k) => k.reduce((s, i) => s | 1 << i, 0), pieces = new Map();
    const grow = (s) => { const m = mask(s); if (pieces.has(`${m}`)) return; pieces.set(`${m}`, s.length === 5 ? [...s].sort((a, b) => a - b) : null); if (s.length < 5) for (const i of s) for (const n of near(i)) if (!s.includes(n)) grow([...s, n]); };
    for (let i = 0; i < 25; i++) grow([i]);
    const by = Array.from({ length: 25 }, () => []);
    for (const p of pieces.values()) if (p) by[p[0]].push([p, mask(p), p.filter((i) => BLUE[i]).length >= 3 ? 1 : 0]);
    let best = null, least = 99;
    const fill = (used, list, blue) => {
      if (list.length === 5) {
        if (blue !== goal) return;
        const next = Array(25), free = new Set([0, 1, 2, 3, 4]);
        for (const p of list) { const k = [...free].sort((a, b) => p.filter((i) => ROWS[i] === b).length - p.filter((i) => ROWS[i] === a).length)[0]; free.delete(k); for (const i of p) next[i] = k; }
        const far = next.filter((k, i) => k !== ROWS[i]).length;
        if (far < least) { least = far; best = next; }
        return;
      }
      let i = 0;
      while (used >> i & 1) i++;
      for (const [p, m, b] of by[i]) if (!(m & used)) fill(used | m, [...list, p], blue + b);
    };
    fill(0, [], 0);
    return best;
  }
  const found = {}, goal = (n) => [...(found[n] ??= search(n))], spot = (i) => [LEFT + (i % 5 + 0.5) * CELL, TOP + (Math.floor(i / 5) + 0.5) * CELL];
  /** For the film: a finger takes each house that changes, from a neighbor that belongs to the right district already. */
  async function show(film, n) {
    await film.press('Rows again');
    const want = goal(n);
    for (let turn = 0; turn < 12; turn++) {
      const i = want.findIndex((k, j) => k !== map[j] && near(j).some((m) => map[m] === k && want[m] === k));
      if (i < 0) break;
      const from = near(i).find((m) => map[m] === want[i] && want[m] === want[i]);
      await film.move(spot(from), spot(i), 0.45, () => {});
      map[i] = want[i];
      stage.update();
    }
  }
  return {
    checks: { other: () => !stage.held && valid() && map.some((k, i) => k !== ROWS[i]), none: () => !stage.held && valid() && seats() === 0, most: () => !stage.held && valid() && seats() === 3 },
    solve: { other: () => { map = [...OTHER]; stage.update(); }, none: () => { map = goal(0); stage.update(); }, most: () => { map = goal(3); stage.update(); } },
    film: { other: async (film) => { await film.move(spot(4), spot(9), 0.6, () => {}); map[9] = 0; stage.update(); await film.move(spot(5), spot(0), 0.6, () => {}); map[0] = 1; stage.update(); }, none: (film) => show(film, 0), most: (film) => show(film, 3) },
  };
});
