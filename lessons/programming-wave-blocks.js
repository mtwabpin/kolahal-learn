// What a JPEG leaves out: each block of 8 by 8 cells is made of 64 wave patterns. A finger pulls the border of those that are kept.
visual('programming-wave-blocks', (stage) => {
  const W = 360, H = 316, SIZE = 48, PIC = 164, CELL = 16, TX = 212, TY = 182;
  const GLYPHS = { R: '11110100011000111110101001001010001', E: '11111100001000011110100001000011111', A: '01110100011000111111100011000110001', D: '11110100011000110001100011000111110', T: '11111001000010000100001000010000100', H: '10001100011000111111100011000110001', I: '11111001000010000100001000010011111', S: '01111100001000001110000010000111110', N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', W: '10001100011000110101101011101110001' };
  const WORDS = ['READ', 'THIS', 'NOW'];
  /** How much of a shape covers a cell, if its edge is [d] away and [w] wide. */
  const soft = (d, w) => limit(0.5 + d / w, 0, 1);
  // Both pictures as numbers from 0, black, to 100, white.
  function hills(x, y) {
    let v = 0.55 + 0.01 * y;
    v += (1 - v) * soft(7.5 - Math.hypot(x - 34.5, y - 13.5), 5);
    v += (0.5 - v) * soft(y - 27 + 6 * Math.sin((x + 4) / 9), 2.5);
    v += (0.2 + 0.006 * x - v) * soft(y - 37 + 5 * Math.sin((x - 14) / 11), 2.5);
    return v * 100;
  }
  function letters(x, y) {
    const glyph = GLYPHS[WORDS[y >> 4][Math.floor(x / 12)]], i = Math.floor((x % 12 - 1) / 2), j = Math.floor((y % 16 - 1) / 2);
    return glyph && i >= 0 && i < 5 && j >= 0 && j < 7 && glyph[j * 5 + i] === '1' ? 10 : 95;
  }
  const PICTURES = [hills, letters].map((f) => Array.from({ length: SIZE * SIZE }, (_, i) => f(i % SIZE, Math.floor(i / SIZE))));
  /** Wave number u at cell x of a block: from u = 0, the same everywhere, to 7, up and down in each cell. */
  const wave = Array.from({ length: 8 }, (_, u) => Array.from({ length: 8 }, (_, x) => Math.cos((2 * x + 1) * u * Math.PI / 16) * (u ? 0.5 : Math.SQRT1_2 / 2)));
  const B = [0, 1, 2, 3, 4, 5, 6, 7], of = (p, b, x, y) => p[(Math.floor(b / 6) * 8 + y) * SIZE + (b % 6) * 8 + x];
  // How much of each pattern is in each block: parts[picture][block][v * 8 + u].
  const parts = PICTURES.map((p) => Array.from({ length: 36 }, (_, b) => B.flatMap((v) => B.map((u) => B.reduce((s, y) => s + wave[v][y] * B.reduce((t, x) => t + of(p, b, x, y) * wave[u][x], 0), 0)))));
  let which = 0, kept = 15; // kept: how many of the slanted rows of patterns are kept, 1 to 15
  const keeps = (u, v) => u + v < kept, count = () => B.reduce((s, v) => s + B.filter((u) => keeps(u, v)).length, 0);
  /** The picture, put together again from the patterns that are kept. */
  function together() {
    const out = Array(SIZE * SIZE).fill(0);
    parts[which].forEach((list, b) => {
      for (const y of B) for (const x of B) {
        let s = 0;
        for (const v of B) for (const u of B) if (keeps(u, v)) s += list[v * 8 + u] * wave[v][y] * wave[u][x];
        out[(Math.floor(b / 6) * 8 + y) * SIZE + (b % 6) * 8 + x] = s;
      }
    });
    return out;
  }
  let made = '', now = [], off = 0;
  function work() {
    if (made === `${which} ${kept}`) return;
    made = `${which} ${kept}`;
    now = together();
    off = now.reduce((s, v, i) => s + Math.abs(v - PICTURES[which][i]), 0) / now.length;
  }
  /** Numbers from 0 to 100 as a small image, which the drawing shows larger. */
  function image(list, wide) {
    const canvas = Object.assign(document.createElement('canvas'), { width: wide, height: list.length / wide }), g = canvas.getContext('2d'), data = g.createImageData(canvas.width, canvas.height);
    list.forEach((v, i) => { data.data.set([v, v, v].map((n) => limit(n, 0, 100) * 2.55), i * 4); data.data[i * 4 + 3] = 255; });
    g.putImageData(data, 0, 0);
    return canvas.toDataURL();
  }
  const svg = stage.svg(W, H, 'A picture, the same picture made of fewer wave patterns, and a table of the 64 patterns');
  const SHARP = 'image-rendering:pixelated', right = W - PIC;
  svg.add('text', { x: PIC / 2, y: 13, class: 'middle' }, 'before');
  svg.add('text', { x: right + PIC / 2, y: 13, class: 'middle' }, 'from what is kept');
  const first = svg.add('image', { x: 0, y: 18, width: PIC, height: PIC - 8, preserveAspectRatio: 'none', style: SHARP }), second = svg.add('image', { x: right, y: 18, width: PIC, height: PIC - 8, preserveAspectRatio: 'none', style: SHARP });
  // The 64 patterns, each drawn with its own 8 by 8 cells.
  const table = Array.from({ length: 64 * 64 }, (_, i) => { const x = i % 64, y = Math.floor(i / 64), u = x >> 3, v = y >> 3; return 50 + 190 * wave[u][x & 7] * wave[v][y & 7] * (u ? 1 : Math.SQRT2) * (v ? 1 : Math.SQRT2); });
  svg.add('image', { x: TX, y: TY, width: CELL * 8, height: CELL * 8, href: image(table, 64), style: SHARP });
  const lines = svg.group();
  for (let i = 1; i < 8; i++) lines.add('path', { d: `M${TX + i * CELL} ${TY}v${CELL * 8}M${TX} ${TY + i * CELL}h${CELL * 8}`, style: 'stroke:var(--card);stroke-width:1.5' });
  const shapes = svg.group(), grip = () => { const d = (kept / 15) * 8 * CELL; return [TX + d, TY + d]; };
  let shown = -1;
  function draw() {
    work();
    if (shown !== which) { svg.set(first, { href: image(PICTURES[which], SIZE) }); shown = which; }
    svg.set(second, { href: image(now, SIZE) });
    shapes.clear();
    // The patterns that are left out lie under a veil, with a border along those that are kept.
    let border = '';
    for (const v of B) {
      const from = limit(kept - v, 0, 8), y = TY + v * CELL, x = TX + from * CELL;
      if (from < 8) shapes.add('rect', { x, y, width: (8 - from) * CELL, height: CELL, class: 'plain', style: 'fill:var(--card);fill-opacity:.82' });
      border += `${v ? 'L' : 'M'}${x} ${y}V${y + CELL}`;
    }
    shapes.add('path', { d: border, class: 'e bold' });
    shapes.add('rect', { x: TX, y: TY, width: CELL * 8, height: CELL * 8, class: 'f' });
    const [x, y] = grip();
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    const words = [['Kept of each block', ''], [`${count()} of 64 patterns`, 'strong e'], ['Off on average', ''], [`${off > 0.005 ? `≈ ${say(off)}` : 0} of 100`, 'strong c']];
    words.forEach(([t, c], i) => shapes.add('text', { x: 4, y: 208 + i * 22 + (i > 1 ? 14 : 0), class: c }, t));
  }
  stage.drawn(draw);
  const set = (v) => { kept = limit(Math.round(v), 1, 15); };
  stage.handle({
    at: grip,
    to: (x, y) => set(((x - TX) + (y - TY)) / 2 / (8 * CELL) * 15),
    axes: [{ label: 'How many slanted rows of patterns are kept', min: 1, max: 15, step: 1, get: () => kept, set, say: () => `${count()} of 64 patterns` }],
  });
  stage.choice({ label: 'Picture', options: ['Hills', 'Letters'], get: () => which, set: (i) => { which = i; } });
  const fewest = (k) => { work(); return !stage.held && off < 1 && kept === k; };
  const solve = (w, k) => () => { [which, kept] = [w, k]; stage.update(); };
  return {
    checks: { one: () => kept === 1 && !stage.held, hills: () => which === 0 && fewest(4), letters: () => which === 1 && fewest(12) },
    solve: { one: solve(0, 1), hills: solve(0, 4), letters: solve(1, 12) },
  };
});
