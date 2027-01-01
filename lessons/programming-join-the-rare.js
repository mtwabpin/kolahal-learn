// Huffman's tree: each letter of a word is a ball with its count. A finger pulls one onto another, which joins them, until all hang on one tree.
visual('programming-join-the-rare', (stage) => {
  const W = 360, H = 318, SLOT = 70, LEAF = 218, STEP = 46, WORD = 'ABRACADABRA', COUNTS = { A: 5, B: 2, R: 2, C: 1, D: 1 }, LETTERS = Object.keys(COUNTS);
  // A tree is { letter, n, tall: 0 } or { n, tall, a, b } with a on the left, for 0, and b on the right, for 1.
  const leaf = (letter) => ({ letter, n: COUNTS[letter], tall: 0 });
  const join = (a, b) => ({ a, b, n: a.n + b.n, tall: 1 + Math.max(a.tall, b.tall) });
  const leaves = (t) => (t.letter ? [t.letter] : [...leaves(t.a), ...leaves(t.b)]);
  const codes = (t, sofar = '') => (t.letter ? { [t.letter]: sofar } : { ...codes(t.a, `${sofar}0`), ...codes(t.b, `${sofar}1`) });
  let forest = LETTERS.map(leaf), before = [], pull = null, aim = null; // pull: { k, x, y } while a finger holds tree k. aim: { k, to } chosen with a keyboard
  const whole = () => forest.length === 1;
  const code = () => (whole() ? codes(forest[0]) : Object.fromEntries(LETTERS.map((l, i) => [l, i.toString(2).padStart(3, '0')])));
  const bits = () => { const c = code(); return [...WORD].reduce((sum, l) => sum + c[l].length, 0); };
  function unite(i, k) {
    if (i === k || !forest[i] || !forest[k]) return;
    const [l, r] = [Math.min(i, k), Math.max(i, k)];
    before.push(forest);
    forest = forest.flatMap((t, n) => (n === l ? [join(forest[l], forest[r])] : n === r ? [] : [t]));
    aim = null;
  }
  /** Where everything of a tree is, if its leaves begin at place [from]: { x, y, a, b }. */
  function place(t, from) {
    if (t.letter) return { t, x: 40 + from * SLOT, y: LEAF };
    const a = place(t.a, from), b = place(t.b, from + leaves(t.a).length);
    return { t, x: (a.x + b.x) / 2, y: LEAF - STEP * t.tall, a, b };
  }
  function places() { let from = 0; return forest.map((t) => { const p = place(t, from); from += leaves(t).length; return p; }); }
  const near = () => {
    const all = places(), d = (p) => Math.hypot(p.x - pull.x, p.y - pull.y);
    const k = all.map((_, i) => i).filter((i) => i !== pull.k).sort((i, j) => d(all[i]) - d(all[j]))[0];
    return k !== undefined && d(all[k]) < 46 ? k : -1;
  };
  const svg = stage.svg(W, H, 'Five letters with their counts, which are joined to a tree, and the word as zeros and ones');
  const shapes = svg.group(), MONO = 'font-family:var(--mono);stroke:none';
  function show(p, dx, dy, color, root) {
    const x = p.x + dx, y = p.y + dy;
    for (const [child, bit] of [[p.a, '0'], [p.b, '1']]) {
      if (!child) continue;
      shapes.add('line', { x1: x, y1: y, x2: child.x + dx, y2: child.y + dy, class: 'f bold' });
      show(child, dx, dy, color, false);
      // Nearer to the node above, where the two lines are still apart from others.
      shapes.add('text', { x: x + (child.x + dx - x) * 0.5 + (bit === '0' ? -9 : 9), y: y + (child.y + dy - y) * 0.5 + 1, class: 'middle', style: 'fill:var(--text);font-weight:600' }, bit);
    }
    if (root && !whole()) shapes.add('circle', { cx: x, cy: y, r: 22, class: `${color} halo` });
    shapes.add('circle', { cx: x, cy: y, r: 16, class: 'plain', style: 'fill:var(--card)' });
    shapes.add('circle', { cx: x, cy: y, r: 16, class: `${p.t.letter ? 'a' : 'e'} area bold` });
    shapes.add('text', { x, y: y + 5, class: 'middle', style: `stroke:none;fill:var(--text);font-weight:600;font-size:${p.t.letter ? 16 : 14}px` }, p.t.letter ?? p.t.n);
    if (p.t.letter) shapes.add('text', { x, y: y + 38, class: 'middle' }, `${p.t.n}×`);
  }
  function draw() {
    if (pull && !stage.held) { const to = near(); if (to >= 0) unite(pull.k, to); pull = null; }
    shapes.clear();
    const all = places(), target = pull ? near() : -1;
    if (aim && all[aim.to]) shapes.add('line', { x1: all[aim.k].x, y1: all[aim.k].y, x2: all[aim.to].x, y2: all[aim.to].y, class: 'd bold dashed' });
    all.forEach((p, k) => { if (k !== pull?.k) show(p, 0, 0, k === target || (aim && aim.to === k) ? 'd heavy' : 'e', true); });
    if (pull) show(all[pull.k], pull.x - all[pull.k].x, pull.y - all[pull.k].y, 'e', true);
    // The word with the code of each letter under it. Two shades tell the letters apart.
    const c = code(), CHAR = 7.9, GAP = 3.6;
    let x = (W - bits() * CHAR - (WORD.length - 1) * GAP) / 2;
    for (const [i, l] of [...WORD].entries()) {
      const wide = c[l].length * CHAR;
      shapes.add('rect', { x: x - 1, y: 276, width: wide + 2, height: 36, rx: 4, class: `${whole() ? 'a' : 'f'} area plain`, style: `fill-opacity:${i % 2 ? 0.12 : 0.26}` });
      shapes.add('text', { x: x + wide / 2, y: 290, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, l);
      shapes.add('text', { x: x + wide / 2, y: 307, class: 'middle', style: `${MONO};fill:var(--text)` }, c[l]);
      x += wide + GAP;
    }
  }
  stage.drawn(draw);
  const grips = LETTERS.map((_, k) => stage.handle({
    at: () => { if (pull?.k === k) return [pull.x, pull.y]; const p = places()[k]; return p ? [p.x, p.y] : [0, 0]; },
    to: (x, y) => { if (forest[k] && !whole()) { pull = { k, x: limit(x, 18, W - 18), y: limit(y, 18, LEAF + 20) }; aim = null; } },
    axes: [{ label: `Piece ${k + 1}: the piece to join it with`, min: 0, max: 4, step: 1, get: () => (aim?.k === k ? aim.to : k), set: (v) => { const to = limit(v, 0, forest.length - 1); aim = to === k ? null : { k, to }; }, say: (v) => (forest[v] ? leaves(forest[v]).join(' ') : '') }],
  }));
  stage.again.push(() => grips.forEach((g, k) => g.show(k < forest.length && !whole())));
  stage.numbers(() => (whole() ? `Your tree: **${bits()} bits** | 3 bits each: 33` : `3 bits for each letter: **33 bits** | ${forest.length} pieces to join`));
  const chosen = stage.buttons([['Join the two', () => { if (aim) unite(aim.k, aim.to); }]]);
  stage.again.push(() => chosen.show(aim !== null));
  chosen.show(false);
  const again = () => { [forest, before, pull, aim] = [LETTERS.map(leaf), [], null, null]; };
  stage.buttons([['One step back', () => { if (before.length) forest = before.pop(); aim = null; }], ['Start again', again]]);
  const of = (letter) => forest.findIndex((t) => leaves(t).includes(letter));
  const solve = (...pairs) => () => { again(); for (const [a, b] of pairs) unite(of(a), of(b)); stage.update(); };
  const filmed = (...pairs) => async (film) => {
    if (before.length) await film.press('Start again', 0);
    for (const [a, b] of pairs) {
      const all = places(), [p, q] = [all[of(a)], all[of(b)]];
      await film.move([p.x, p.y], [q.x, q.y], 0.55);
    }
  };
  const ANY = ['AB', 'RC', 'CD', 'AD'], BEST = ['DC', 'RB', 'CB', 'BA'], WORST = ['AB', 'RA', 'CA', 'DA'];
  return {
    checks: { any: whole, best: () => whole() && bits() === 23, worst: () => whole() && bits() > 33 },
    solve: { any: solve(...ANY), best: solve(...BEST), worst: solve(...WORST) },
    film: { any: filmed(...ANY), best: filmed(...BEST), worst: filmed(...WORST) },
  };
});
