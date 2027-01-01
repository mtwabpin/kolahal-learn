// A block of the new picture is looked for in the picture before. A finger moves a frame over that one, and what is left of the block after taking the frame's cells away is shown.
visual('programming-video-block', (stage) => {
  const COLS = 27, ROWS = 20, N = 8, CELL = 8, W = 360, H = 316, L = 4, TOP = 20, RX = 246, BIG = 13, PX = COLS - N + 1, PY = ROWS - N + 1, SMALL = 5.2, MY = 232;
  const grain = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  const CAR = ['...88888....', '..8822228...', '.882222288..', '777777777779', '777777777777', '71117777111.', '.151....151.', '..1......1..'];
  const SHADE = { 1: 6, 2: 88, 5: 70, 7: 62, 8: 44, 9: 98 };
  /** The wall, the same every 4 cells sideways and every 4 down. The road, with a light line. */
  const street = (x, y) => (y >= 17 ? (y === 18 && x % 7 < 4 ? 80 : 26) : y === 16 ? 52 : y % 2 ? 40 : (x + (y % 4 ? 2 : 0)) % 4 ? 24 : 40);
  /** A picture as numbers from 0, black, to 100: the car's left edge, whether the bird is there, and a little noise of its own, as from a camera. */
  function picture(car, bird, k) {
    return Array.from({ length: COLS * ROWS }, (_, i) => {
      const x = i % COLS, y = Math.floor(i / COLS), part = CAR[y - 10 - car[1]]?.[x - car[0]];
      let v = part && part !== '.' ? SHADE[part] : street(x, y);
      if (bird) { const u = x - 18, w = y - 1, wing = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 4], [5, 3], [6, 2], [7, 2]]; if (wing[u] && (w === wing[u][1] || w === wing[u][1] + 1)) v = 96; }
      return v + (grain(x, y, k) - 0.5) * 4;
    });
  }
  const last = picture([4, 0], false, 1), next = picture([11, 1], true, 2);
  const BLOCKS = [{ name: 'Car', at: [14, 11] }, { name: 'Wall', at: [2, 1] }, { name: 'Bird', at: [18, 1] }];
  let which = 0, at = [...BLOCKS[0].at], tried = new Set();
  const cell = (list, x, y) => list[y * COLS + x], ALL = PX * PY;
  /** What is left of the block if the cells at [x, y] of the last picture are taken away, 64 numbers, and how much that is on average. */
  const left = ([x, y], k = which) => Array.from({ length: N * N }, (_, i) => cell(next, BLOCKS[k].at[0] + i % N, BLOCKS[k].at[1] + (i >> 3)) - cell(last, x + i % N, y + (i >> 3)));
  const known = new Map();
  const off = (p, k = which) => { const key = `${k} ${p}`; if (!known.has(key)) known.set(key, left(p, k).reduce((s, v) => s + Math.abs(v), 0) / (N * N)); return known.get(key); };
  /** From dark to light: 0 to 100. */
  const shade = (v) => { const k = limit(v / 100, 0, 1); return [25 + 225 * k, 23 + 221 * k, 36 + 201 * k]; };
  function image(list, wide, paint = shade) {
    const canvas = Object.assign(document.createElement('canvas'), { width: wide, height: list.length / wide }), g = canvas.getContext('2d'), data = g.createImageData(wide, list.length / wide);
    list.forEach((v, i) => data.data.set([...paint(v), 255], i * 4));
    g.putImageData(data, 0, 0);
    return canvas.toDataURL();
  }
  const svg = stage.svg(W, H, 'The picture before with a frame on it, beside it a block of the new picture and what is left of it, and below a map of the places that were tried');
  const SHARP = 'image-rendering:pixelated', put = (x, y, w, h) => svg.add('image', { x, y, width: w, height: h, preserveAspectRatio: 'none', style: SHARP });
  svg.add('text', { x: L, y: 13 }, 'the picture before');
  svg.set(put(L, TOP, COLS * CELL, ROWS * CELL), { href: image(last, COLS) });
  svg.add('text', { x: RX, y: 13, class: 'b' }, 'the new block');
  const block = put(RX, TOP, N * BIG, N * BIG), rest = put(RX, TOP + 134, N * BIG, N * BIG);
  svg.add('rect', { x: RX, y: TOP, width: N * BIG, height: N * BIG, class: 'b bold' });
  svg.add('text', { x: RX, y: TOP + 127, class: 'c' }, 'the rest');
  svg.add('rect', { x: RX, y: TOP + 134, width: N * BIG, height: N * BIG, class: 'c bold' });
  svg.add('text', { x: L, y: MY - 7 }, 'places tried');
  svg.add('rect', { x: L, y: MY, width: PX * SMALL, height: PY * SMALL, class: 'f' });
  const dots = svg.group(), words = [0, 1, 2].map((i) => svg.add('text', { x: L + PX * SMALL + 14, y: MY + 14 + i * 22 + (i === 2 ? 6 : 0), class: ['a', 'c strong', ''][i] }));
  const home = svg.add('rect', { width: N * CELL, height: N * CELL, class: 'b bold', style: 'stroke-dasharray:5 5' }), way = svg.arrow('a heavy');
  const frame = svg.add('rect', { width: N * CELL, height: N * CELL, class: 'a', style: 'stroke-width:3' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  // An edge in the color of the card, so that they are seen on the picture in every theme.
  for (const e of [home, frame, way.line, way.head]) e.style.filter = 'drop-shadow(0 0 1.5px var(--card)) drop-shadow(0 0 1px var(--card))';
  const X = (v) => L + v * CELL, Y = (v) => TOP + v * CELL, mid = (p) => [X(p[0] + N / 2), Y(p[1] + N / 2)];
  const sign = (v, more, less) => (v ? `${Math.abs(v)} ${v > 0 ? more : less}` : '');
  function draw() {
    tried.add(String(at));
    const b = BLOCKS[which].at, [x, y] = mid(at);
    svg.set(block, { href: image(left([0, 0]).map((v, i) => v + cell(last, i % N, i >> 3)), N) });
    svg.set(rest, { href: image(left(at).map((v) => Math.abs(v) * 1.3), N) });
    svg.set(home, { x: X(b[0]), y: Y(b[1]) });
    svg.set(frame, { x: X(at[0]), y: Y(at[1]) });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    const from = mid(b), far = Math.hypot(x - from[0], y - from[1]);
    if (far > 22) way.to(...from, x - (x - from[0]) / far * 15, y - (y - from[1]) / far * 15, 12); else way.show(false);
    // The darker a place on the map, the less was left there.
    dots.clear();
    let best = null;
    const list = Array.from({ length: ALL }, (_, i) => { const p = [i % PX, Math.floor(i / PX)]; if (!tried.has(String(p))) return null; if (!best || off(p) < off(best)) best = p; return off(p); });
    for (const [i, v] of list.entries()) if (v !== null) dots.add('rect', { x: L + (i % PX) * SMALL, y: MY + Math.floor(i / PX) * SMALL, width: SMALL, height: SMALL, class: 'plain', style: `fill:rgb(${shade(v * 2.2).map(Math.round)})` });
    dots.add('rect', { x: L + at[0] * SMALL - 1, y: MY + at[1] * SMALL - 1, width: SMALL + 2, height: SMALL + 2, class: 'a bold' });
    const move = [sign(at[0] - b[0], 'right', 'left'), sign(at[1] - b[1], 'down', 'up')].filter(Boolean).join(', ');
    svg.set(words[0], {}, `arrow: ${move || 'same place'}`);
    svg.set(words[1], {}, `rest: ${round(off(at), 1).toFixed(1)}`);
    svg.set(words[2], {}, `least so far: ${round(off(best), 1).toFixed(1)}`);
  }
  stage.drawn(draw);
  const set = (i) => (v) => { at[i] = limit(Math.round(v), 0, [PX, PY][i] - 1); };
  stage.handle({
    at: () => mid(at), to: (x, y) => { set(0)((x - L) / CELL - N / 2); set(1)((y - TOP) / CELL - N / 2); },
    axes: [{ label: 'The frame, sideways', min: 0, max: PX - 1, step: 1, get: () => at[0], set: set(0) }, { label: 'The frame, downward', min: 0, max: PY - 1, step: 1, get: () => at[1], set: set(1) }],
  });
  const choose = (i) => { which = i; at = [...BLOCKS[i].at]; tried = new Set(); };
  stage.choice({ label: 'The block', options: BLOCKS.map((b) => b.name), get: () => which, set: choose });
  const everywhere = () => { for (let i = 0; i < ALL; i++) tried.add(String([i % PX, Math.floor(i / PX)])); };
  stage.buttons([['Try all places', everywhere]]);
  const moved = () => at[0] !== BLOCKS[which].at[0] || at[1] !== BLOCKS[which].at[1], go = (k, p) => () => { if (which !== k) choose(k); at = [...p]; stage.update(); };
  return {
    checks: { car: () => !stage.held && which === 0 && off(at) < 9, wall: () => !stage.held && which === 1 && moved() && off(at) < 3, bird: () => which === 2 && tried.size === ALL },
    solve: { car: go(0, [7, 10]), wall: go(1, [6, 1]), bird: () => { go(2, BLOCKS[2].at)(); everywhere(); stage.update(); } },
    film: { bird: async (film) => { await film.press('Bird', 0.6); await film.press('Try all places', 1.5); } },
    test: { off, PX, PY, BLOCKS },
  };
});
