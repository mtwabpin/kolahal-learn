// A block that went bad: a tap damages a block, and a reader is pulled along the file. With a checksum in the list above, a wrong block is noticed and mended.
visual('programming-cow-checksum', (stage) => {
  const W = 360, H = 300, LEFT = 12, P = 28, CELL = 56, ONE = 96, TWO = 178, OUT = 256, PARTS = 6, INK = 'stroke:none;fill:var(--text)';
  const LIST = [1, 2, 4, 6, 8, 9], GOOD = [47, 12, 80, 35, 61, 24];
  const sum = (v) => Math.floor(v / 10) + v % 10, spoil = (v) => Math.floor(v / 10) * 10 + (v + 3) % 10; // the check adds the two digits, and damage changes the second
  let mode = 0, disks, read, out; // mode: 1 with checksums and a second disk. read: how many parts were read. out: what came out for each, { v, how }
  const start = () => { [disks, read, out] = [[[...GOOD], [...GOOD]], 0, []]; };
  start();
  const bad = (d, k) => sum(disks[d][k]) !== sum(GOOD[k]);
  /** Reads one part: without a checksum it hands out what is there. */
  function take(k) {
    if (!mode || !bad(0, k)) return { v: disks[0][k], how: bad(0, k) ? 'wrong' : 'good' };
    if (bad(1, k)) return { v: 'error', how: 'error' };
    disks[0][k] = disks[1][k];
    return { v: disks[0][k], how: 'mended' };
  }
  function go(n) {
    n = limit(Math.round(n), 0, PARTS);
    out.length = Math.min(out.length, n);
    for (let k = read; k < n; k++) out[k] = take(k);
    read = n;
  }
  const hurt = (d, k) => { disks[d][k] = bad(d, k) ? GOOD[k] : spoil(disks[d][k]); };
  const X = (i) => LEFT + P * (i + 0.5), C = (k) => LEFT + CELL * (k + 0.5), R = () => LEFT + CELL * read;
  const svg = stage.svg(W, H, 'The list of a file, the disk with its blocks, a second disk with the same, and below what comes out when the file is read');
  const g = svg.group(), arrows = LIST.map(() => svg.arrow('e')), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    g.clear();
    over.clear();
    text(LEFT, 14, mode ? 'The list, with the sum of the digits' : 'The list');
    LIST.forEach((b, k) => {
      g.add('rect', { x: C(k) - 26, y: 22, width: 52, height: 40, rx: 6, class: 'e area' });
      text(C(k), mode ? 39 : 47, `→ ${b}`, 'middle', INK);
      if (mode) text(C(k), 56, `sum ${sum(GOOD[k])}`, 'middle', INK);
      arrows[k].to(C(k), 64, X(b), ONE - 3, 8);
    });
    [ONE, TWO].forEach((y, d) => {
      if (d && !mode) { text(180, TWO + 22, 'No second disk', 'middle'); return; }
      if (d) text(LEFT, TWO - 8, 'Disk 2, written like disk 1');
      for (let i = 0; i < 12; i++) {
        const k = LIST.indexOf(i);
        g.add('rect', { x: X(i) - 12, y, width: 24, height: 34, rx: 4, class: k < 0 ? 'f area plain' : bad(d, k) ? 'c area bold' : 'a area' });
        if (k >= 0) text(X(i), y + 22, disks[d][k], 'middle', INK);
        text(X(i), y + 49, i, 'middle');
      }
    });
    text(LEFT, OUT - 8, 'What the program gets');
    for (let k = 0; k < PARTS; k++) {
      const o = out[k], c = !o ? 'f dashed' : { good: 'a area', wrong: 'c area bold', error: 'c dashed bold', mended: 'd area bold' }[o.how];
      g.add('rect', { x: C(k) - 25, y: OUT, width: 50, height: 32, rx: 6, class: c });
      if (o) text(C(k), OUT + 21, o.v, 'middle', INK);
    }
    over.add('path', { d: `M${R()} ${OUT - 5}V${OUT + 37}`, class: 'e bold' });
    over.add('circle', { cx: R(), cy: OUT + 16, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => [R(), OUT + 16], way: 'sideways', to: (x) => go((x - LEFT) / CELL),
    axes: [{ label: 'Parts of the file that were read', min: 0, max: PARTS, step: 1, get: () => read, set: go }],
  });
  stage.tap((x, y) => {
    const d = y > ONE - 10 && y < ONE + 54 ? 0 : mode && y > TWO - 4 && y < TWO + 54 ? 1 : -1;
    if (d < 0) return;
    const k = LIST.reduce((best, b, n) => (Math.abs(X(b) - x) < Math.abs(X(LIST[best]) - x) ? n : best), 0);
    if (Math.abs(X(LIST[k]) - x) <= P) { hurt(d, k); stage.update(); }
  });
  const count = (how) => out.filter((o) => o.how === how).length;
  stage.numbers(() => {
    if (!read) return 'Pull the reader to the right';
    if (count('error')) return 'Message: **a part can\'t be read**';
    if (count('mended')) return `Noticed and mended: **${count('mended')}**`;
    return `Parts read: **${read}** | messages: **none**`;
  });
  stage.choice({ label: 'Kind of file system', options: ['No checksums', 'With checksums'], get: () => mode, set: (v) => { mode = v; start(); } });
  stage.buttons([['Damage a block', () => { const k = [3, 1, 4, 0, 5, 2].find((i) => !bad(0, i)); if (k !== undefined) hurt(0, k); }], ['Start again', start]]);
  const from = (m, list) => () => { mode = m; start(); for (const [d, k] of list) hurt(d, k); go(PARTS); stage.update(); };
  const tap = (film, d, k) => film.tap(X(LIST[k]), (d ? TWO : ONE) + 17);
  return {
    checks: {
      silent: () => !mode && read === PARTS && count('wrong') > 0,
      mended: () => mode === 1 && read === PARTS && count('mended') > 0 && !count('error'),
      error: () => mode === 1 && read === PARTS && count('error') > 0,
    },
    solve: { silent: from(0, [[0, 3]]), mended: from(1, [[0, 3]]), error: from(1, [[0, 1], [1, 1]]) },
    film: {
      silent: async (film) => { await tap(film, 0, 3); await film.set(0, PARTS); },
      mended: async (film) => { await film.press(mode ? 'Start again' : 'With checksums', 0.3); await tap(film, 0, 3); await film.set(0, PARTS); },
      error: async (film) => { await film.press(mode ? 'Start again' : 'With checksums', 0.3); await tap(film, 0, 1); await tap(film, 1, 1); await film.set(0, PARTS); },
    },
  };
});
