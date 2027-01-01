// One request as bars of time: what comes first, three things at once, and what has to wait for all three. The finger pulls a bar shorter, and the end moves only if that bar was the one that decides.
visual('computers-load-where-time', (stage) => {
  const NAMES = ['check who it is', 'look up prices', 'look up pictures', 'ask the warehouse', 'put the page together'], FULL = [60, 120, 180, 300, 80], LEAST = 20;
  const long = [...FULL], W = 360, H = 326, L = 10, R = 348, TOP = 8, ROW = 58, X = (ms) => L + ms / 480 * (R - L);
  /** When each begins: the three in the middle after the first, the last after all three. */
  const starts = () => { const s = long[0]; return [0, s, s, s, s + Math.max(long[1], long[2], long[3])]; };
  const total = () => starts()[4] + long[4], decides = (i) => i === 0 || i === 4 || long[i] === Math.max(long[1], long[2], long[3]);
  const svg = stage.svg(W, H, 'Five steps of one request as bars over time, and the moment at which the answer is ready'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const s = starts(), end = X(total());
    g.add('rect', { x: L, y: TOP, width: end - L, height: 290, class: 'f area plain', style: 'fill-opacity:.1' });
    // With gaps where the names stand.
    g.add('path', { d: NAMES.map((_, i) => `M${end} ${TOP + i * ROW + 23}V${TOP + i * ROW + (i < 4 ? 60 : 61)}`).join(''), class: 'e bold' });
    NAMES.forEach((name, i) => {
      const y = TOP + i * ROW, x = X(s[i]), w = X(s[i] + long[i]) - x, c = decides(i) ? 'c' : 'a', by = y + 38;
      if (long[i] < FULL[i]) g.add('rect', { x: x + w, y: by - 9, width: X(FULL[i]) - X(long[i]), height: 18, rx: 4, class: 'f dashed', style: 'stroke-opacity:.6' });
      g.add('rect', { x, y: by - 9, width: w, height: 18, rx: 4, class: `${c} solid plain` });
      g.add('text', { x: L + 2, y: y + 17, class: decides(i) ? 'c' : '', style: `stroke:none;${decides(i) ? 'font-weight:600' : ''}` }, `${name}, ${long[i]} ms`);
      g.add('circle', { cx: x + w, cy: by, r: 14, class: `${c} halo` });
      g.add('circle', { cx: x + w, cy: by, r: 8, class: `${c} grip` });
    });
    g.add('text', { x: limit(end, 150, W - 6), y: 318, class: 'end strong e', style: 'stroke:none' }, `ready after ${total()} ms`);
  });
  NAMES.forEach((name, i) => {
    const set = (v) => { long[i] = limit(snap(v, 10), LEAST, FULL[i]); };
    stage.handle({ at: () => [X(starts()[i] + long[i]), TOP + i * ROW + 38], way: 'sideways', to: (x) => set((x - L) / (R - L) * 480 - starts()[i]), axes: [{ label: name, min: LEAST, max: FULL[i], step: 10, get: () => long[i], set, say: (v) => `${v} ms` }] });
  });
  stage.numbers(() => `work in all: ${long.reduce((a, b) => a + b, 0)} ms | waited for: **${total()} ms**`);
  stage.buttons([['Start again', () => FULL.forEach((v, i) => { long[i] = v; })]]);
  const put = (...v) => () => { v.forEach((x, i) => { long[i] = x; }); stage.update(); }, rest = () => !stage.held, same = (...list) => list.every((i) => long[i] === FULL[i]);
  return {
    checks: { nothing: () => rest() && long[2] <= 60 && same(0, 1, 3, 4), other: () => rest() && long[3] < Math.max(long[1], long[2]), goal: () => rest() && total() <= 200 },
    solve: { nothing: put(60, 120, 40, 300, 80), other: put(60, 120, 40, 100, 80), goal: put(40, 90, 40, 90, 60) },
  };
});
