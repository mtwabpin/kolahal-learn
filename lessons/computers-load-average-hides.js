// A hundred answers as balls on a line of time: 95 in one hill, 5 in another. The finger pulls the hills, and the average hardly tells who waits.
visual('computers-load-average-hides', (stage) => {
  const BIG = [2, 5, 11, 18, 23, 18, 11, 5, 2], SMALL = [1, 3, 1], STEP = 25, MOST = 1150, GAP = 200;
  let usual = 150, late = 400; // the middle of each hill, in ms
  const spread = (hill, mid) => hill.flatMap((n, k) => Array(n).fill(mid + (k - (hill.length - 1) / 2) * STEP));
  const times = () => [...spread(BIG, usual), ...spread(SMALL, late)], mean = () => times().reduce((a, b) => a + b, 0) / 100;
  const middle = () => { const t = times().sort((a, b) => a - b); return (t[49] + t[50]) / 2; };
  const W = 360, H = 300, L = 16, R = 346, BASE = 232, X = (ms) => L + ms / 1200 * (R - L), BALL = (R - L) / 1200 * STEP;
  const svg = stage.svg(W, H, 'A hundred answers as balls over a line of time, in two hills, and a mark at their average'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    g.add('line', { x1: L, x2: R, y1: BASE, y2: BASE, class: 'axis bold' });
    for (let v = 0; v <= 1200; v += 200) {
      g.add('line', { x1: X(v), x2: X(v), y1: BASE, y2: BASE + 5, class: 'axis' });
    }
    for (const v of [0, 600, 800, 1000]) g.add('text', { x: X(v), y: BASE + 20, class: 'middle' }, v);
    g.add('text', { x: R, y: BASE + 20, class: 'end' }, 'ms');
    const hill = (list, mid, c) => list.forEach((n, k) => { for (let j = 0; j < n; j++) g.add('circle', { cx: X(mid + (k - (list.length - 1) / 2) * STEP), cy: BASE - 1 - BALL * (j + 0.5), r: BALL / 2 - 0.4, class: `${c} solid plain` }); });
    hill(BIG, usual, 'a');
    hill(SMALL, late, 'c');
    const m = X(mean());
    g.add('line', { x1: m, x2: m, y1: 30, y2: BASE, class: 'b bold' });
    g.add('path', { d: `M${m} ${BASE}l-7 -12h14z`, class: 'b solid plain' });
    g.add('text', { x: Math.max(8, m - 30), y: 20, class: 'b strong', style: 'stroke:none' }, `average ${say(mean(), 0)} ms`);
    g.add('line', { x1: X(usual), x2: X(usual), y1: BASE + 6, y2: BASE + 28, class: 'a bold' });
    g.add('line', { x1: X(late), x2: X(late), y1: 128, y2: BASE - 4 * BALL, class: 'c bold' });
    for (const [x, y, c] of [[X(usual), BASE + 40, 'a'], [X(late), 116, 'c']]) { g.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); g.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); }
    g.add('text', { x: X(usual) + 20, y: BASE + 45, class: 'a', style: 'font-weight:600;stroke:none' }, '95 answers');
    const left = late > 900;
    g.add('text', { x: X(late) + (left ? -20 : 20), y: 121, class: `c${left ? ' end' : ''}`, style: 'font-weight:600;stroke:none' }, '5 answers');
  });
  const setUsual = (v) => { usual = limit(snap(v, 10), 120, 500); late = Math.max(late, usual + GAP); }, setLate = (v) => { late = limit(snap(v, 10), usual + GAP, MOST); };
  const ms = (x) => (x - L) / (R - L) * 1200;
  stage.handle({ at: () => [X(usual), BASE + 40], way: 'sideways', to: (x) => setUsual(ms(x)), axes: [{ label: 'Where the 95 answers are', min: 120, max: 500, step: 10, get: () => usual, set: setUsual, say: (v) => `${v} ms` }] });
  stage.handle({ at: () => [X(late), 116], way: 'sideways', to: (x) => setLate(ms(x)), axes: [{ label: 'Where the 5 slow answers are', min: 320, max: MOST, step: 10, get: () => late, set: setLate, say: (v) => `${v} ms` }] });
  stage.numbers(() => `[b:average]: **${say(mean(), 0)} ms** | the one in the middle: **${say(middle(), 0)} ms** | the slowest: **${say(Math.max(...times()), 0)} ms**`);
  const put = (a, b) => () => { [usual, late] = [a, b]; stage.update(); }, rest = () => !stage.held;
  return { checks: { slow: () => rest() && late >= 1030 && usual === 150, same: () => rest() && late <= 500 && mean() >= 190 && mean() <= 205 }, solve: { slow: put(150, 1100), same: put(190, 390) } };
});
