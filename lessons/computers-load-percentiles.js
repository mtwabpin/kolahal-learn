// The answers of two servers, each sorted from quick to slow, and below all of them sorted together. One line cuts the three rows at the same percentile.
visual('computers-load-percentiles', (stage) => {
  const ALL = 1000, TOP = 900;
  let p = 30, share = 50; // the percentile, and how many percent of all requests server A answers
  /** Invented, but of the shape that times often have: most near each other, and a tail. q goes from 0 (the quickest) to 1. */
  const A = (q) => 60 + 60 * q + 180 * q ** 14, B = (q) => 220 + 220 * q + 440 * q ** 8;
  let both = [];
  function mix() {
    const n = ALL * share / 100, from = (f, count, who) => Array.from({ length: count }, (_, k) => ({ t: f((k + 0.5) / count), who }));
    both = [...from(A, n, 'a'), ...from(B, ALL - n, 'b')].sort((x, y) => x.t - y.t);
  }
  mix();
  const ten = (v) => Math.round(v / 10) * 10, pa = () => ten(A(p / 100)), pb = () => ten(B(p / 100)), truth = () => ten(both[Math.ceil(ALL * p / 100) - 1].t), middle = () => (pa() + pb()) / 2;
  const W = 360, H = 322, L = 12, R = 348, BARS = 56, WIDE = (R - L) / BARS, ROWS = [[22, 62], [102, 62], [182, 96]], X = (v) => L + v / 100 * (R - L);
  const svg = stage.svg(W, H, 'Three rows of columns, sorted from quick to slow: server A, server B, and both together'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const rows = [(q) => ({ t: A(q), who: 'a' }), (q) => ({ t: B(q), who: 'b' }), (q) => both[Math.floor(q * ALL)]], names = ['[A]', '[B]', ''];
    const values = [pa(), pb(), truth()], x = X(p);
    rows.forEach((row, i) => {
      const [top, tall] = ROWS[i], base = top + tall;
      for (let k = 0; k < BARS; k++) { const { t, who } = row((k + 0.5) / BARS), h = t / TOP * tall; g.add('rect', { x: L + k * WIDE + 0.5, y: base - h, width: WIDE - 1, height: h, class: `${who} solid plain`, style: `fill-opacity:${(k + 0.5) / BARS * 100 <= p ? 1 : 0.4}` }); }
      g.add('line', { x1: L, x2: R, y1: base, y2: base, class: 'axis' });
      g.add('text', { x: L, y: top + 2, class: `strong ${['a', 'b', ''][i]}`, style: 'stroke:none' }, ['server A', 'server B', 'all requests together'][i]);
    });
    // With gaps where the name of a row stands.
    g.add('path', { d: rows.map((_, i) => `M${x} ${ROWS[i][0] + 7}V${i < 2 ? ROWS[i][0] + ROWS[i][1] + 2 : 290}`).join(''), class: 'e bold' });
    // Each value stands beside the line, on the side where there is room, on a ground of its own.
    rows.forEach((_, i) => {
      const y = ROWS[i][0] + (i === 2 ? 22 : 20), left = p > 50, tx = left ? x - 8 : x + 8;
      g.add('rect', { x: left ? tx - 54 : tx - 3, y: y - 13, width: 57, height: 18, rx: 4, style: 'fill:var(--card);stroke:none;fill-opacity:.85' });
      g.add('text', { x: tx, y, class: `strong${left ? ' end' : ''} ${['a', 'b', ''][i]}`, style: 'stroke:none' }, `${values[i]} ms`);
    });
    g.add('circle', { cx: x, cy: 302, r: 14, class: 'e halo' });
    g.add('circle', { cx: x, cy: 302, r: 8, class: 'e grip' });
    g.add('text', { x: p > 50 ? x - 22 : x + 22, y: 307, class: `strong e${p > 50 ? ' end' : ''}`, style: 'stroke:none' }, `${p}% are done`);
  });
  const setP = (v) => { p = limit(Math.round(v), 5, 99); };
  stage.handle({ at: () => [X(p), 302], way: 'sideways', to: (x) => setP((x - L) / (R - L) * 100), axes: [{ label: 'Percentile', min: 5, max: 99, step: 1, get: () => p, set: setP, say: (v) => `${v}%` }] });
  stage.numbers(() => `average of [a:${pa()}] and [b:${pb()}]: **${middle()} ms** | true for all: **${truth()} ms**`);
  stage.slider({ label: 'Requests that server A answers', min: 10, max: 98, step: 1, get: () => share, set: (v) => { share = v; mix(); }, say: (v) => `${v}%` });
  const put = (a, b) => () => { [p, share] = [a, b]; mix(); stage.update(); }, rest = () => !stage.held, tail = () => p >= 94 && p <= 96;
  return {
    checks: { half: () => rest() && p === 50, high: () => rest() && tail() && truth() > middle() + 50, low: () => rest() && tail() && truth() < middle() - 50 },
    solve: { half: put(50, 50), high: put(95, 50), low: put(95, 97) },
  };
});
