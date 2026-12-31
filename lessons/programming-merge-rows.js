// Merge sort: two rows in order are joined by taking the smaller of the two front cards. A second view counts the comparisons in the worst case.
visual('programming-merge-rows', (stage) => {
  const W = 360, H = 262, CARDS = [6, 3, 8, 1, 7, 2, 5, 4], SIZES = [8, 16, 32, 64], N = CARDS.length;
  let view = 0, rows, level, pair, left, right, count, wrong;
  function start() {
    rows = [CARDS.map((c) => [c]), [], [], []]; // rows[level][group]: cards from left to right
    [level, pair, left, right, count, wrong] = [0, 0, 0, 0, 0, false];
  }
  start();
  const done = () => level === 3;
  const groups = () => [rows[level][pair * 2], rows[level][pair * 2 + 1]];
  /** Takes the front card of the left or the right row, if it is the smaller one. */
  function take(side) {
    if (done()) return;
    const [a, b] = groups();
    wrong = side !== (a[left] < b[right] ? 0 : 1);
    if (wrong) return;
    const into = rows[level + 1][pair] ??= [];
    count++;
    into.push(side ? b[right++] : a[left++]);
    if (left < a.length && right < b.length) return;
    // One row is empty, so the rest of the other follows without a comparison.
    into.push(...a.slice(left), ...b.slice(right));
    [left, right] = [0, 0];
    pair++;
    if (pair * 2 === rows[level].length) { level++; pair = 0; }
  }
  /** Comparisons at most: one by one, and by joining. */
  const single = (n) => n * (n - 1) / 2;
  const rounds = (n) => Array.from({ length: Math.log2(n) }, (_, k) => n - n / 2 ** (k + 1));
  const joined = (n) => rounds(n).reduce((a, b) => a + b, 0);

  const svg = stage.svg(W, H, 'Eight cards that are joined to pairs, to fours and to one row in order');
  const shapes = svg.group();
  const ROW = (l) => 6 + l * 68, X = (l, i) => (l < 3 ? 10 + i * 38.8 + Math.floor(i / 2 ** l) * 32 / (N / 2 ** l - 1) : 26 + i * 38.8);
  function cards() {
    for (let l = 0; l < 4; l++) {
      const long = 2 ** l;
      for (let i = 0; i < N; i++) {
        const g = Math.floor(i / long), at = i % long, value = rows[l][g]?.[at], x = X(l, i), y = ROW(l);
        const active = !done() && l === level && g >> 1 === pair, side = g % 2, front = active && at === (side ? right : left);
        const gone = l < level || (l === level && (g >> 1 < pair || (active && at < (side ? right : left))));
        shapes.add('rect', { x, y, width: 36, height: 40, rx: 7, class: value === undefined ? 'grid dashed' : front ? `${side ? 'b' : 'a'} area bold` : gone ? 'grid' : l === 3 ? 'd area' : 'f area' });
        if (value !== undefined) shapes.add('text', { x: x + 18, y: y + 26, class: 'middle', style: `stroke:none;font-size:17px;font-weight:600;${gone ? '' : 'fill:var(--text)'}` }, value);
      }
      // Which two rows go into which one.
      if (l < 3) for (let g = 0; g < N / long / 2; g++) {
        const from = X(l, g * long * 2) + 18, to = X(l, g * long * 2 + long * 2 - 1) + 18, y = ROW(l) + 46, now = !done() && l === level && g === pair;
        shapes.add('path', { d: `M${from} ${y}V${y + 6}H${to}V${y}M${(from + to) / 2} ${y + 6}V${y + 13}`, class: now ? 'e bold' : 'grid' });
      }
    }
  }
  const cells = (x, y, size, list) => list.map(([c, r]) => `M${round(x + c * size, 2)} ${round(y + r * size, 2)}h${round(size * 0.8, 2)}v${round(size * 0.8, 2)}h${round(-size * 0.8, 2)}Z`).join('');
  function counts() {
    const n = SIZES[view - 1], size = 160 / n, top = 74;
    const stairs = [], steps = [];
    for (let i = 1; i < n; i++) for (let k = 0; k < i; k++) stairs.push([i, k]);
    rounds(n).forEach((wide, r) => { for (let c = 0; c < wide; c++) steps.push([c, r]); });
    [[10, 'c', 'One by one', single(n), stairs], [192, 'd', 'By joining', joined(n), steps]].forEach(([x, c, name, number, list]) => {
      shapes.add('text', { x, y: 20, class: `${c} strong` }, name);
      shapes.add('text', { x, y: 52, style: 'font-size:28px;font-weight:600;fill:var(--text);stroke:none' }, number);
      shapes.add('path', { d: cells(x, top, size, list), class: `${c} solid plain` });
    });
  }
  function draw() { shapes.clear(); if (view) counts(); else cards(); }
  stage.drawn(draw);
  const tapped = (x, y) => {
    if (view || done() || y < ROW(level) - 6 || y > ROW(level) + 56) return;
    const long = 2 ** level, from = X(level, pair * long * 2), middle = X(level, pair * long * 2 + long) - 3;
    if (x < from - 4 || x > middle + (middle - from) + 8) return;
    take(x < middle ? 0 : 1);
    stage.update();
  };
  stage.tap(tapped);
  stage.numbers(() => {
    if (view) { const n = SIZES[view - 1]; const times = single(n) / joined(n); return `One by one: ${exact(times, 1) ? '' : '≈ '}${say(times, 1)} times as many`; }
    if (done()) return `**In order**, after ${count} comparisons`;
    const [a, b] = groups();
    return `${wrong ? 'Take the smaller one: ' : ''}[a:${a[left]}] or [b:${b[right]}]? | ${count} ${count === 1 ? 'comparison' : 'comparisons'}`;
  });
  const hand = stage.buttons([['Take left', () => take(0)], ['Take right', () => take(1)]]);
  stage.choice({ label: 'What to show', options: ['Join', '8', '16', '32', '64'], get: () => view, set: (i) => { if (i === 0 && (view === 0 || done())) start(); view = i; hand.show(i === 0); } });
  const show = (i) => () => { view = i; hand.show(i === 0); stage.update(); };
  return {
    checks: { joined: () => view === 0 && done(), twice: () => view === 2, six: () => view === 4 },
    solve: {
      joined: () => { start(); while (!done()) { const [a, b] = groups(); take(a[left] < b[right] ? 0 : 1); } show(0)(); },
      twice: show(2), six: show(4),
    },
    film: {
      // The first two pairs by finger. The other cards go quicker, as there are many.
      joined: async (film) => {
        const smaller = () => { const [a, b] = groups(); return a[left] < b[right] ? 0 : 1; };
        for (let n = 0; n < 2 && !done(); n++) {
          const long = 2 ** level, side = smaller();
          await film.tap(X(level, pair * long * 2 + side * long + (side ? right : left)) + 18, ROW(level) + 20);
        }
        for (let n = 0; n < 24 && !done(); n++) {
          take(smaller());
          stage.update();
          await film.wait(0.2);
        }
        await film.wait(0.4);
      },
    },
  };
});
