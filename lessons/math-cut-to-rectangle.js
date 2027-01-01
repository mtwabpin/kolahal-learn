// Areas by moving pieces: a parallelogram, a triangle and a trapezoid are cut, and the cut pieces turn them into rectangles.
visual('math-cut-to-rectangle', (stage) => {
  const U = 22, X = 26, FOOT = 250, NAMES = ['Parallelogram', 'Triangle', 'Trapezoid'];
  let kind = 0, moved = 0; // how far the pieces are, 0 to 1
  const lean = [3, 3, 2]; // how far to the right the upper side starts, in squares
  // Lengths in squares: the lower side, the upper side, the height, and how far the upper side can be pushed.
  const SHAPES = [{ low: 9, top: 9, high: 6, from: 1, to: 5 }, { low: 12, top: 0, high: 8, from: 2, to: 10 }, { low: 12, top: 6, high: 7, from: 1, to: 5 }];
  const shape = () => SHAPES[kind];
  /** The part that stays, the pieces that move, and the rectangle they make: corners in squares, y up. */
  function cut() {
    const { low, top, high } = shape(), o = lean[kind], mid = high / 2, r = o + top;
    if (kind === 0) {
      return { stays: [[o, 0], [low, 0], [low + o, high], [o, high]], pieces: [{ at: [[0, 0], [o, 0], [o, high]], by: [low, 0] }], made: [o, 0, low, high] };
    }
    if (kind === 1) {
      return {
        stays: [[0, 0], [low, 0], [(low + o) / 2, mid], [o / 2, mid]],
        pieces: [{ at: [[o / 2, mid], [o, mid], [o, high]], about: [o / 2, mid], turn: 1 }, { at: [[o, mid], [(low + o) / 2, mid], [o, high]], about: [(low + o) / 2, mid], turn: -1 }],
        made: [0, 0, low, mid],
      };
    }
    return {
      stays: [[o / 2, 0], [(low + r) / 2, 0], [(low + r) / 2, mid], [r, high], [o, high], [o / 2, mid]],
      pieces: [{ at: [[0, 0], [o / 2, 0], [o / 2, mid]], about: [o / 2, mid], turn: 1 }, { at: [[low, 0], [(low + r) / 2, 0], [(low + r) / 2, mid]], about: [(low + r) / 2, mid], turn: -1 }],
      made: [o / 2, 0, (low + r) / 2 - o / 2, high],
    };
  }
  /** A point of a piece, when the piece is t of its way. */
  function go({ by, about, turn }, [x, y], t) {
    if (by) return [x + by[0] * t, y + by[1] * t];
    const a = turn * Math.PI * t, [dx, dy] = [x - about[0], y - about[1]];
    return [about[0] + dx * Math.cos(a) - dy * Math.sin(a), about[1] + dx * Math.sin(a) + dy * Math.cos(a)];
  }
  const heart = ({ at }) => [0, 1].map((k) => at.reduce((s, p) => s + p[k], 0) / 3);
  const px = ([x, y]) => [X + x * U, FOOT - y * U];

  const svg = stage.svg(360, 284, 'A shape on squared paper, cut in pieces that can be moved');
  let grid = '';
  for (let i = 0; i <= 14; i++) grid += `M${X + i * U} ${FOOT - 9 * U}V${FOOT}`;
  for (let i = 0; i <= 9; i++) grid += `M${X} ${FOOT - i * U}h${14 * U}`;
  svg.add('path', { d: grid, class: 'grid' });
  const ghost = svg.add('path', { class: 'f dashed' }), rest = svg.add('path', { class: 'a area' }), pieces = [0, 1].map(() => svg.add('path', { class: 'b area' }));
  const made = svg.add('rect', { class: 'd heavy' }), high = svg.add('line', { class: 'c bold dashed' });
  const highText = svg.add('text', { class: 'c strong' }), lowText = svg.add('text', { y: FOOT + 22, class: 'a strong middle' }), topText = svg.add('text', { class: 'a strong middle' });
  const grips = ['b', 'e'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  const path = (list) => `M${list.map((p) => px(p).map((v) => round(v, 1)).join(' ')).join('L')}Z`;
  const place = () => { const p = cut().pieces[0]; return px(go(p, heart(p), moved)); };
  // The upper side is pushed at its right end, or at the triangle's tip.
  const end = () => px([lean[kind] + shape().top, shape().high]);
  stage.drawn(() => {
    const { low, top, high: h } = shape(), o = lean[kind], c = cut();
    svg.set(ghost, { d: moved ? path([[0, 0], [low, 0], [o + top, h], [o, h]]) : '' });
    svg.set(rest, { d: path(c.stays) });
    pieces.forEach((e, i) => { const p = c.pieces[i]; svg.set(e, { d: p ? path(p.at.map((q) => go(p, q, moved))) : '' }); });
    const [x, y, w, v] = c.made, [left, upper] = px([x, y + v]);
    svg.set(made, { x: left, y: upper, width: w * U, height: v * U });
    svg.show(made, moved === 1);
    const [hx, hy] = px([o, h]);
    svg.set(high, { x1: hx, x2: hx, y1: hy, y2: FOOT });
    svg.set(highText, { x: hx + 7, y: FOOT - 10 }, `h = ${h}`);
    const [a] = px([low / 2 + (kind ? 0 : o * moved), 0]); // it stays under the base
    svg.set(lowText, { x: a }, `${kind === 2 ? 'a' : 'b'} = ${low}`);
    svg.set(topText, { x: px([o + top / 2, 0])[0], y: hy - 10 }, 'c = 6');
    svg.show(topText, kind === 2);
    svg.set(grips[0].root, { transform: `translate(${place().map((q) => round(q, 1)).join(' ')})` });
    svg.set(grips[1].root, { transform: `translate(${end().join(' ')})` });
  });
  stage.numbers(() => {
    const [, , w, v] = cut().made;
    return moved === 1 ? `[d:Rectangle: ${say(w)} · ${say(v)} = ${say(w * v)} squares]` : 'Pull the yellow piece to where it is missing';
  });
  const setMoved = (t) => { moved = t < 0.1 ? 0 : t > 0.78 ? 1 : t; };
  const setLean = (v) => { lean[kind] = limit(Math.round(v * 2) / 2, shape().from, shape().to); };
  stage.handle({
    at: place,
    to: (x, y) => {
      const p = cut().pieces[0], a = px(heart(p)), b = px(go(p, heart(p), 1)), d = [b[0] - a[0], b[1] - a[1]];
      const along = limit(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2), 0, 1);
      setMoved(p.by ? along : Math.acos(1 - 2 * along) / Math.PI);
    },
    axes: [{ label: 'The cut piece, on its way to the rectangle', min: 0, max: 1, step: 0.2, get: () => moved, set: setMoved, say: (v) => (v === 1 ? 'a rectangle' : v ? 'on its way' : 'in its place') }],
  });
  stage.handle({
    at: end, to: (x) => setLean((x - X) / U - shape().top), way: 'sideways',
    axes: [{ label: 'The upper side, to the left or right', min: 1, max: 10, step: 0.5, get: () => lean[kind], set: setLean }],
  });
  stage.choice({ label: 'The shape', options: NAMES, get: () => kind, set: (i) => { if (i !== kind) { kind = i; moved = 0; } } });
  const set = (i) => () => { kind = i; moved = 1; stage.update(); }, done = (i) => () => kind === i && moved === 1;
  return { checks: { leaning: done(0), triangle: done(1), trapezium: done(2) }, solve: { leaning: set(0), triangle: set(1), trapezium: set(2) } };
});
