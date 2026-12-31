// A message of five letters on wheels, and its fingerprint: the sum of its letters, or 64 cells from a function that mixes well.
visual('programming-finger-print', (stage) => {
  const W = 360, H = 316, MID = 58, GAP = 66, ROW = 24, ORIGINAL = [11, 4, 12, 14, 13]; // LEMON
  const letter = (n) => String.fromCharCode(65 + ((n % 26) + 26) % 26), X = (i) => 48 + i * GAP, word = (l) => l.map(letter).join('');
  let now = [...ORIGINAL], start = [...ORIGINAL], hash = 0;
  const sum = (l) => l.reduce((s, n) => s + n + 1, 0);
  /** 64 bits that depend on every letter: multiplied and mixed again and again. A toy for this drawing, not a safe hash. */
  function cells(l) {
    let [h, g] = [0x9e3779b9, 0x7f4a7c15];
    const stir = (v) => { v = Math.imul(v ^ (v >>> 16), 0x85ebca6b); v = Math.imul(v ^ (v >>> 13), 0xc2b2ae35); return v ^ (v >>> 16); };
    for (const n of l) { h = stir(h ^ (n + 1)); g = stir((g + h) | 0); }
    h = stir(h ^ g);
    g = stir((g + h) | 0);
    return [h, g].flatMap((v) => Array.from({ length: 32 }, (_, k) => (v >>> k) & 1));
  }
  const FIRST = cells(ORIGINAL), changed = () => cells(now).filter((v, i) => v !== FIRST[i]).length;
  const other = () => word(now) !== word(ORIGINAL);
  /** Whether only one letter is another one, and that is its neighbor in the alphabet. */
  const small = () => { const d = now.map((n, i) => Math.abs(n - ORIGINAL[i])).filter(Boolean); return d.length === 1 && (d[0] === 1 || d[0] === 25); };
  const svg = stage.svg(W, H, 'Five wheels with letters, and below them the fingerprint of the word');
  const shapes = svg.group();
  function draw() {
    if (!stage.held) start = [...now];
    shapes.clear();
    now.forEach((n, i) => {
      const same = n === ORIGINAL[i];
      shapes.add('rect', { x: X(i) - 24, y: 4, width: 48, height: 108, rx: 14, class: 'f', style: 'fill:var(--card)' });
      shapes.add('rect', { x: X(i) - 24, y: MID - 17, width: 48, height: 34, rx: 6, class: same ? 'a area' : 'c area' });
      shapes.add('text', { x: X(i), y: MID - 28, class: 'middle', style: 'stroke:none' }, letter(n - 1));
      shapes.add('text', { x: X(i), y: MID + 8, class: 'middle strong', style: 'font-size:22px;stroke:none' }, letter(n));
      shapes.add('text', { x: X(i), y: MID + 40, class: 'middle', style: 'stroke:none' }, letter(n + 1));
    });
    if (hash) {
      const all = cells(now), C = 22, x0 = 24, y0 = 132;
      all.forEach((v, i) => {
        const x = x0 + i % 8 * C, y = y0 + Math.floor(i / 8) * C;
        shapes.add('rect', { x: x + 1.5, y: y + 1.5, width: C - 3, height: C - 3, rx: 4, class: v ? 'e solid plain' : 'grid' });
        if (v !== FIRST[i]) shapes.add('circle', { cx: x + C / 2, cy: y + C / 2, r: 3.5, class: 'plain', style: `fill:var(--${v ? 'card' : 'bad'})` });
      });
      shapes.add('rect', { x: x0 - 2, y: y0 - 2, width: 3 * C + 4, height: C + 4, rx: 6, class: 'd bold' });
      shapes.add('text', { x: 224, y: 160 }, 'changed cells');
      shapes.add('text', { x: 224, y: 186, class: 'strong', style: 'font-size:22px' }, changed());
      shapes.add('text', { x: 224, y: 206 }, 'of 64');
      shapes.add('circle', { cx: 230, cy: 239, r: 4, class: 'plain', style: 'fill:var(--bad)' });
      shapes.add('text', { x: 242, y: 244 }, 'other than');
      shapes.add('text', { x: 242, y: 262 }, `for ${word(ORIGINAL)}`);
      return;
    }
    // The sum: the letters' numbers end to end, once for the original and once for this word.
    const UNIT = Math.min(5, 332 / Math.max(sum(now), sum(ORIGINAL))), x0 = 14;
    [[ORIGINAL, 168, 'a', 'original'], [now, 246, sum(now) === sum(ORIGINAL) ? 'd' : 'c', 'yours']].forEach(([l, y, c, name]) => {
      let x = x0;
      shapes.add('text', { x: x0, y: y - 10, class: `strong ${c}` }, `${name}: ${word(l)}, sum ${sum(l)}`);
      l.forEach((n) => {
        const wide = (n + 1) * UNIT;
        shapes.add('rect', { x, y, width: wide, height: 30, rx: Math.min(4, wide / 2), class: `${c} area` });
        if (wide > 20) shapes.add('text', { x: x + wide / 2, y: y + 20, class: 'middle', style: 'stroke:none;fill:var(--text)' }, n + 1);
        x += wide;
      });
    });
    const end = x0 + sum(ORIGINAL) * UNIT;
    shapes.add('line', { x1: end, x2: end, y1: 162, y2: 284, class: 'f dashed bold' });
  }
  stage.drawn(draw);
  stage.numbers(() => (hash ? `**${word(now)}**${other() ? '' : ', the original'} | first three cells: ${cells(now).slice(0, 3).filter(Boolean).length ? 'not empty' : '[d:empty]'}` : `**${word(now)}** | ${other() ? sum(now) === sum(ORIGINAL) ? '[d:the same sum]' : '[c:another sum]' : 'the original'}`));
  now.forEach((_, i) => stage.handle({ at: () => [X(i), MID], way: 'upright', to: (x, y) => { now[i] = (((start[i] - Math.round((y - MID) / ROW)) % 26) + 26) % 26; },
    axes: [{ label: `Letter ${i + 1}`, min: 0, max: 25, step: 1, get: () => now[i], set: (v) => { now[i] = Math.round(v); }, say: letter }] }));
  stage.choice({ label: 'Kind of fingerprint', options: ['Sum of the letters', 'Hash'], get: () => hash, set: (i) => { hash = i; } });
  stage.buttons([['Back to the original', () => { now = [...ORIGINAL]; }]]);
  const set = (h, l) => () => { [hash, now] = [h, [...l]]; stage.update(); }, empty = (l) => cells(l).slice(0, 3).every((v) => !v);
  // For the third task: the nearest letter of the last wheel that does it.
  const last = [...Array(26).keys()].map((k) => (ORIGINAL[4] + k + 1) % 26).find((n) => empty([...ORIGINAL.slice(0, 4), n])) ?? 0;
  const pull = (film, i, by, s) => film.move([X(i), MID], [X(i), MID - by * ROW], s);
  return {
    checks: { forge: () => !hash && other() && sum(now) === sum(ORIGINAL) && !stage.held, one: () => hash === 1 && small() && !stage.held, empty: () => hash === 1 && other() && empty(now) && !stage.held },
    solve: { forge: set(0, [12, 4, 12, 14, 12]), one: set(1, [12, 4, 12, 14, 13]), empty: set(1, [...ORIGINAL.slice(0, 4), last]) },
    film: {
      forge: async (film) => { await pull(film, 0, 1, 0.7); await pull(film, 4, -1, 0.7); },
      one: async (film) => { await film.press('Back to the original'); await film.press('Hash', 0.5); await pull(film, 0, 1, 0.8); await film.wait(0.5); },
    },
  };
});
