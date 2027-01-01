// One program for every pixel: large pixels lie covered, and a finger runs the program for each one it touches, until all of them run it at once.
visual('programming-shader-pixel', (stage) => {
  const CELL = 20, COLS = 18, ROWS = 10, W = COLS * CELL, HIGH = ROWS * CELL, H = 322, SUN = [210, 90];
  let size = 50, at = [3, 3], touched = false; // at: the pixel that was run last. touched: by the person
  const open = Array.from({ length: COLS * ROWS }, () => false);
  for (const [c, r] of [[3, 3], [1, 1], [6, 2], [2, 7], [5, 8], [7, 5], [9, 9], [13, 9], [16, 7], [15, 2], [8, 0], [0, 4], [12, 0], [17, 4]]) open[r * COLS + c] = true;

  const place = ([c, r]) => [(c + 0.5) * CELL, (r + 0.5) * CELL], away = (cell) => { const [x, y] = place(cell); return Math.hypot(x - SUN[0], y - SUN[1]); };
  const svg = stage.svg(W, H, 'A picture of large pixels, most of them covered, and below it the three lines of code that each of them runs');
  const covers = svg.group(), frame = svg.add('rect', { width: CELL, height: CELL, rx: 3, class: 'bold', style: 'stroke:var(--text)' });
  const cover = open.map((_, i) => covers.add('rect', { x: i % COLS * CELL, y: Math.floor(i / COLS) * CELL, width: CELL, height: CELL, class: 'grid', style: 'fill:var(--card)' }));
  const { number, write, glsl, pull } = stage.code(svg);
  const R = number('radius', 'How large the sun is', 'b', [20, 120, 5, 8], () => size, (v) => { size = v; });
  const rows = [['float d = distance(p, sun);'], ['if (d < ', R, ') return gold;'], ['return sky;']];
  const paint = stage.shader({
    height: HIGH, values: { radius: size, sun: SUN, a: 'a', b: 'b', card: 'card' },
    // A large pixel asks with the place of its middle.
    code: `vec4 sky, gold;\nvec4 shade(vec2 p) {\n${glsl(rows)}\n}\nvec3 color(vec2 p) { sky = vec4(mix(card, a, .45), 1.); gold = vec4(b / max(b.r, max(b.g, b.b)), 1.); return shade((floor(p / ${CELL}.) + .5) * ${CELL}.).rgb; }`,
  });

  // The board takes the finger: it lies over the drawing, because a browser doesn't keep a shape of it from scrolling the page.
  const board = make('div');
  board.tabIndex = 0;
  board.setAttribute('role', 'button');
  board.style.cssText = `position:absolute;touch-action:none;cursor:pointer;left:0;top:0;width:100%;height:${HIGH / H * 100}%`;
  stage.box.append(board);
  const run = (cell) => { at = cell; touched = true; open[cell[1] * COLS + cell[0]] = true; };
  let finger = null, last = null;
  function stroke(e) {
    const [x, y] = stage.place(e), to = [limit(Math.floor(x / CELL), 0, COLS - 1), limit(Math.floor(y / CELL), 0, ROWS - 1)], from = last ?? to;
    const n = Math.max(1, Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1])); // a quick finger leaves no gaps
    for (let k = 0; k <= n; k++) run([0, 1].map((i) => Math.round(from[i] + (to[i] - from[i]) * k / n)));
    last = to;
    stage.update();
  }
  board.addEventListener('pointerdown', (e) => {
    if (finger !== null) return;
    finger = e.pointerId;
    try { board.setPointerCapture(finger); } catch { /* a finger that is gone already */ }
    last = null;
    stroke(e);
  });
  board.addEventListener('pointermove', (e) => { if (e.pointerId === finger) stroke(e); });
  for (const end of ['pointerup', 'pointercancel']) board.addEventListener(end, (e) => { if (e.pointerId === finger) finger = null; });
  board.addEventListener('keydown', (e) => {
    const way = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!way) return;
    e.preventDefault();
    run([limit(at[0] + way[0], 0, COLS - 1), limit(at[1] + way[1], 0, ROWS - 1)]);
    stage.update();
  });

  const all = () => open.every(Boolean), gold = () => away(at) < size;
  function draw() {
    cover.forEach((e, i) => svg.show(e, !open[i]));
    svg.set(frame, { x: at[0] * CELL, y: at[1] * CELL });
    board.setAttribute('aria-label', `The pixel at ${place(at).join(', ')} is ${gold() ? 'gold' : 'sky'}. The arrow keys run the program for the next one`);
    write(226, rows);
    paint.set({ radius: size });
  }
  stage.drawn(draw);
  stage.numbers(() => `p = (${place(at).join(', ')}) | d ${is(away(at), 1)} | is d < ${size}? ${gold() ? 'Yes: [b:gold]' : 'No: [a:sky]'}`);
  stage.buttons([[() => (all() ? 'Cover them again' : 'Run it for all pixels'), () => { const on = !all(); open.fill(on); if (!on) open[at[1] * COLS + at[0]] = true; }]]);
  return {
    checks: { find: () => touched && gold(), all, edge: () => all() && size >= 85 },
    solve: {
      find: () => { run([9, 5]); stage.update(); },
      all: () => { open.fill(true); stage.update(); },
      edge: () => { open.fill(true); size = 85; stage.update(); },
    },
    film: {
      find: async (film) => { await film.move([50, 130], [170, 150], 1.2); await film.move([170, 150], [210, 110], 0.8); },
      all: (film) => film.press('Run it for all pixels', 0.8),
      edge: (film) => pull(film, R, 85),
    },
  };
});
