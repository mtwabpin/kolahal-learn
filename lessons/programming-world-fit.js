// Pieces of a map that fit together. Each cell shows all pieces it may still become. Two cells are set by a finger, the rest follows: what a neighbor can't stand beside is struck off.
visual('programming-world-fit', (stage) => {
  const W = 360, COLS = 8, ROWS = 6, CELL = 44, LEFT = 4, TOP = 2, H = 314, KINDS = ['Water', 'Beach', 'Meadow', 'Wood', 'Rock'], LAST = KINDS.length - 1;
  const FILL = ['color-mix(in srgb, var(--info) 62%, var(--card))', 'color-mix(in srgb, var(--warn) 55%, var(--card))', 'color-mix(in srgb, var(--good) 38%, var(--card))', 'color-mix(in srgb, var(--good) 88%, var(--card))', 'color-mix(in srgb, var(--muted) 72%, var(--card))'];
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  let water = [1, 4], rock = [6, 1], chosen = [], seed = 3, random = draws(seed); // chosen: what chance has set, [column, row, kind]
  const apart = ([a, b], [c, d]) => Math.abs(a - c) + Math.abs(b - d);
  const set = () => [[...water, 0], [...rock, LAST], ...chosen];
  /** What a cell may still be, from the lowest kind to the highest: only kinds next to each other in the row fit side by side, so a set piece n steps away allows n kinds up and down. */
  const range = (c, r, all = set()) => all.reduce(([low, high], [x, y, k]) => { const n = apart([c, r], [x, y]); return [Math.max(low, k - n), Math.min(high, k + n)]; }, [0, LAST]);
  const cells = Array.from({ length: COLS * ROWS }, (_, i) => [i % COLS, Math.floor(i / COLS)]);
  const open = () => cells.map(([c, r]) => [c, r, ...range(c, r)]).filter(([, , low, high]) => high > low);
  /** One cell is set by chance: one of those with the fewest pieces left. */
  function one() {
    const all = open();
    if (!all.length) return false;
    const fewest = Math.min(...all.map(([, , l, h]) => h - l)), best = all.filter(([, , l, h]) => h - l === fewest), [c, r, l, h] = best[Math.floor(random() * best.length)];
    chosen.push([c, r, l + Math.floor(random() * (h - l + 1))]);
    return true;
  }
  const svg = stage.svg(W, H, 'A map of eight by six cells. Each cell shows the pieces that it may still become');
  const map = svg.group();
  const P = CELL - 3;
  /** A piece with its picture: in full size, or small as one that is still possible. */
  function piece(x, y, size, kind, full) {
    map.add('rect', { x, y, width: size, height: size, rx: full ? 7 : 3, class: 'plain', style: `fill:${FILL[kind]}` });
    if (!full) return;
    const k = size / 40, d = [
      'M8 15q4-4 8 0t8 0t8 0M8 26q4-4 8 0t8 0t8 0', 'M10 12h.1M22 9h.1M31 17h.1M15 23h.1M26 28h.1M9 32h.1', 'M12 28v-7M9 24l3 4l3-4M28 18v-7M25 14l3 4l3-4M26 33v-5',
      'M13 30v-5M6 25L13 9L20 25ZM28 33v-4M22 29L28 14L34 29Z', 'M5 31L16 10L23 22L27 16L36 31Z'][kind];
    map.add('path', { d, transform: `translate(${x} ${y}) scale(${k})`, style: `stroke:var(${kind === 1 ? '--text' : '--card'});stroke-width:${kind === 1 ? 3 : 2};fill:${kind > 2 ? 'var(--card)' : 'none'};fill-opacity:.35` });
  }
  function draw() {
    map.clear();
    for (const [c, r] of cells) {
      const [low, high] = range(c, r), x = LEFT + c * CELL + 1.5, y = TOP + r * CELL + 1.5;
      if (low === high) { piece(x, y, P, low, true); continue; }
      map.add('rect', { x, y, width: P, height: P, rx: 7, class: 'f area plain', style: 'fill-opacity:.1' });
      for (let k = low; k <= high; k++) piece(x + [4, 15, 26, 9.5, 20.5][k], y + (k < 3 ? 8 : 21), 10, k, false);
    }
    [water, rock].forEach(([c, r]) => {
      const [x, y] = [LEFT + (c + 0.5) * CELL, TOP + (r + 0.5) * CELL];
      map.add('circle', { cx: x, cy: y, r: 15, class: 'e', style: 'fill:var(--card);fill-opacity:.35;stroke-width:2' });
      map.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    });
    // The rule: who may stand beside whom.
    KINDS.forEach((name, k) => {
      const x = LEFT + 34 + k * 71;
      if (k) map.add('path', { d: `M${x - 54} 281H${x - 17}`, class: 'f bold' });
      piece(x - 13, 268, 26, k, true);
      map.add('text', { x, y: 308, class: 'middle' }, name);
    });
  }
  const fill = stage.motion(() => { if (!one()) fill.rest(); stage.update(); }, { go: false });
  stage.drawn(draw);
  /** Puts one of the two at the place for a finger: where the other leaves room for the pieces between, the nearest such cell. */
  function put(which, x, y) {
    const other = which ? water : rock, goal = [(x - LEFT) / CELL - 0.5, (y - TOP) / CELL - 0.5];
    const far = ([c, r]) => Math.hypot(c - goal[0], r - goal[1]), best = cells.filter((q) => apart(q, other) >= LAST).sort((p, q) => far(p) - far(q))[0], old = which ? rock : water;
    if (apart(best, old)) { chosen = []; fill.rest(); if (which) rock = [...best]; else water = [...best]; }
  }
  for (const which of [0, 1]) {
    const me = () => (which ? rock : water), name = which ? 'Rock' : 'Water', mid = (i) => (i ? TOP : LEFT) + (me()[i] + 0.5) * CELL;
    stage.handle({ at: () => [mid(0), mid(1)], to: (x, y) => put(which, x, y), axes: [
      { label: `${name}, column`, min: 1, max: COLS, step: 1, get: () => me()[0] + 1, set: (v) => put(which, LEFT + (v - 0.5) * CELL, mid(1)) },
      { label: `${name}, row`, min: 1, max: ROWS, step: 1, get: () => me()[1] + 1, set: (v) => put(which, mid(0), TOP + (v - 0.5) * CELL) }] });
  }
  const sure = () => cells.length - open().length;
  stage.numbers(() => `**${sure()}** of ${cells.length} cells are sure`);
  const all = () => { while (one()); };
  stage.buttons([
    ['Set one by chance', () => { fill.rest(); one(); }],
    ['Set all', () => { if (!open().length) { chosen = []; } if (stage.calm) all(); else fill.go(); }],
  ]);
  const near = () => { rock = [...water]; rock = water[0] < 4 ? [water[0] + 3, water[1] - 1] : [water[0] - 3, water[1] - 1]; if (rock[1] < 0) rock[1] += 2; chosen = []; };
  return {
    checks: { near: () => !stage.held && apart(water, rock) === LAST, some: () => chosen.length >= 3, full: () => !open().length },
    solve: { near: () => { near(); stage.update(); }, some: () => { for (let k = 0; k < 3; k++) one(); stage.update(); }, full: () => { fill.rest(); all(); stage.update(); } },
    test: { range, cells, one, all, open, state: () => ({ water, rock, chosen }), put, clear: () => { chosen = []; } },
  };
});
