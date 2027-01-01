// A linked list in memory: each box has a name and the number of the place where the next box is. A finger moves the boxes, and the numbers follow.
visual('programming-chain-memory', (stage) => {
  const W = 360, H = 322, NAMES = ['Ana', 'Ben', 'Cem', 'Dan'], TAKEN = [3, 8, 12], TOP = 62, WIDE = 104, HIGH = 42;
  const INK = 'stroke:none;fill:var(--text);font-size:15px;font-weight:600';
  let place, changed, moved, pull = null; // place: where each box is, 1 to 12. changed: who had to write a new number, -1 for the note. pull: { who, x, y }
  const start = () => { [place, changed, moved, pull] = [[5, 10, 2, 7], null, -1, null]; };
  start();
  const X = (p) => 62 + ((p - 1) % 3) * 118, Y = (p) => TOP + 26 + Math.floor((p - 1) / 3) * 66;
  const free = (p, who) => !TAKEN.includes(p) && !place.some((q, i) => i !== who && q === p);
  const nearest = (x, y, who) => Array.from({ length: 12 }, (_, i) => i + 1).filter((p) => free(p, who)).sort((a, b) => Math.hypot(X(a) - x, Y(a) - y) - Math.hypot(X(b) - x, Y(b) - y))[0];
  function move(who, to) {
    if (!free(to, who) || to === place[who]) return;
    place[who] = to;
    [changed, moved] = [who - 1, who];
  }
  const svg = stage.svg(W, H, 'Memory with twelve numbered places. Four boxes lie in it, each with a name and the number of the place of the next one');
  const back = svg.group(), shapes = svg.group();
  back.add('rect', { x: 4, y: TOP - 14, width: 352, height: 270, rx: 14, class: 'f', style: 'stroke-opacity:.5' });
  for (let p = 1; p <= 12; p++) {
    const other = TAKEN.includes(p);
    back.add('rect', { x: X(p) - WIDE / 2, y: Y(p) - HIGH / 2 + 5, width: WIDE, height: HIGH, rx: 8, class: other ? 'f area plain' : 'grid dashed', style: other ? 'fill-opacity:.18' : '' });
    if (other) back.add('text', { x: X(p), y: Y(p) + 10, class: 'middle' }, 'in use');
  }
  const where = (i) => (pull?.who === i ? [pull.x, pull.y] : [X(place[i]), Y(place[i]) + 5]);
  /** An arrow from the edge of the number in one box to the edge of another: straight to the right, in a bow under the row to the left, and up or down to one in another row. It runs behind the boxes. */
  function link([x1, y1], [x2, y2], hot) {
    const c = `${hot ? 'b' : 'e'} bold`, dy = y2 - y1, head = (x, y, u, v) => shapes.add('path', { d: `M${x} ${y}L${x - u * 10 - v * 5} ${y - v * 10 + u * 5}L${x - u * 10 + v * 5} ${y - v * 10 - u * 5}Z`, class: `${c} solid` });
    if (Math.abs(dy) < HIGH && x2 + 14 > x1) { const x = x2 + 14 - WIDE / 2 - 2; shapes.add('path', { d: `M${x1 + 21} ${y1}L${x - 8} ${y2}`, class: c }); head(x, y2, 1, 0); return; }
    if (Math.abs(dy) < HIGH) { const y = y2 + HIGH / 2 + 2; shapes.add('path', { d: `M${x1} ${y1 + HIGH / 2}C${x1 - 12} ${y + 20} ${x2 + 6} ${y + 22} ${x2} ${y + 8}`, class: c }); head(x2, y, 0, -1); return; }
    const s = Math.sign(dy), y = y2 - s * (HIGH / 2 + 2);
    shapes.add('path', { d: `M${x1} ${y1 + s * HIGH / 2}C${x1} ${y1 + s * (HIGH / 2 + 16)} ${x2} ${y - s * 24} ${x2} ${y - s * 8}`, class: c });
    head(x2, y, 0, s);
  }
  stage.drawn(() => {
    if (pull && !stage.held) { const { who, x, y } = pull; pull = null; move(who, nearest(x, y, who)); }
    shapes.clear();
    const now = place.map((p, i) => (pull?.who === i ? nearest(pull.x, pull.y, i) : p)), hot = pull ? (now[pull.who] === place[pull.who] ? null : pull.who - 1) : changed;
    if (pull) { const p = now[pull.who]; shapes.add('rect', { x: X(p) - WIDE / 2, y: Y(p) - HIGH / 2 + 5, width: WIDE, height: HIGH, rx: 8, class: 'e bold dashed' }); }
    link([115, 36 - HIGH / 2], where(0), hot === -1);
    for (let i = 0; i < 3; i++) { const [x, y] = where(i), [u, v] = where(i + 1); link([x + 31, y], [u - 14, v], hot === i); }
    for (let p = 1; p <= 12; p++) shapes.add('text', { x: X(p) - WIDE / 2 + 2, y: Y(p) - HIGH / 2 }, p);
    NAMES.forEach((name, i) => {
      const [x, y] = where(i), lit = hot === i;
      shapes.add('rect', { x: x - WIDE / 2, y: y - HIGH / 2, width: WIDE, height: HIGH, rx: 8, class: 'plain', style: 'fill:var(--card);fill-opacity:.85' });
      shapes.add('rect', { x: x - WIDE / 2, y: y - HIGH / 2, width: WIDE, height: HIGH, rx: 8, class: `a area ${pull?.who === i ? 'bold' : ''}` });
      if (lit) shapes.add('rect', { x: x + 11, y: y - HIGH / 2, width: 41, height: HIGH, rx: 8, class: 'b area bold' });
      shapes.add('line', { x1: x + 10, x2: x + 10, y1: y - HIGH / 2, y2: y + HIGH / 2, class: 'a' });
    });
    // The note with the place of the first one.
    shapes.add('rect', { x: 62, y: 6, width: 106, height: 30, rx: 8, class: `${hot === -1 ? 'b bold' : 'e'} area` });
    shapes.add('text', { x: 115, y: 26, class: 'middle', style: INK }, `first: ${now[0]}`);
    NAMES.forEach((name, i) => {
      const [x, y] = where(i);
      shapes.add('text', { x: x - 21, y: y + 5, class: 'middle', style: INK }, name);
      shapes.add('text', { x: x + 31, y: y + 5, class: 'middle', style: i < 3 ? INK : 'stroke:none' }, i < 3 ? now[i + 1] : 'end');
    });
  });
  NAMES.forEach((name, i) => stage.handle({
    at: () => where(i),
    to: (x, y) => { if (!pull || pull.who === i) pull = { who: i, x: limit(x, 56, W - 56), y: limit(y, TOP + 8, H - 30) }; },
    axes: [{ label: `The place of ${name}`, min: 1, max: 12, step: 1, get: () => place[i],
      set: (v) => { const way = v < place[i] ? -1 : 1; let p = Math.round(v); while (p >= 1 && p <= 12 && !free(p, i)) p += way; if (p >= 1 && p <= 12) move(i, p); } }],
  }));
  stage.numbers(() => `Read from the first: **Ana, Ben, Cem, Dan** | ${changed === null ? 'nothing moved yet' : 'new numbers: [b:1]'}`);
  stage.buttons([['Start again', start]]);
  const set = (list) => () => { start(); for (const [who, to] of list) move(who, to); stage.update(); };
  return {
    checks: { ben: () => !stage.held && moved === 1, first: () => !stage.held && moved === 0, turned: () => !stage.held && place[3] < place[2] && place[2] < place[1] && place[1] < place[0] },
    solve: { ben: set([[1, 6]]), first: set([[0, 9]]), turned: set([[3, 1], [1, 4]]) },
    film: {
      ben: (film) => film.set(1, 6), first: (film) => film.set(0, 9),
      turned: async (film) => { if (moved >= 0) await film.press('Start again'); await film.set(3, 1); await film.set(1, 4); },
    },
  };
});
