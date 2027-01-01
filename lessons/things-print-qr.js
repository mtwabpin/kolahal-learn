// A real square code, 21 by 21, with a sticker on it. The pieces that the sticker spoils are counted, and compared with how many the code can mend.
visual('things-print-qr', (stage) => {
  const TEXT = 'OPEN AT 9', N = 21, ALL = 26, MASK = 2;
  // [pieces with the text, how many wrong ones can be mended, the two bits that name the level], from the standard's table for the smallest code.
  const LEVELS = [[19, 2, 1], [9, 8, 2]];
  let level = 1, size = 3, at = [9, 9];

  // ---- The code itself ----
  const EXP = [], LOG = [];
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = x & 128 ? (x << 1) ^ 285 : x << 1; }
  const times = (x, y) => (x && y ? EXP[(LOG[x] + LOG[y]) % 255] : 0);
  function pieces([data]) {
    const CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:', bin = (v, n) => v.toString(2).padStart(n, '0');
    let bits = `0010${bin(TEXT.length, 9)}`;
    for (let i = 0; i < TEXT.length; i += 2) bits += i + 1 < TEXT.length ? bin(CHARS.indexOf(TEXT[i]) * 45 + CHARS.indexOf(TEXT[i + 1]), 11) : bin(CHARS.indexOf(TEXT[i]), 6);
    bits = bits.padEnd(Math.min(data * 8, bits.length + 4), '0');
    bits = bits.padEnd(Math.ceil(bits.length / 8) * 8, '0');
    const list = bits.match(/.{8}/g).map((v) => parseInt(v, 2));
    for (let i = 0; list.length < data; i++) list.push(i % 2 ? 17 : 236);
    // The rest are for repair: what is left after dividing by a polynomial (Reed and Solomon).
    let by = [1];
    for (let i = 0; i < ALL - data; i++) { const next = [...by, 0]; by.forEach((v, k) => { next[k + 1] ^= times(v, EXP[i]); }); by = next; }
    const left = [...list, ...Array(ALL - data).fill(0)];
    for (let i = 0; i < data; i++) { const f = left[i]; by.forEach((v, k) => { left[i + k] ^= times(v, f); }); }
    return [...list, ...left.slice(data)];
  }
  /** The squares of the code: { dark, piece }, and the places of the two copies of the 15 bits that say how it is written. */
  function make([data, , name]) {
    const dark = Array.from({ length: N }, () => Array(N).fill(false)), fixed = Array.from({ length: N }, () => Array(N).fill(false)), piece = Array.from({ length: N }, () => Array(N).fill(-1));
    const set = (r, c, v) => { if (r >= 0 && c >= 0 && r < N && c < N) { dark[r][c] = v; fixed[r][c] = true; } };
    for (const [r0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) { const d = Math.max(Math.abs(r - 3), Math.abs(c - 3)); set(r0 + r, c0 + c, d === 3 || d < 2); }
    for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    set(N - 8, 8, true);
    let rest = ((name << 3) | MASK) << 10;
    for (let i = 14; i >= 10; i--) if (rest >> i & 1) rest ^= 0x537 << (i - 10);
    const form = (((name << 3) | MASK) << 10 | rest) ^ 0x5412, near = [], far = [];
    for (let i = 0; i < 15; i++) {
      const v = (form >> i & 1) === 1;
      const p = i < 6 ? [i, 8] : i < 8 ? [i + 1, 8] : i === 8 ? [8, 7] : [8, 14 - i], q = i < 8 ? [8, N - 1 - i] : [N - 15 + i, 8];
      set(...p, v); set(...q, v);
      near.push(p); far.push(q);
    }
    const bits = pieces([data]).map((v) => v.toString(2).padStart(8, '0')).join('');
    let n = 0, up = true;
    for (let c = N - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (let k = 0; k < N; k++) for (const col of [c, c - 1]) {
        const r = up ? N - 1 - k : k;
        if (fixed[r][col]) continue;
        piece[r][col] = n >> 3;
        dark[r][col] = (bits[n++] === '1') !== (col % 3 === 0); // the mask: it breaks up large areas of one color
      }
      up = !up;
    }
    return { dark, piece, near, far };
  }
  const codes = LEVELS.map(make), hidden = (r, c) => c >= at[0] && c < at[0] + size && r >= at[1] && r < at[1] + size;
  /** What a reader makes of it. Hidden squares look white, so a piece is spoiled if one of them was black. */
  function look() {
    const { dark, piece, near, far } = codes[level], spoiled = new Set();
    let corner = false;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (piece[r][c] >= 0 && dark[r][c] && hidden(r, c)) spoiled.add(piece[r][c]);
    for (const [r0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]]) { let n = 0; for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) if (hidden(r0 + r, c0 + c)) n++; if (n > 6) corner = true; }
    const form = Math.min(...[near, far].map((l) => l.filter(([r, c]) => dark[r][c] && hidden(r, c)).length)) <= 3;
    return { spoiled, corner, reads: !corner && form && spoiled.size <= LEVELS[level][1] };
  }

  const W = 360, H = 302, S = 9, X0 = 40, Y0 = 40, // with four squares of white around it, as the standard asks
     PAPER = '#ffffff', INK = '#1d1b26';
  const svg = stage.svg(W, H, 'A square code with a sticker on it, and its 26 pieces, the spoiled ones crossed out');
  svg.add('rect', { x: 4, y: 4, width: (N + 8) * S, height: (N + 8) * S, rx: 8, style: `fill:${PAPER};stroke:var(--line)` });
  const squares = svg.add('path', { style: `fill:${INK};stroke:none`, 'shape-rendering': 'crispEdges' }), sticker = svg.add('rect', { rx: 3, style: `fill:${PAPER};stroke:none` }), tint = svg.add('rect', { rx: 3, class: 'b area bold', style: 'fill-opacity:.35' });
  const marks = svg.add('path', { class: 'c', style: 'fill:var(--c);fill-opacity:.4;stroke-width:1.5' }), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  // The pieces as a list: first those with the text, then those for repair.
  const PX = 274, PW = 20, place = (i) => [PX + (i % 4) * PW, 50 + Math.floor(i / 4) * PW];
  svg.add('text', { x: PX - 1, y: 22 }, 'its 26');
  svg.add('text', { x: PX - 1, y: 39 }, 'pieces');
  const boxes = Array.from({ length: ALL }, () => svg.add('rect', { width: PW - 4, height: PW - 4, rx: 4 })), crosses = svg.add('path', { class: 'c heavy', style: 'stroke-width:3' });
  svg.add('rect', { x: PX, y: 204, width: 12, height: 12, rx: 3, class: 'a area' });
  svg.add('text', { x: PX + 18, y: 215, class: 'a' }, 'text');
  svg.add('rect', { x: PX, y: 226, width: 12, height: 12, rx: 3, class: 'd area' });
  svg.add('text', { x: PX + 18, y: 237, class: 'd' }, 'repair');
  const says = svg.add('text', { x: 6, y: 289, class: 'strong' });
  let now;
  function draw() {
    const { dark, piece } = codes[level], [data, most] = LEVELS[level];
    now = look();
    let d = '', m = '', x = '';
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (dark[r][c]) d += `M${round(X0 + c * S, 2)} ${round(Y0 + r * S, 2)}h${S}v${S}h${-S}Z`;
      if (now.spoiled.has(piece[r][c])) {
        const [l, t, e, b] = [X0 + c * S, Y0 + r * S, X0 + (c + 1) * S, Y0 + (r + 1) * S].map((v) => round(v, 2));
        m += `M${l} ${t}H${e}V${b}H${l}Z`;
      }
    }
    svg.set(squares, { d });
    svg.set(marks, { d: m, style: 'fill:var(--c);fill-opacity:.38;stroke:none' });
    for (const e of [sticker, tint]) svg.set(e, { x: X0 + at[0] * S, y: Y0 + at[1] * S, width: size * S, height: size * S });
    for (const e of [halo, grip]) svg.set(e, { cx: X0 + (at[0] + size / 2) * S, cy: Y0 + (at[1] + size / 2) * S });
    boxes.forEach((e, i) => {
      const [bx, by] = place(i);
      svg.set(e, { x: bx, y: by, class: `${now.spoiled.has(i) ? 'c' : i < data ? 'a' : 'd'} area` });
      if (now.spoiled.has(i)) x += `M${bx + 4} ${by + 4}l8 8M${bx + 12} ${by + 4}l-8 8`;
    });
    svg.set(crosses, { d: x });
    svg.set(says, { class: `${now.reads ? 'd' : 'c'} strong` }, now.reads ? `Read: “${TEXT}”` : now.corner ? 'Not read: a corner square is hidden' : 'Not read: too many pieces spoiled');
    return most;
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:${now.spoiled.size} spoiled] | the code can mend **${LEVELS[level][1]}**`);
  const put = (c, r) => { at = [limit(Math.round(c), 0, N - size), limit(Math.round(r), 0, N - size)]; };
  stage.handle({
    at: () => [X0 + (at[0] + size / 2) * S, Y0 + (at[1] + size / 2) * S], to: (x, y) => put((x - X0) / S - size / 2, (y - Y0) / S - size / 2),
    axes: [{ label: 'The sticker, sideways', min: 0, max: 18, step: 1, get: () => at[0], set: (v) => put(v, at[1]) }, { label: 'The sticker, up and down', min: 0, max: 18, step: 1, get: () => at[1], set: (v) => put(at[0], v) }],
  });
  stage.slider({ label: 'Size of the sticker', color: 'b', min: 3, max: 13, get: () => size, set: (v) => {
    // A sticker at an edge of the code grows away from it, and another one around its middle.
    const grow = (p) => (p === 0 ? 0 : p === N - size ? N - v : p + (size - v) / 2);
    const next = at.map(grow);
    size = v;
    put(...next);
  }, say: (v) => `${v} by ${v} squares` });
  stage.choice({ label: 'How much repair', options: ['Little repair', 'Much repair'], get: () => level, set: (i) => { level = i; } });
  const free = () => at[0] + size === N && at[1] + size === N;
  const go = (l, s, c, r) => () => { [level, size] = [l, s]; put(c, r); stage.update(); };
  return {
    checks: {
      corner: () => level === 1 && free() && now.reads && now.spoiled.size > 0,
      square: () => level === 1 && now.corner && now.spoiled.size <= LEVELS[level][1],
      most: () => level === 1 && now.reads && now.spoiled.size === LEVELS[1][1],
      little: () => level === 0 && !now.corner && now.spoiled.size > 2 && !now.reads,
    },
    solve: { corner: go(1, 4, 17, 17), square: go(1, 6, 0, 0), most: () => { for (let s = 13; s > 3; s--) { go(1, s, N - s, N - s)(); if (now.reads) break; } }, little: go(0, 8, 13, 13) },
  };
});
