// One of six small pictures lies under noise. The best guess is the average of the six, each weighted by how well it fits, calculated exactly (Bayes' rule).
// A finger paints into the noise, and the weights go to another picture.
visual('learning-machines-noise-best-guess', (stage) => {
  const N = 8, CELL = 20, TOP = 20, GX = 198, SMALL = 5.5, PITCH = 61, LOW = 194, HIDDEN = 0, LIGHT = 2.2;
  const PICTURES = {
    cup: ['........', '.#####..', '.#####..', '.#######', '.#####.#', '.#######', '.#####..', '........'],
    house: ['...##...', '..####..', '.######.', '########', '.######.', '.##..##.', '.##..##.', '.##..##.'],
    tree: ['..####..', '.######.', '.######.', '.######.', '..####..', '...##...', '...##...', '..####..'],
    arrow: ['........', '....#...', '....##..', '#######.', '########', '#######.', '....##..', '....#...'],
    moon: ['...###..', '..###...', '.###....', '.###....', '.###....', '.####..#', '..#####.', '...###..'],
    key: ['.###....', '##.##...', '#...#...', '##.#####', '.#######', '.....#.#', '.....#.#', '........'],
  };
  const names = Object.keys(PICTURES), list = names.map((n) => PICTURES[n].flatMap((r) => [...r].map((c) => (c === '#' ? 1 : -1))));
  let s = 2953787;
  const random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const noise = list[0].map(() => Math.sqrt(-2 * Math.log(random())) * Math.cos(TAU * random()));
  let share = 0.98, strokes = new Set(); // share: of the noise. The share of the picture goes with it, as their squares make 1
  const a = () => Math.sqrt(Math.max(0, 1 - share * share));
  const seen = () => noise.map((v, i) => (strokes.has(i) ? LIGHT : a() * list[HIDDEN][i] + share * v));
  /** How believable each picture is: how likely the noise is that would be left over, compared with the others. */
  function weights(x = seen()) {
    const logs = list.map((p) => -x.reduce((t, v, i) => t + (v - a() * p[i]) ** 2, 0) / 2 / share / share), top = Math.max(...logs), w = logs.map((l) => Math.exp(l - top)), sum = w.reduce((t, v) => t + v, 0);
    return w.map((v) => v / sum);
  }

  const svg = stage.svg(360, 268, 'A noisy picture, beside it the best guess of what is in it, and below the six pictures it can be, each with its weight');
  svg.add('text', { x: 2, y: 13 }, 'noisy picture: paint here');
  svg.add('text', { x: GX, y: 13 }, 'best guess');
  const board = (x, y, cell) => { svg.add('rect', { x: x - 1, y: y - 1, width: N * cell + 2, height: N * cell + 2, rx: 3 }); return noise.map((_, i) => svg.add('rect', { x: x + i % N * cell, y: y + Math.floor(i / N) * cell, width: cell + 0.2, height: cell + 0.2, class: 'plain' })); };
  const paint = (cells, values) => values.forEach((v, i) => { const c = Math.round(limit(128 + v * 62, 0, 255)); svg.set(cells[i], { style: `fill:rgb(${c},${c},${c})` }); });
  const left = board(2, TOP, CELL), right = board(GX, TOP, CELL);
  svg.arrow('f bold').to(168, TOP + 80, 192, TOP + 80);
  const X = (k) => 4 + k * PITCH, bars = list.map((p, k) => {
    paint(board(X(k), LOW, SMALL), p);
    svg.add('rect', { x: X(k), y: LOW + 50, width: 44, height: 6, rx: 3, class: 'grid' });
    return [svg.add('rect', { x: X(k), y: LOW + 50, height: 6, rx: 3, class: 'a solid plain' }), svg.add('text', { x: X(k) + 22, y: LOW + 72, class: 'middle' })];
  });
  // The noisy picture takes the finger. A pad over the drawing, so that the page doesn't scroll away under it.
  const pad = make('div');
  pad.tabIndex = 0;
  pad.setAttribute('role', 'button');
  pad.style.cssText = `position:absolute;touch-action:none;cursor:pointer;left:${2 / 360 * 100}%;top:${TOP / 268 * 100}%;width:${160 / 360 * 100}%;height:${160 / 268 * 100}%`;
  stage.box.append(pad);
  let finger = null, last = null, key = [3, 3];
  function stroke(e) {
    const [x, y] = stage.place(e).map((v, i) => (v - (i ? TOP : 2)) / CELL - 0.5), from = last ?? [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) * 2));
    for (let k = 0; k <= n; k++) {
      const c = Math.round(from[0] + (x - from[0]) * k / n), r = Math.round(from[1] + (y - from[1]) * k / n);
      if (c >= 0 && c < N && r >= 0 && r < N) strokes.add(r * N + c);
    }
    last = [x, y];
    stage.update();
  }
  pad.addEventListener('pointerdown', (e) => { if (finger !== null) return; finger = e.pointerId; try { pad.setPointerCapture(finger); } catch { /* a finger that is gone already */ } stage.held = true; last = null; stroke(e); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === finger) stroke(e); });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; stage.held = false; stage.update(); } });
  pad.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (way) key = key.map((v, i) => limit(v + way[i], 0, N - 1));
    else if (e.key === 'Enter' || e.key === ' ') strokes.add(key[1] * N + key[0]);
    else return;
    e.preventDefault();
    stage.update();
  });
  for (const e of ['focus', 'blur']) pad.addEventListener(e, () => draw());
  const spot = svg.add('rect', { width: CELL, height: CELL, rx: 3, class: 'e heavy' });
  function draw() {
    const w = weights();
    paint(left, seen());
    paint(right, list[0].map((_, i) => w.reduce((t, v, k) => t + v * list[k][i], 0)));
    bars.forEach(([bar, text], k) => { svg.set(bar, { width: Math.max(0.01, 44 * w[k]) }); svg.show(bar, w[k] > 0.02); svg.set(text, {}, `${Math.round(w[k] * 100)}%`); });
    svg.show(spot, pad.matches?.(':focus-visible') === true);
    svg.set(spot, { x: 2 + key[0] * CELL, y: TOP + key[1] * CELL });
    pad.setAttribute('aria-label', `The noisy picture, row ${key[1] + 1}, column ${key[0] + 1}. The arrow keys choose a point, Enter makes it bright`);
  }
  stage.drawn(draw);
  const best = () => { const w = weights(), top = Math.max(...w); return { top, name: names[w.indexOf(top)] }; };
  stage.numbers(() => { const { top, name } = best(); return `most weight: **${top < 0.17 ? 'all alike' : `${name}, ${Math.round(top * 100)}%`}** | painted: ${strokes.size} of 64`; });
  stage.slider({ label: 'Noise', color: 'b', min: 0.7, max: 1, step: 0.01, get: () => share, set: (v) => { share = round(v, 2); }, say: (v) => say(v, 2) });
  stage.buttons([['Take the paint away', () => { strokes = new Set(); }]]);
  const still = (test) => () => !stage.held && test(best());
  const wipe = [[2, 0], [3, 0], [4, 0], [5, 0], [2, 7], [3, 7], [4, 7], [5, 7]].map(([x, y]) => y * N + x);
  const put = (v, more = []) => () => { share = v; strokes = new Set(more); stage.update(); };
  return {
    checks: { sure: still(({ top }) => top >= 0.95 && !strokes.size), blur: still(({ top }) => top < 0.17), other: still(({ top, name }) => name !== names[HIDDEN] && top >= 0.7 && strokes.size > 0) },
    solve: { sure: put(0.9), blur: put(1), other: put(0.98, wipe) },
    film: {
      other: async (film) => { await film.set(0, 0.98); const p = (x, y) => [2 + (x + 0.5) * CELL, TOP + (y + 0.5) * CELL]; await film.move(p(2, 0), p(5, 0), 0.8); await film.move(p(2, 7), p(5, 7), 0.8); await film.wait(0.6); },
    },
  };
});
