// Another partner, another color: ammonia takes the place of water around a copper ion, one by one, and the band that is taken in moves from infrared into the visible.
visual('chemistry-metal-swap', (stage) => {
  // How the eye sees light: the three curves of the CIE 1931 observer, as the sums of bells by Wyman, Sloan and Shirley (2013). [through] says how much of each wavelength passes.
  const bell = (v, m, a, b) => Math.exp(-0.5 * ((v - m) / (v < m ? a : b)) ** 2);
  const eye = (l) => [1.056 * bell(l, 599.8, 37.9, 31) + 0.362 * bell(l, 442, 16, 26.7) - 0.065 * bell(l, 501.1, 20.4, 26.2), 0.821 * bell(l, 568.8, 46.9, 40.5) + 0.286 * bell(l, 530.9, 16.3, 31.1), 1.217 * bell(l, 437, 11.8, 36) + 0.681 * bell(l, 459, 26, 13.8)];
  const screen = ([x, y, z]) => {
    let c = [3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z];
    // What a screen can't show gets a little paler, and no other color.
    const low = Math.min(...c), k = low < 0 ? y / (y - low) : 1;
    c = c.map((v) => Math.max(0, y + (v - y) * k));
    const top = Math.max(...c, 1);
    return c.map((v) => v / top).map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));
  };
  const css = (c) => `rgb(${c.join(' ')})`;
  const seen = (through) => {
    const sum = [0, 0, 0], white = [0, 0, 0];
    for (let l = 380; l <= 780; l += 5) eye(l).forEach((v, i) => { sum[i] += v * through(l); white[i] += v; });
    return screen(sum.map((v, i) => v / white[i] * [0.9505, 1, 1.089][i]));
  };
  /** One color of the spectrum, a little darker at its ends. */
  const pure = (l) => { const c = screen(eye(limit(l, 428, 685))), top = Math.max(...c, 1), much = 0.4 + 0.6 * Math.min(1, eye(l).reduce((s, v) => s + v, 0) * 2); return css(c.map((v) => Math.round(v / top * 235 * much))); };
  // For 0 to 4 ammonia: where most is taken in (THz), half the width of the band on its blue side (THz), and how much (L/(mol cm)). After Bjerrum (1932): his tables 26 and 28,
  // and about 35 THz from each ammonia to the next. On the red side the bands are made half as wide again.
  const BANDS = [[370, 70, 12], [403, 66, 20], [438, 62, 30], [473, 58, 41], [508, 70, 54]], GLASS = 0.05; // mol/L, in 1 cm of water
  const THZ = 299792, most = (n) => Math.round(THZ / BANDS[n][0] / 5) * 5;
  let n = 0, on = [false, false, false, false], drag = null, was = false;
  const amount = (l) => { const [m, w, e] = BANDS[n], d = THZ / l - m; return e * Math.exp(-Math.LN2 * (d / (d < 0 ? 1.5 * w : w)) ** 2); };
  const through = (l) => 10 ** (-GLASS * amount(l));

  const svg = stage.svg(360, 322, 'A copper ion with six partners, ammonia to put in their places, and the color of the solution');
  const C = [112, 112], PLACES = [[186, 92], [60, 72], [38, 132], [164, 152]], STOCK = [300, 186], ENDS = [[112, 24], [112, 200]];
  const LEFT = 22, WIDE = 316, TOP = 246, BASE = 296, X = (l) => LEFT + (l - 380) / 520 * WIDE;
  const picture = svg.group();
  // The glass.
  const water = svg.add('path', { d: 'M276 34V112Q276 130 300 130Q324 130 324 112V34Z', class: 'plain' });
  svg.add('path', { d: 'M274 12V112Q274 132 300 132Q326 132 326 112V12', class: 'f bold' });
  // Below: how much of each color gets through.
  const columns = [];
  for (let l = 380; l < 780; l += 5) columns.push([l, svg.add('rect', { x: X(l), width: X(l + 5) - X(l) + 0.4, class: 'plain', style: `fill:${pure(l + 2.5)}` })]);
  const curve = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  svg.add('line', { x1: LEFT, x2: LEFT + WIDE, y1: BASE, y2: BASE, class: 'axis' });
  for (const l of [400, 500, 600, 700, 800]) svg.add('text', { x: X(l), y: 314, class: 'middle' }, l);
  svg.add('text', { x: 348, y: 314, class: 'end' }, 'nm');
  const line = svg.add('line', { y1: TOP - 6, y2: BASE, class: 'e dashed bold' });
  const near = (x, y) => PLACES.findIndex((p) => Math.hypot(p[0] - x, p[1] - y) < 34);
  const molecule = (x, y, ammonia, size = 1, away = null) => {
    // The hydrogens stand on the side away from the metal.
    const a = away ?? Math.atan2(y - C[1], x - C[0]);
    for (const t of ammonia ? [-1.05, 0, 1.05] : [-0.9, 0.9]) picture.add('circle', { cx: x + 15 * size * Math.cos(a + t), cy: y + 15 * size * Math.sin(a + t), r: 6 * size, class: 'f dot' });
    picture.add('circle', { cx: x, cy: y, r: 12 * size, class: `${ammonia ? 'a' : 'd'} dot` });
    picture.add('text', { x, y: y + 5, class: 'middle on' }, ammonia ? 'N' : 'O');
  };
  const last = () => on.lastIndexOf(true);
  function settle() {
    if (stage.held) { was = true; return; }
    if (!was) return;
    was = false;
    if (!drag) return;
    const [kind, x, y] = drag, k = near(x, y);
    if (kind === 'new' && k >= 0) on[k] = true;
    if (kind === 'old' && k < 0) on[last()] = false;
    drag = null;
    n = on.filter(Boolean).length;
  }
  function draw() {
    settle();
    picture.clear();
    for (const [x, y] of ENDS) picture.add('line', { x1: C[0], y1: C[1], x2: x, y2: y, class: 'dashed bold' });
    PLACES.forEach(([x, y]) => picture.add('line', { x1: C[0], y1: C[1], x2: x, y2: y, class: 'bold' }));
    const target = drag ? near(drag[1], drag[2]) : -1;
    molecule(...ENDS[1], false, 0.92);
    for (const k of [0, 1]) place(k);
    picture.add('circle', { cx: C[0], cy: C[1], r: 19, class: 'b dot' });
    picture.add('text', { x: C[0], y: C[1] + 5, class: 'middle on' }, 'Cu²⁺');
    molecule(...ENDS[0], false, 0.92);
    for (const k of [2, 3]) place(k);
    function place(k) {
      const old = drag?.[0] === 'old' && k === last();
      if (drag?.[0] === 'new' && k === target && !on[k]) picture.add('circle', { cx: PLACES[k][0], cy: PLACES[k][1], r: 27, class: 'a dashed bold' });
      molecule(...PLACES[k], on[k] && !old);
    }
    const [x, y] = drag ? [drag[1], drag[2]] : STOCK;
    if (drag || n < 4) { picture.add('circle', { cx: x, cy: y, r: 25, class: 'a halo' }); molecule(x, y, true, 1, drag ? null : -Math.PI / 2); }
    picture.add('text', { x: STOCK[0], y: STOCK[1] + 38, class: 'middle' }, n < 4 ? 'ammonia' : 'all four are in');
    water.style.fill = css(seen(through));
    for (const [l, r] of columns) { const h = through(l + 2.5) * (BASE - TOP); svg.set(r, { y: BASE - h, height: h }); }
    let d = '';
    for (let l = 380; l <= 900; l += 10) d += `${d ? 'L' : 'M'}${round(X(l), 1)} ${round(BASE - through(l) * (BASE - TOP), 1)}`;
    svg.set(curve, { d });
    svg.set(line, { x1: X(THZ / BANDS[n][0]), x2: X(THZ / BANDS[n][0]) });
  }
  stage.drawn(draw);
  const fill = (v) => { const k = limit(Math.round(v), 0, 4); while (on.filter(Boolean).length < k) on[on.indexOf(false)] = true; while (on.filter(Boolean).length > k) on[last()] = false; n = k; };
  const axes = (label) => [{ label, min: 0, max: 4, step: 1, get: () => n, set: fill, say: (v) => `${v} ammonia around the copper` }];
  const stock = stage.handle({ at: () => (drag?.[0] === 'new' ? [drag[1], drag[2]] : STOCK), to: (x, y) => { if (n < 4) drag = ['new', limit(x, 20, 340), limit(y, 20, 300)]; }, axes: axes('Ammonia put in') });
  const taken = stage.handle({ at: () => (drag?.[0] === 'old' ? [drag[1], drag[2]] : PLACES[Math.max(0, last())]), to: (x, y) => { if (n) drag = ['old', limit(x, 20, 340), limit(y, 20, 300)]; }, axes: axes('Ammonia taken off') });
  const shown = () => { stock.show(n < 4 || drag?.[0] === 'new'); taken.show(n > 0 && drag?.[0] !== 'new'); };
  stage.again.push(shown);
  shown();
  stage.numbers(() => `ammonia: [a:${n}] | taken in most: [e:≈ ${most(n)} nm]`);
  const set = (k) => () => { fill(k); stage.update(); };
  const pull = (k) => async (film) => {
    while (n < k) await film.move(STOCK, PLACES[on.indexOf(false)], 0.9);
    while (n > k) await film.move(PLACES[last()], [250, 200], 0.9);
  };
  return {
    checks: { one: () => !stage.held && n === 1, four: () => !stage.held && n === 4, two: () => !stage.held && n === 2 },
    solve: { one: set(1), four: set(4), two: set(2) },
    film: { one: pull(1), four: pull(4), two: pull(2) },
  };
});
