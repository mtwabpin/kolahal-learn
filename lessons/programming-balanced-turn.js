// A turn (rotation): a finger pulls a number up over the one above it. Each number keeps its column, so the order from left to right can't change.
visual('programming-balanced-turn', (stage) => {
  const W = 360, H = 318, N = 7, STEP = 38, INK = 'stroke:none;fill:var(--text)', X = (n) => 34 + (n - 1) * 48.6, Y = (level) => 24 + level * STEP;
  // For each number the one above it, 0 for none.
  const LINE = [0, 0, 1, 2, 3, 4, 5, 6], BEND = [0, 2, 6, 4, 2, 4, 0, 6];
  let above = [...LINE], turns = 0, drag = null, moved = 0, shape = 0; // drag: { n, from: above before, up: levels pulled }. moved: the number under which the line has changed
  const levels = (a) => { const out = [0]; for (let n = 1; n <= N; n++) { let l = 0; for (let k = n; a[k]; k = a[k]) l++; out.push(l); } return out; };
  /** Turns [n] over the one above it. What hung between the two changes sides. */
  function turn(a, n) {
    const b = [...a], p = a[n];
    if (!p) return { b, mid: 0 };
    const mid = a.findIndex((over, k) => k && over === n && (n < p ? k > n : k < n));
    b[n] = a[p];
    b[p] = n;
    if (mid > 0) b[mid] = p;
    return { b, mid: Math.max(mid, 0) };
  }
  const turned = (a, n, times) => { let out = { b: a, mid: 0 }; for (let i = 0; i < times; i++) out = turn(out.b, n); return out; };
  const start = (which) => { shape = which; above = [...(which ? BEND : LINE)]; [turns, drag, moved] = [0, null, 0]; };
  /** Where each number is now, also between two levels while one is pulled. */
  function now() {
    if (!drag) { const l = levels(above); return { a: above, y: l.map(Y), mid: moved }; }
    const low = Math.floor(drag.up), part = drag.up - low, before = turned(drag.from, drag.n, low), after = turned(drag.from, drag.n, Math.ceil(drag.up)), [p, q] = [levels(before.b), levels(after.b)];
    return { a: part < 0.5 ? before.b : after.b, y: p.map((l, i) => Y(l + (q[i] - l) * part)), mid: after.mid };
  }
  const svg = stage.svg(W, H, 'A tree of seven numbers in seven columns. Each can be pulled up over the one above it');
  const g = svg.group();
  stage.drawn(() => {
    if (drag && !stage.held) {
      const times = Math.round(drag.up), end = turned(drag.from, drag.n, times);
      if (times) { above = end.b; turns += times; moved = end.mid; }
      drag = null;
    }
    g.clear();
    const { a, y, mid } = now();
    for (let n = 1; n <= N; n++) {
      g.add('line', { x1: X(n), x2: X(n), y1: y[n] + 15, y2: H - 24, class: 'grid' });
      g.add('text', { x: X(n), y: H - 6, class: 'middle' }, n);
    }
    for (let n = 1; n <= N; n++) if (a[n]) g.add('line', { x1: X(a[n]), y1: y[a[n]], x2: X(n), y2: y[n], class: n === mid ? 'b heavy' : 'a bold' });
    for (let n = 1; n <= N; n++) {
      g.add('circle', { cx: X(n), cy: y[n], r: 14.5, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx: X(n), cy: y[n], r: 14.5, class: `${drag?.n === n ? 'e' : n === mid ? 'b' : 'a'} area bold` });
      g.add('text', { x: X(n), y: y[n] + 5.5, class: 'strong middle', style: INK }, n);
    }
  });
  const pull = (n, up) => { drag ??= { n, from: above, up: 0 }; drag.up = limit(up, 0, levels(drag.from)[n]); };
  for (let n = 1; n <= N; n++) {
    stage.handle({
      at: () => [X(n), now().y[n]], way: 'upright', to: (_, y) => pull(n, levels(drag?.from ?? above)[n] - (y - Y(0)) / STEP),
      axes: [{ label: `Level of ${n}, 1 is the top`, min: 1, max: N, step: 1, get: () => levels(above)[n] + 1, set: (v) => { const up = levels(above)[n] + 1 - Math.round(v); if (up > 0) pull(n, up); } }],
    });
  }
  const high = () => Math.max(...levels(now().a)) + 1;
  stage.numbers(() => `**${high()}** levels | ${turns} ${turns === 1 ? 'turn' : 'turns'}`);
  stage.choice({ label: 'The tree at the start', options: ['A line', 'A bend'], get: () => shape, set: start });
  stage.buttons([['Start again', () => start(shape)]]);
  const play = (which, list) => () => { start(which); for (const n of list) { above = turn(above, n).b; turns++; } stage.update(); };
  const film = (which, list) => async (film) => {
    await film.press(which ? 'A bend' : 'A line', 0.2);
    for (const n of list) { const y = Y(levels(above)[n]); await film.move([X(n), y], [X(n), y - STEP], 0.6); }
  };
  return {
    checks: { one: () => !stage.held && turns > 0, flat: () => !stage.held && !shape && high() === 3, bend: () => !stage.held && shape === 1 && high() === 3 },
    solve: { one: play(0, [2]), flat: play(0, [2, 4, 6, 4]), bend: play(1, [4, 4]) },
    film: { one: film(0, [2]), flat: film(0, [2, 4, 6, 4]), bend: film(1, [4, 4]) },
  };
});
