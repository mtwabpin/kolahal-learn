// A picture with thin lines, far away: a pixel covers many of its dots. One dot for each pixel hits or misses the lines. Smaller copies, made in advance, have the mean.
visual('programming-tri-copies', (stage) => {
  const W = 360, N = 32, SHOWN = 16, U = 10, A = [8, 26], B = [192, 26], SIZE = SHOWN * U, ROW = 222; // 16 by 16 of its dots are shown
  let s = 1, move = 0, copies = 0; // s: a pixel covers s by s dots
  const wrap = (i, n) => ((i % n) + n) % n;
  /** The picture, 32 by 32: a grid of lines one dot wide, 4 dots apart. 1 is dark. Then its copies, each dot the mean of four. */
  const levels = [Array.from({ length: N }, (_, j) => Array.from({ length: N }, (_, i) => (i % 4 === 0 || j % 4 === 0 ? 1 : 0)))];
  while (levels.at(-1).length > 1) { const b = levels.at(-1); levels.push(Array.from({ length: b.length / 2 }, (_, j) => Array.from({ length: b.length / 2 }, (_, i) => (b[2 * j][2 * i] + b[2 * j][2 * i + 1] + b[2 * j + 1][2 * i] + b[2 * j + 1][2 * i + 1]) / 4))); }
  const level = () => Math.log2(s);
  /** The value of copy k at a place of the large picture, mixed from the four dots around it. */
  const soft = (k, x, y) => {
    const t = levels[k], n = t.length, u = x / 2 ** k - 0.5, v = y / 2 ** k - 0.5, i = Math.floor(u), j = Math.floor(v), at = (a, b) => t[wrap(b, n)][wrap(a, n)], f = u - i, g = v - j;
    return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g;
  };
  /** What the pixel in column c and row r shows. The picture moves to the left under the pixels. */
  const shown = (c, r) => {
    const x = (c + 0.5 + move) * s, y = (r + 0.5) * s;
    if (!copies) return levels[0][wrap(Math.floor(y), N)][wrap(Math.floor(x), N)];
    const k = Math.floor(level()), rest = level() - k;
    return soft(k, x, y) * (1 - rest) + (rest ? soft(k + 1, x, y) * rest : 0);
  };
  /** All pixels: column, row, how much of each is in view, across and down, and its value. */
  const values = () => { const n = Math.ceil(SHOWN / s), part = (i) => Math.min(1, SHOWN / s - i), out = []; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push([c, r, part(c), part(r), shown(c, r)]); return out; };

  const svg = stage.svg(W, 318, 'Left a picture with thin lines under a grid of pixels, right what the pixels show, below smaller copies of the picture');
  const STEPS = 16;
  /** Squares of many grays as few paths: one for each gray. */
  const grays = (into) => { const all = Array.from({ length: STEPS }, (_, i) => into.add('path', { class: 'plain', style: `fill:var(--text);fill-opacity:${(i + 1) / STEPS}` })); return (list) => { const d = all.map(() => ''); for (const [x, y, w, h, v] of list) { const i = Math.round(v * STEPS) - 1; if (i >= 0) d[i] += `M${round(x, 2)} ${round(y, 2)}h${round(w, 2)}v${round(h, 2)}h${round(-w, 2)}z`; } all.forEach((e, i) => svg.set(e, { d: d[i] || 'M-9 -9' })); }; };
  const still = (k, x, y, u, into = svg) => grays(into)(levels[k].flatMap((row, j) => row.map((v, i) => [x + i * u, y + j * u, u, u, v])));
  svg.add('text', { x: A[0], y: 16 }, 'the picture, close');
  svg.add('text', { x: B[0], y: 16 }, 'what the pixels show');
  const cut = svg.add('clipPath', { id: 'tri-copies-cut' });
  cut.append(svg.add('rect', { x: A[0], y: A[1], width: SIZE, height: SIZE }));
  const moving = svg.group({ 'clip-path': 'url(#tri-copies-cut)' }).group();
  still(0, ...A, U, moving);
  const result = grays(svg);
  for (const [x, y] of [A, B]) svg.add('rect', { x, y, width: SIZE, height: SIZE, style: 'stroke:var(--muted)' });
  // The copies, each half as wide, from a large one of 64 units.
  svg.add('text', { x: A[0], y: ROW - 10 }, 'copies made in advance');
  let x = A[0];
  const frames = levels.map((t, k) => {
    const w = 80 / 2 ** k, at = x;
    still(k, at, ROW, 80 / N);
    x += w + 16;
    svg.add('text', { x: at + w / 2, y: ROW + w + 15, class: 'middle' }, t.length);
    return svg.add('rect', { x: at - 3, y: ROW - 3, width: w + 6, height: w + 6, class: 'd bold' });
  });
  const grid = svg.add('path', { class: 'b' }), square = svg.add('rect', { x: A[0], y: A[1], class: 'b heavy' }), asks = svg.add('path', { class: 'c' });
  const mirror = svg.add('rect', { x: B[0], y: B[1], class: 'b heavy' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  // The square that is pulled is that of the first pixel. The grip is beside its corner, so that the square can be seen.
  const held = () => [A[0] + s * U + 12, A[1] + s * U + 12];

  function draw() {
    const u = s * U, all = values();
    result(all.map(([c, r, w, h, v]) => [B[0] + c * u, B[1] + r * u, w * u, h * u, v]));
    svg.set(moving.root, { transform: `translate(${round(-move * u, 2)} 0)` });
    for (const e of [square, mirror]) svg.set(e, { width: u, height: u });
    // While pixels are as small as dots, only the first one has its place marked.
    let lines = '', dots = '';
    for (let i = 1; s > 1 && i * s < SHOWN; i++) lines += `M${A[0] + i * u} ${A[1]}v${SIZE}M${A[0]} ${A[1] + i * u}h${SIZE}`;
    for (const [c, r] of s > 1 ? all : [[0, 0]]) if ((Math.max(c, r) + 0.5) * s < SHOWN) dots += `M${A[0] + (c + 0.5) * u} ${A[1] + (r + 0.5) * u}h.01`;
    svg.set(grid, { d: lines || 'M-9 -9' });
    svg.set(asks, { d: dots, style: `stroke-width:${s > 1 ? 6 : 5}` });
    svg.show(asks, !copies);
    const [x, y] = held();
    for (const g of [halo, grip]) svg.set(g, { cx: x, cy: y });
    frames.forEach((e, k) => svg.show(e, copies && (k === Math.floor(level()) || k === Math.ceil(level()))));
  }
  stage.drawn(draw);
  const put = (v) => { s = limit(Math.round(v), 1, 8); };
  stage.handle({
    at: held,
    to: (a, b) => put((a - 12 - A[0] + b - 12 - A[1]) / 2 / U),
    axes: [{ label: 'How many dots a pixel covers, in each direction', min: 1, max: 8, step: 1, get: () => s, set: put }],
  });
  stage.slider({ label: 'The picture moves by', color: 'a', min: 0, max: 0.9, step: 0.1, get: () => move, set: (v) => { move = v; }, say: (v) => `${say(v, 1)} of a pixel` });
  stage.choice({ label: 'Where a pixel gets its color', options: ['From one dot', 'From a copy'], get: () => copies, set: (v) => { copies = v; } });
  stage.numbers(() => { const all = values(), dark = all.reduce((sum, [, , w, h, v]) => sum + w * h * v, 0) / (SHOWN / s) ** 2; return `[b:A pixel covers ${s} × ${s}] | Lines: ${Math.round(dark * 100)}%, in truth 44%`; });
  const all = (v) => values().every((e) => Math.abs(e[4] - v) < 1e-6);
  return {
    checks: {
      four: () => !stage.held && s === 4 && !copies,
      hit: () => !stage.held && s === 4 && !copies && all(1),
      copy: () => !stage.held && s === 4 && copies === 1,
    },
    solve: {
      four: () => { s = 4; copies = 0; stage.update(); },
      hit: () => { s = 4; copies = 0; move = 0.6; stage.update(); },
      copy: () => { s = 4; copies = 1; stage.update(); },
    },
  };
});
