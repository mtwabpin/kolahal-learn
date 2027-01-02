// A shoot with sleeping buds, left and right in turn. Shears are pulled along it, and after the cut the buds nearest below it grow: the uppermost one most.
visual('things-garden-cut-bud', (stage) => {
  const X0 = 180, TOP = 62, FOOT = 312, SIDE = [1, -1, 1, -1, 1], Y = [102, 142, 182, 222, 262], NONE = 38, SHEARS = 312, WEEKS = 8;
  const LONG = [92, 46, 14, 0, 0];                       // how long the first, second and third bud below a cut get in 8 weeks: chosen values
  let cut = NONE, weeks = 0;
  const whole = () => cut < TOP, first = () => Y.findIndex((y) => y > cut), rank = (i) => i - first();
  const svg = stage.svg(360, 324, 'A shoot of a bush with buds to the left and the right, and shears beside it'), wood = '#8a6142', leaf = '#6fae55';
  svg.add('rect', { x: 2, y: 2, width: 84, height: 320, rx: 14, class: 'f area plain' });
  for (const [x, s] of [[24, 8], [46, -4], [66, 6]]) svg.add('path', { d: `M${x} 320C${x + s} 220 ${x - s} 130 ${x + s} 54`, style: `stroke:${wood};stroke-width:5;fill:none;stroke-opacity:.55` });
  svg.add('text', { x: 44, y: 24, class: 'middle' }, 'middle of'); svg.add('text', { x: 44, y: 40, class: 'middle' }, 'the bush');
  const stem = svg.add('path', { style: `stroke:${wood};stroke-width:11;fill:none;stroke-linecap:butt` }), stub = svg.add('path', { style: 'stroke:#6b6157;stroke-width:9;fill:none' });
  const fallen = svg.add('path', { class: 'f dashed' }), signal = Array.from({ length: 9 }, () => svg.add('circle', { r: 2.6, class: 'c solid plain' })), grown = svg.group();
  const line = svg.add('path', { class: 'a dashed' }), shears = svg.group();
  shears.add('path', { d: 'M-42 -5L0 2L16 12M-42 5L0 -2L16 -12', class: 'a heavy' });
  for (const y of [-17, 17]) shears.add('ellipse', { cx: 25, cy: y, rx: 11, ry: 7, class: 'a bold' });
  shears.add('circle', { r: 15, class: 'a halo' }); shears.add('circle', { r: 9, class: 'a grip' });
  const leafAt = (x, y, deg, s) => grown.add('path', { d: 'M0 0C4 -7 14 -8 20 0C14 8 4 7 0 0Z', transform: `translate(${round(x, 1)} ${round(y, 1)}) rotate(${deg}) scale(${round(s, 2)})`, style: `fill:${leaf};stroke:none` });
  const bud = (x, y, deg) => grown.add('path', { d: 'M0 -5C7 -6 12 -2 14 0C12 2 7 6 0 5Z', transform: `translate(${x} ${y}) rotate(${deg})`, style: 'fill:#b98a5a;stroke:#6b4a30;stroke-width:1' });
  /** A new shoot from a bud: a soft bow upward, with leaves along it. */
  const shoot = (x, y, s, l) => {
    const P = (t) => [x + s * l * 0.72 * t, y - l * (0.25 * t + 0.5 * t * t)], n = Math.max(1, Math.round(l / 18));
    grown.add('path', { d: `M${Array.from({ length: 11 }, (_, i) => P(i / 10).map((v) => round(v, 1)).join(' ')).join('L')}`, style: `stroke:${leaf};stroke-width:5;fill:none;stroke-linecap:round` });
    for (let i = 1; i <= n; i++) { const [a, b] = P(i / n); leafAt(a, b, s > 0 ? (i % 2 ? 15 : -75) : (i % 2 ? 165 : 255), limit(l / 40, 0.3, 1)); }
  };
  stage.drawn(() => {
    const q = weeks / WEEKS, top = whole() ? TOP - 2 : cut, near = first(), long = !whole() && weeks > 0 && Y[near] - cut > 20;
    svg.set(stem, { d: `M${X0} ${FOOT + 8}V${long ? Y[near] - 8 : top}` });
    svg.set(stub, { d: long ? `M${X0} ${Y[near] - 8}V${top}` : '' });
    svg.set(fallen, { d: whole() || weeks ? '' : `M${X0 - 5} ${cut - 3}V${TOP}M${X0 + 5} ${cut - 3}V${TOP}` });
    grown.clear();
    if (whole()) { const l = 40 * q; if (l) grown.add('path', { d: `M${X0} ${TOP}V${TOP - l}`, style: `stroke:${leaf};stroke-width:6;fill:none` }); for (const [i, r] of [[0.3, -25], [0.65, 205], [1, -60], [1, 240]]) leafAt(X0, TOP - l * i, r, 0.6 + 0.4 * q); bud(X0, TOP - l, -90); }
    Y.forEach((y, i) => {
      if (!whole() && y < cut) return;
      const l = whole() ? 0 : LONG[rank(i)] * q;
      if (l < 3) bud(X0 + SIDE[i] * 5, y, SIDE[i] > 0 ? -35 : 215); else shoot(X0 + SIDE[i] * 4, y, SIDE[i], l);
    });
    signal.forEach((s, i) => { svg.show(s, whole()); svg.set(s, { cx: X0, cy: TOP + 12 + i * 27 }); });
    svg.set(line, { d: whole() ? '' : `M${X0 - 14} ${cut}H${SHEARS - 44}` }); svg.show(line, !weeks);
    svg.set(shears.root, { transform: `translate(${SHEARS} ${cut})`, opacity: weeks ? 0.45 : 1 });
  });
  stage.numbers(() => `${whole() ? 'Not cut. [c:Signal] from the tip' : `Cut above a bud on the **${SIDE[first()] > 0 ? 'right' : 'left'}**`} | Weeks: **${weeks}**`);
  const setCut = (v) => { const to = limit(Math.round(v), NONE, 252), y = Y.find((b) => Math.abs(to - b) < 9); const c = to > 57 && to < 76 ? 76 : to <= 57 ? NONE : y ? y - 10 : to; if (c !== cut) { cut = c; weeks = 0; } };
  stage.handle({ at: () => [SHEARS, cut], way: 'upright', to: (x, y) => setCut(y), axes: [{ label: 'Place of the cut, from the tip down', min: NONE, max: 252, step: 20, get: () => cut, set: setCut, say: () => (whole() ? 'not cut' : `above a bud on the ${SIDE[first()] > 0 ? 'right' : 'left'}`) }] });
  stage.slider({ label: 'Weeks', min: 0, max: WEEKS, step: 1, get: () => weeks, set: (v) => { weeks = v; } });
  const go = (c, w) => () => { cut = c; weeks = w; stage.update(); }, done = () => !stage.held && weeks >= 7;
  return {
    checks: { uncut: () => done() && whole(), right: () => done() && !whole() && SIDE[first()] > 0, left: () => done() && !whole() && SIDE[first()] < 0 },
    solve: { uncut: go(NONE, 8), right: go(172, 8), left: go(132, 8) },
  };
});
