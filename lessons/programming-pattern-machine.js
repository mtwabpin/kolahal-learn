// A small regular expression as a machine: each letter that is typed moves a point along an arrow. A word fits if the point ends in the last circle.
visual('programming-pattern-machine', (stage) => {
  const W = 360, H = 262, Y = 112, R = 20, MOST = 9, TYPED = 196;
  // at: how far to the right each circle is. ways: [from, letter, to, how the arrow goes]. The last circle is the end. '*' stands for every letter.
  const MACHINES = [
    { pattern: 'ho*t', at: [70, 180, 290], ways: [[0, 'h', 1], [1, 'o', 1, 'loop'], [1, 't', 2]] },
    { pattern: 'ho?t', at: [50, 137, 223, 310], ways: [[0, 'h', 1], [1, 'o', 2], [2, 't', 3], [1, 't', 3, 'over']] },
    { pattern: 'h.t', at: [50, 137, 223, 310], ways: [[0, 'h', 1], [1, '*', 2], [2, 't', 3]] },
    { pattern: '(ho)+', at: [70, 180, 290], ways: [[0, 'h', 1], [1, 'o', 2], [2, 'h', 1, 'back']] },
  ];
  let which = 0, typed = '', fits = MACHINES.map(() => []); // fits: the words that were found, for each pattern
  const machine = () => MACHINES[which];
  /** Goes through a word: the circle the point is in after it, or -1 when a letter had no arrow, and the last arrow it took. */
  function run(word, { ways } = machine()) {
    let state = 0, last = -1;
    for (const c of word) {
      last = ways.findIndex(([from, letter]) => from === state && (letter === '*' || letter === c));
      if (last < 0) return { state: -1, last };
      state = ways[last][2];
    }
    return { state, last };
  }
  const ends = (word, m = machine()) => run(word, m).state === m.at.length - 1;
  function type(c) {
    if (typed.length >= MOST || run(typed).state < 0) return;
    typed += c;
    if (ends(typed) && !fits[which].includes(typed)) fits[which] = [...fits[which], typed];
  }
  const svg = stage.svg(W, H, 'Circles joined by arrows with letters, a point in one of them, and the word typed so far');
  const shapes = svg.group(), MONO = 'font-family:var(--mono);font-variant-ligatures:none;font-weight:600';
  /** An arrow as a curved line: from, two points that bend it, to. Its head follows the last bend. */
  function curve([x1, y1], [x2, y2], [x3, y3], [x4, y4], c) {
    const l = Math.hypot(x4 - x3, y4 - y3), ux = (x4 - x3) / l, uy = (y4 - y3) / l, p = (along, side) => `${round(x4 - ux * along - uy * side, 1)} ${round(y4 - uy * along + ux * side, 1)}`;
    shapes.add('path', { d: `M${x1} ${y1}C${x2} ${y2} ${x3} ${y3} ${p(8, 0)}`, class: c });
    shapes.add('path', { d: `M${p(0, 0)}L${p(11, 5)}L${p(11, -5)}Z`, class: `${c} solid` });
  }
  function draw() {
    shapes.clear();
    const { at, ways, pattern } = machine(), { state, last } = run(typed), end = at.length - 1, gap = R + 3;
    shapes.add('text', { x: 4, y: 22 }, 'Pattern');
    shapes.add('text', { x: W / 2, y: 24, class: 'middle', style: `${MONO};font-size:24px;stroke:none;fill:var(--text)` }, pattern);
    shapes.add('path', { d: `M${at[0] - R - 22} ${Y}h14m-6 -5l6 5l-6 5`, class: 'f bold' });
    ways.forEach(([from, letter, to, how], i) => {
      const a = at[from], b = at[to], c = i === last ? 'e bold' : 'f', half = (a + b) / 2;
      let mid = [half, Y - 10];
      if (how === 'loop') { curve([a - 10, Y - gap + 3], [a - 34, Y - 68], [a + 34, Y - 68], [a + 10, Y - gap + 3], c); mid = [a + 34, Y - 42]; }
      else if (how === 'over') { curve([a + 10, Y - gap + 3], [a + 40, Y - 64], [b - 40, Y - 64], [b - 10, Y - gap + 3], c); mid = [half, Y - 60]; }
      else if (how === 'back') { curve([a - 10, Y + gap - 3], [a - 32, Y + 56], [b + 32, Y + 56], [b + 10, Y + gap - 3], c); mid = [half, Y + 66]; }
      else curve([a + gap, Y], [a + gap + 8, Y], [b - gap - 12, Y], [b - gap, Y], c);
      shapes.add('text', { x: mid[0], y: mid[1], class: 'middle', style: `fill:var(${i === last ? '--accent' : '--text'});${letter === '*' ? '' : `${MONO};font-size:17px`}` }, letter === '*' ? 'any' : letter);
    });
    at.forEach((x, i) => {
      shapes.add('circle', { cx: x, cy: Y, r: R, class: i === end ? 'd bold' : 'f bold', style: 'fill:var(--card)' });
      if (i === end) shapes.add('circle', { cx: x, cy: Y, r: R - 5, class: 'd' });
      if (i === state) shapes.add('circle', { cx: x, cy: Y, r: 9, class: `${i === end ? 'd' : 'e'} solid` });
    });
    shapes.add('text', { x: at[0], y: Y + 38, class: 'middle' }, 'start');
    shapes.add('text', { x: at[end], y: Y + 38, class: 'd middle' }, 'end');
    // The word, a tile for each letter.
    for (let i = 0; i < MOST; i++) {
      const c = typed[i], x = 22 + i * 39.5, bad = state < 0 && i === typed.length - 1;
      shapes.add('rect', { x: x - 16, y: TYPED, width: 32, height: 34, rx: 7, class: !c ? 'grid' : bad ? 'c area bold' : state === end ? 'd area' : 'e area' });
      if (c) shapes.add('text', { x, y: TYPED + 23, class: 'middle', style: `${MONO};font-size:18px;stroke:none;fill:var(--text)` }, c);
    }
    const list = fits[which].slice(-4);
    shapes.add('text', { x: 6, y: 254, class: list.length ? 'd' : '' }, list.length ? `Found so far: ${list.join(', ')}` : 'Words that fit will be listed here');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (!typed) return 'Type a word with the letters below';
    if (run(typed).state < 0) return `[c:No arrow] with ${typed.at(-1)} goes on from there`;
    return ends(typed) ? `**${typed}** [d:fits]` : `**${typed}** doesn't fit, or not yet`;
  });
  stage.buttons(['h', 'o', 't', 'a'].map((c) => [c, () => type(c)]));
  stage.buttons([['Delete', () => { typed = typed.slice(0, -1); }], ['Clear', () => { typed = ''; }]]);
  stage.choice({ label: 'Pattern', options: MACHINES.map((m) => m.pattern), get: () => which, set: (i) => { if (i !== which) typed = ''; which = i; } });
  const solve = (w, word) => () => { which = w; typed = ''; for (const c of word) type(c); stage.update(); };
  const filmed = (w, word) => async (film) => {
    if (which !== w) await film.press(MACHINES[w].pattern, 0.5); else if (typed) await film.press('Clear', 0);
    for (const c of word) await film.press(c, 0);
    await film.wait(0.4);
  };
  return {
    checks: {
      long: () => which === 0 && typed.length === 6 && ends(typed),
      short: () => which === 0 && typed === 'ht',
      point: () => which === 2 && ends(typed) && !ends(typed, MACHINES[0]),
      again: () => which === 3 && typed.length === 6 && ends(typed),
    },
    solve: { long: solve(0, 'hoooot'), short: solve(0, 'ht'), point: solve(2, 'hat'), again: solve(3, 'hohoho') },
    film: { long: filmed(0, 'hoooot'), short: filmed(0, 'ht'), point: filmed(2, 'hat'), again: filmed(3, 'hohoho') },
  };
});
