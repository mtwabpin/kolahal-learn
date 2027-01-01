// Words in pieces: a small text as tiles, one for each letter. A tap on a seam glues this pair everywhere in the text, as byte-pair encoding does, and the
// new piece gets a number. The word at the bottom isn't in the text; it is cut with the pieces that there are.
visual('learning-machines-pieces', (stage) => {
  const W = 360, H = 322, ONE = 37, GAP = 11, LEFT = 8, ROW = 33, TOP = 2, TALL = 28, WORD = 222;
  const ROWS = [['low', 'lower'], ['low', 'lowest'], ['newest', 'new'], ['newer', 'wide'], ['wider'], ['widest']], NEW = 'slowest';
  const LETTERS = [...new Set(ROWS.flat().join(''))];
  let glued = []; // the pairs in the order they were glued: [['l', 'o'], …]
  const glue = (word, [a, b]) => { const out = []; for (let i = 0; i < word.length; i++) { if (word[i] === a && word[i + 1] === b) { out.push(a + b); i++; } else out.push(word[i]); } return out; };
  const cut = (word) => glued.reduce(glue, [...word]);
  const number = (piece) => (piece.length === 1 ? LETTERS.indexOf(piece) + 1 : LETTERS.length + 1 + glued.findIndex(([a, b]) => a + b === piece));
  const words = () => ROWS.flat().map(cut), count = () => words().flat().length;
  const often = ([a, b]) => words().reduce((s, w) => s + w.filter((p, i) => p === a && w[i + 1] === b).length, 0);

  const svg = stage.svg(W, H, 'Ten short words as tiles with letters, below them a word that is not among them, and the pieces glued so far with their numbers');
  const shapes = svg.group();
  const text = (x, y, words, more = '', className = 'middle') => shapes.add('text', { x, y, class: className, style: `stroke:none;fill:var(--text);${more}` }, words);
  /** One word as tiles. Gives its seams: [x, the pair]. */
  function tiles(word, x, y, last) {
    const seams = [];
    let at = x;
    word.forEach((p, i) => {
      const wide = p.length * ONE, fresh = last && p === last;
      shapes.add('rect', { x: at + 1.5, y, width: wide - 3, height: TALL, rx: 7, class: p.length > 1 ? `${fresh ? 'b' : 'a'} area` : 'f' });
      [...p].forEach((c, k) => text(at + (k + 0.5) * ONE, y + 20, c, `font-size:17px;${p.length > 1 ? 'font-weight:600' : ''}`));
      at += wide;
      if (i + 1 < word.length) seams.push([at, [p, word[i + 1]]]);
    });
    return seams;
  }
  let seams = [];
  function draw() {
    shapes.clear();
    seams = [];
    const last = glued.length ? glued.at(-1).join('') : null;
    ROWS.forEach((row, r) => {
      let x = LEFT;
      for (const w of row) { for (const [at, pair] of tiles(cut(w), x, TOP + r * ROW, last)) seams.push([at, TOP + r * ROW + TALL / 2, pair]); x += w.length * ONE + GAP; }
    });
    shapes.add('line', { x1: 0, x2: W, y1: TOP + 6 * ROW + 1, y2: TOP + 6 * ROW + 1, class: 'grid' });
    text(LEFT, WORD - 9, 'not in the text:', '', '');
    const own = cut(NEW);
    tiles(own, LEFT, WORD, last);
    let x = LEFT;
    for (const p of own) { text(x + p.length * ONE / 2, WORD + TALL + 16, number(p), 'font-weight:600;fill:var(--c)', 'e middle'); x += p.length * ONE; }
    text(x + 10, WORD + TALL + 16, '= what goes in', '', '');
    text(LEFT, WORD + 72, glued.length ? 'glued:' : 'glued: nothing yet', '', '');
    // The pieces glued, each with its number.
    glued.forEach(([a, b], i) => {
      const px = LEFT + 56 + (i % 4) * 72, py = WORD + 72 + Math.floor(i / 4) * 20;
      const t = text(px, py, '', '', '');
      t.append(shapes.add('tspan', { style: 'font-weight:600' }, a + b), shapes.add('tspan', { class: 'e', style: 'fill:var(--c);font-weight:600' }, ` ${LETTERS.length + 1 + i}`));
    });
  }
  stage.drawn(draw);
  const MOST = 8, take = (pair) => { if (pair && glued.length < MOST) glued.push(pair); };
  stage.tap((x, y) => {
    const near = seams.filter((s) => Math.abs(s[1] - y) < ROW / 2).sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0];
    if (near && Math.abs(near[0] - x) <= 0.8 * ONE) { take(near[2]); stage.update(); }
  });
  // For a keyboard: each seam is a button of its own.
  const zones = Array.from({ length: 36 }, (_, i) => {
    const e = svg.add('rect', { width: 20, height: TALL, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:none;fill:none' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); take(seams[i]?.[2]); stage.update(); } });
    return e;
  });
  const again = () => zones.forEach((e, i) => {
    const s = seams[i];
    svg.show(e, !!s);
    if (s) svg.set(e, { x: s[0] - 10, y: s[1] - TALL / 2, 'aria-label': `Glue ${s[2][0]} and ${s[2][1]}, ${often(s[2])} times in the text` });
  });
  stage.again.push(again);
  again();
  const before = () => { if (!glued.length) return 0; const last = glued.pop(), n = often(last); glued.push(last); return n; };
  stage.numbers(() => `Pieces in the text: **${count()}** | glued: ${glued.length}${glued.length ? ` | last pair: ${before()} ${before() === 1 ? 'time' : 'times'}` : ''}`);
  stage.buttons([['Undo', () => { glued.pop(); }], ['Start over', () => { glued = []; }]]);
  const go = (list) => () => { glued = list.split(' ').map((p) => p.split('+')); stage.update(); };
  const LIST = ['l+o', 'lo+w', 'e+s', 'es+t'];
  const press = async (film, pair) => { const s = seams.find((q) => q[2].join('+') === pair); await film.tap(s[0], s[1]); await film.wait(0.5); };
  const fresh = async (film, list) => { if (glued.length) await film.press('Start over'); for (const p of list) await press(film, p); };
  return {
    checks: { often: () => glued.length > 0 && before() >= 4, few: () => glued.length <= 4 && count() <= 34, unseen: () => cut(NEW).length <= 3 },
    solve: { often: go('l+o'), few: go('l+o lo+w e+r n+e'), unseen: go(LIST.join(' ')) },
    film: { often: (film) => fresh(film, ['l+o']), few: (film) => fresh(film, ['l+o', 'lo+w', 'e+r', 'n+e']), unseen: (film) => fresh(film, LIST) },
  };
});
