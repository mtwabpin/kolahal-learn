// Wide or deep: a cave is searched with a waiting list. Whoever takes the oldest room from it goes wide, whoever takes the newest goes deep.
// A room is marked when it is entered, not when it gets on the list: only then is the newest first a true depth-first search. So a room can wait twice.
visual('programming-graph-cave', (stage) => {
  const W = 360, H = 286, NAMES = 'ABCDEFGHIJKL', INK = 'stroke:none;fill:var(--text);font-weight:600';
  const AT = [[46, 42], [136, 30], [222, 44], [314, 34], [40, 112], [128, 104], [226, 118], [318, 106], [48, 184], [140, 178], [222, 190], [312, 180]];
  const PATHS = ['AB', 'AE', 'BC', 'BF', 'CD', 'DH', 'EF', 'EI', 'FG', 'GK', 'HL', 'IJ', 'JK', 'KL'].map((p) => [...p].map((c) => NAMES.indexOf(c)));
  const doors = AT.map((_, i) => PATHS.filter((p) => p.includes(i)).map(([a, b]) => (a === i ? b : a)).sort((a, b) => a - b));
  let exit = 3, from, waiting, entered, takes; // waiting: [a room, from where it was seen]. from: for each room entered, where one came from
  const found = () => entered.includes(exit);
  /** Goes into a room, and puts its neighbors that weren't entered yet at the end of the list. Other cards for this room are of no use any more. */
  function enter([room, before]) {
    entered.push(room);
    from[room] = before;
    waiting = waiting.filter(([r]) => r !== room);
    if (room !== exit) for (const next of doors[room]) if (!(next in from)) waiting.push([next, room]);
  }
  function begin() { [from, waiting, entered, takes] = [{}, [], [], []]; enter([0, null]); }
  function take(newest) {
    if (found() || !waiting.length) return;
    if (waiting.length > 1) takes.push(newest); // with one card in the list there is nothing to choose
    enter(newest ? waiting.pop() : waiting.shift());
  }
  const wayTo = (room) => { const way = [room]; while (from[way[0]] !== null) way.unshift(from[way[0]]); return way; };
  /** The whole search for the exit in one way: the rooms entered, and how long the way is. */
  function whole(newest) {
    const kept = [from, waiting, entered, takes];
    begin();
    while (!found()) take(newest);
    const result = { rooms: entered.length, way: wayTo(exit).length - 1 };
    [from, waiting, entered, takes] = kept;
    return result;
  }
  begin();

  const svg = stage.svg(W, H, 'A cave of twelve rooms with paths between them, and the list of rooms that wait');
  for (const [a, b] of PATHS) svg.add('line', { x1: AT[a][0], y1: AT[a][1], x2: AT[b][0], y2: AT[b][1], class: 'grid', style: 'stroke-width:12' });
  const shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const out = found() ? wayTo(exit) : [];
    for (const [room, before] of [...waiting, ...Object.entries(from)]) {
      if (before === null) continue;
      const i = +room, on = out.includes(i) && out.includes(before), [[x1, y1], [x2, y2]] = [AT[before], AT[i]];
      shapes.add('line', { x1, y1, x2, y2, class: on ? 'd' : entered.includes(i) ? 'a bold' : 'b dashed', style: on ? 'stroke-width:7' : null });
    }
    AT.forEach(([cx, cy], i) => {
      const order = entered.indexOf(i), kind = order >= 0 ? 'a' : waiting.some(([r]) => r === i) ? 'b' : 'f';
      shapes.add('circle', { cx, cy, r: 17, style: 'fill:var(--card);stroke:none' });
      shapes.add('circle', { cx, cy, r: 17, class: `${kind} ${order >= 0 ? 'area bold' : kind === 'b' ? 'bold dashed' : ''}` });
      if (i === exit) { shapes.add('circle', { cx, cy, r: 22, class: 'e bold' }); shapes.add('text', { x: cx, y: cy + 37, class: 'e strong middle' }, 'exit'); }
      shapes.add('text', { x: cx, y: cy + 5, class: 'middle', style: `${INK};font-size:15px` }, NAMES[i]);
    });
    shapes.add('text', { x: AT[0][0], y: 17, class: 'a middle' }, 'start');
    // The list as cards, the oldest at the left.
    const y = 240, w = 38, x0 = W / 2 - waiting.length * w / 2;
    shapes.add('rect', { x: 2, y: y - 4, width: W - 4, height: 44, rx: 12, class: 'grid' });
    waiting.forEach(([room], k) => {
      shapes.add('rect', { x: x0 + k * w + 3, y, width: w - 6, height: 36, rx: 8, class: 'b area' });
      shapes.add('text', { x: x0 + (k + 0.5) * w, y: y + 23, class: 'middle', style: `${INK};font-size:15px` }, NAMES[room]);
    });
    if (waiting.length) { shapes.add('text', { x: 12, y: y + 23, class: 'b' }, 'oldest'); shapes.add('text', { x: W - 12, y: y + 23, class: 'b end' }, 'newest'); }
  });
  const move = (i) => { if (i !== exit) { exit = i; begin(); } };
  stage.handle({
    at: () => AT[exit],
    to: (x, y) => move(AT.map((p, i) => [Math.hypot(p[0] - x, p[1] - y), i]).slice(1).sort((p, q) => p[0] - q[0])[0][1]),
    axes: [{ label: 'The room with the exit', min: 1, max: 11, step: 1, get: () => exit, set: move, say: (v) => NAMES[v] }],
  });
  stage.numbers(() => `[a:${entered.length} of 12 rooms entered] | ${found() ? `[d:a way of ${wayTo(exit).length - 1}]` : `[b:${waiting.length} in the list]`}`);
  stage.buttons([['Take the oldest', () => take(false)], ['Take the newest', () => take(true)]]);
  stage.buttons([['Start again', begin]]);
  const all = (newest) => found() && takes.length > 0 && takes.every((t) => t === newest);
  const solve = (at, newest) => () => { exit = at; begin(); while (!found()) take(newest); stage.update(); };
  const film = (at, newest) => async (film) => {
    if (exit !== at) { await film.move(AT[exit], AT[at], 0.9); } else if (entered.length > 1) await film.press('Start again', 0.1);
    while (!found()) await film.press(newest ? 'Take the newest' : 'Take the oldest', 0);
  };
  return {
    checks: {
      wide: () => !stage.held && all(false),
      deep: () => !stage.held && all(true) && wayTo(exit).length - 1 > whole(false).way,
      luck: () => !stage.held && all(true) && entered.length < whole(false).rooms,
    },
    solve: { wide: solve(3, false), deep: solve(3, true), luck: solve(10, true) },
    film: { wide: film(3, false), deep: film(3, true), luck: film(10, true) },
  };
});
