// Never write over what is there: two new digits are dropped on free blocks, a second list is made, and then one arrow is pulled over to it.
visual('programming-cow-switch', (stage) => {
  const W = 360, H = 282, LEFT = 12, P = 28, DISK = 208, INK = 'stroke:none;fill:var(--text)';
  const OLD = ['1', '9'], NEW = ['2', '0'], HOLD = [3, 4], LISTS = [1, 11], TAKEN = [0, 1, 3, 4, 6, 9, 11]; // block 11 is kept for the second list
  const HOME = [[262, 40], [322, 40]], CARD = [14, 206];
  let put, at, said, pull = null; // put: the block of each new digit. at: the list that the name points to. pull: { n, x, y }, n 2 is the arrow
  const start = () => { [put, at, said] = [[null, null], 0, '']; };
  start();
  const ready = () => put.every((b) => b !== null);
  function drop(n, b) {
    if (TAKEN.includes(b) || put.includes(b)) { said = b === LISTS[1] ? 'Block 11 is for the second list' : `Block ${b} is taken`; return; }
    [put[n], said] = [b, ''];
  }
  const point = (to) => { if (ready()) at = to; };
  const X = (i) => LEFT + P * (i + 0.5), end = () => [CARD[at] + 70, 88];
  const near = (x) => limit(Math.floor((x - LEFT) / P), 0, 11);
  const svg = stage.svg(W, H, 'A name with an arrow to a list, the list with arrows to the blocks of the file, and two new digits that wait');
  const g = svg.group(), name = svg.arrow('e bold'), olds = OLD.map(() => svg.arrow('e')), news = NEW.map(() => svg.arrow('e')), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const digit = ([x, y], d) => {
    over.add('rect', { x: x - 12, y: y - 17, width: 24, height: 34, rx: 4, style: 'fill:var(--card)' });
    over.add('rect', { x: x - 12, y: y - 17, width: 24, height: 34, rx: 4, class: 'd area bold' });
    over.add('text', { x, y: y + 5, class: 'middle', style: INK }, d);
  };
  function draw() {
    if (pull && !stage.held) {
      const { n, x, y } = pull;
      pull = null;
      if (n === 2) point(x < 180 ? 0 : 1); else if (y > 170) drop(n, near(x));
    }
    g.clear();
    over.clear();
    g.add('rect', { x: 50, y: 20, width: 104, height: 32, rx: 8, class: 'e area' });
    text(102, 41, 'price.txt', 'middle', INK);
    if (!ready()) text(292, 16, 'New digits', 'middle');
    [HOLD, put].forEach((list, l) => {
      const x = CARD[l], there = !l || ready(), live = at === l;
      g.add('rect', { x, y: 110, width: 140, height: 40, rx: 10, class: !there ? 'f dashed' : live ? 'e bold' : 'f' });
      if (!there) { text(x + 70, 135, 'no second list', 'middle'); return; }
      text(x + 10, 135, 'List', live ? 'e' : '', live ? INK : null);
      list.forEach((b, k) => {
        g.add('rect', { x: x + 56 + k * 38, y: 117, width: 32, height: 26, rx: 4, class: live ? 'e area' : 'f' });
        text(x + 72 + k * 38, 135, b, 'middle', live ? INK : null);
        (l ? news : olds)[k].to(x + 72 + k * 38, 151, X(b), DISK - 4, 9);
      });
      for (const a of l ? news : olds) for (const e of [a.line, a.head]) e.style.opacity = live ? 1 : 0.35;
    });
    if (!ready()) for (const a of news) a.show(false);
    const over_ = pull && pull.n < 2 && pull.y > 170 ? near(pull.x) : -1;
    for (let i = 0; i < 12; i++) {
      const o = HOLD.indexOf(i), n = put.indexOf(i), l = LISTS.indexOf(i), there = l === 0 || l === 1 && ready(), live = l >= 0 ? there && at === l : o >= 0 && !at || n >= 0 && at;
      const kind = l >= 0 ? (there ? 'e' : '') : o >= 0 ? 'a' : n >= 0 ? 'd' : TAKEN.includes(i) ? 'f' : '';
      g.add('rect', { x: X(i) - 12, y: DISK, width: 24, height: 34, rx: 4, class: kind === 'f' ? 'f area plain' : kind ? `${kind} ${live || n >= 0 || l === 1 ? 'area' : 'dashed'}` : 'f dashed' });
      if (i === over_) g.add('rect', { x: X(i) - 14, y: DISK - 2, width: 28, height: 38, rx: 5, class: TAKEN.includes(i) || put.includes(i) ? 'c bold' : 'd bold' });
      const words = there ? 'list' : o >= 0 ? OLD[o] : n >= 0 ? NEW[n] : '';
      if (words) text(X(i), DISK + 22, words, 'middle', live || n >= 0 || l === 1 ? INK : 'stroke:none;opacity:.8');
      text(X(i), DISK + 49, i, 'middle');
    }
    const e = pull?.n === 2 ? [pull.x, pull.y] : end();
    name.to(102, 53, e[0], e[1] + 20);
    over.add('circle', { cx: e[0], cy: e[1], r: 13, class: 'e halo' });
    over.add('circle', { cx: e[0], cy: e[1], r: 7, class: 'e grip' });
    put.forEach((b, n) => { if (b === null) digit(pull?.n === n ? [pull.x, pull.y] : HOME[n], NEW[n]); });
    text(LEFT, DISK + 70, 'A number names a block. Dashed: free', '');
  }
  stage.drawn(draw);
  const grips = NEW.map((d, n) => stage.handle({
    at: () => (pull?.n === n ? [pull.x, pull.y] : put[n] === null ? HOME[n] : [X(put[n]), DISK + 17]), to: (x, y) => { if (put[n] === null) pull = { n, x: limit(x, 16, 344), y: limit(y, 20, DISK + 20) }; },
    axes: [{ label: `Block for the new digit ${d}`, min: -1, max: 11, step: 1, get: () => put[n] ?? -1, set: (v) => { if (v >= 0) drop(n, v); }, say: (v) => (v < 0 ? 'none yet' : `block ${v}`) }],
  }));
  stage.handle({
    at: () => (pull?.n === 2 ? [pull.x, pull.y] : end()), to: (x, y) => { pull = { n: 2, x: limit(x, 30, 330), y: limit(y, 66, 110) }; },
    axes: [{ label: 'The list that the name points to', min: 0, max: 1, step: 1, get: () => at, set: point, say: (v) => (v ? 'the second list' : 'the first list') }],
  });
  const show = () => grips.forEach((h, n) => h.show(put[n] === null));
  stage.again.push(show);
  show();
  stage.numbers(() => `After a power cut now, the file says **${at ? NEW.join('') : OLD.join('')}**${said ? ` | ${said}` : ''}`);
  stage.buttons([['Start again', start]]);
  const go = (to) => () => { start(); pull = null; [put, at] = [[7, 8], to]; stage.update(); };
  return {
    checks: { placed: () => ready() && !at, over: () => at === 1 && !pull },
    solve: { placed: go(0), over: go(1) },
    film: {
      placed: async (film) => { for (const n of [0, 1]) await film.move(HOME[n], [X(7 + n), DISK + 17], 1); },
      over: async (film) => { await film.move([CARD[0] + 70, 88], [CARD[1] + 70, 88], 1.4); await film.wait(0.4); },
    },
  };
});
