// The word CAT on two phones. Each types one letter where a finger puts it, and then both get the other's. What is sent is a place counted in letters, or the letter that it comes after.
visual('computers-sync-text', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', WORD = ['C', 'A', 'T'], NEW = ['H', 'S'], NAMES = ['Ana', 'Ben'], C = ['a', 'b'], W = 36, LEFT = 62, Y = [34, 128], DOWN = [226, 274];
  let rule = 0;
  const gap = [3, 0]; // after how many letters each types
  /** A letter with a number that no other has: how many were known, plus one, and who typed it. */
  const base = () => WORD.map((l, i) => ({ l, n: i + 1, by: -1 })), typed = (p) => ({ l: NEW[p], n: 4, by: p, after: gap[p] });
  const over = (a, b) => a.n - b.n || a.by - b.by;
  /** Puts a letter in behind the one it was typed after. If others were typed at the same place, those with a greater number stay before it. */
  const behind = (list, t) => {
    let i = t.after ? list.findIndex((x) => x.by === -1 && x.n === t.after) + 1 : 0;
    while (i < list.length && over(list[i], t) > 0) i++;
    return [...list.slice(0, i), t, ...list.slice(i)];
  };
  const counted = (list, t, place) => [...list.slice(0, place), t, ...list.slice(place)];
  const own = (p) => counted(base(), typed(p), gap[p]);
  const end = (p) => (rule ? behind(own(p), typed(1 - p)) : counted(own(p), typed(1 - p), gap[1 - p]));
  const word = (list) => list.map((x) => x.l).join(''), same = () => word(end(0)) === word(end(1));
  const svg = stage.svg(360, 306, 'A word on two phones, each with one letter more, and below what both read after the letters were sent'), g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const X = (i) => LEFT + i * (W + 4) + W / 2;
  const row = (list, y, frame) => list.forEach((x, i) => {
    g.add('rect', { x: X(i) - W / 2, y: y - 17, width: W, height: 34, rx: 8, class: x.by < 0 ? frame : `${C[x.by]} area bold` });
    text(X(i), y + 6, x.l, 'middle strong', `${INK};font-size:17px`);
  });
  const sends = (p) => (rule ? (gap[p] ? `after ${WORD[gap[p] - 1]}` : 'at the start') : `place ${gap[p] + 1}`);
  stage.drawn(() => {
    g.clear();
    for (const p of [0, 1]) {
      const x = X(gap[p]), y = Y[p] + 41;
      text(6, Y[p] + 5, NAMES[p], `${C[p]} strong`);
      row(own(p), Y[p], 'f');
      g.add('line', { x1: x, x2: x, y1: Y[p] + 17, y2: y - 8, class: `${C[p]} bold` });
      g.add('circle', { cx: x, cy: y, r: 14, class: `${C[p]} halo`, style: 'fill:var(--card)' });
      g.add('circle', { cx: x, cy: y, r: 8, class: `${C[p]} grip` });
      text(354, Y[p] - 4, 'sends', 'end');
      text(354, Y[p] + 14, `${NEW[p]} ${sends(p)}`, `${C[p]} end strong`);
    }
    text(6, 199, 'After both letters were sent:', '', INK);
    const ok = same();
    for (const p of [0, 1]) {
      text(6, DOWN[p] + 5, NAMES[p], `${C[p]} strong`);
      row(end(p), DOWN[p], ok ? 'd bold' : 'c bold');
    }
    text(354, 255, ok ? 'the same' : 'different', `${ok ? 'd' : 'c'} end strong`);
  });
  [0, 1].forEach((p) => stage.handle({
    at: () => [X(gap[p]), Y[p] + 41], way: 'sideways', to: (x) => { gap[p] = limit(Math.round((x - LEFT - W / 2) / (W + 4)), 0, 3); },
    axes: [{ label: `Where ${NAMES[p]} types ${NEW[p]}`, min: 0, max: 3, step: 1, get: () => gap[p], set: (v) => { gap[p] = v; }, say: (v) => (v ? `after ${WORD[v - 1]}` : 'at the start') }],
  }));
  stage.choice({ label: 'What is sent', options: ['The place', 'The letter before'], get: () => rule, set: (v) => { rule = v; } });
  const go = (...v) => () => { [rule, gap[0], gap[1]] = v; stage.update(); };
  return {
    checks: { chats: () => !stage.held && !rule && gap[0] === 1 && gap[1] === 3, letter: () => !stage.held && rule === 1, gap: () => !stage.held && rule === 1 && gap[0] === gap[1] },
    solve: { chats: go(0, 1, 3), letter: go(1, 1, 3), gap: go(1, 1, 1) },
  };
});
