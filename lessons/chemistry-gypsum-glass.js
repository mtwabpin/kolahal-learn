// What stays undissolved: calcium and sulfate ions in a glass. A finger says how many of each are put in. While their product
// is under the solubility product all of them stay in the water, and what is too much falls out in pairs, as gypsum.
visual('chemistry-gypsum-glass', (stage) => {
  const K = 64, MOST = 24; // in (mmol/L)², rounded so that the sums come out even
  let put = [4, 4];
  /** How many pairs are crystals: what is left of each multiplies to K. */
  const solid = ([a, b] = put) => (a * b <= K ? 0 : (a + b - Math.sqrt((a - b) ** 2 + 4 * K)) / 2);
  const loose = (i) => put[i] - solid();
  const W = 360, H = 322, X0 = 78, UNIT = 10.6, ROWS = [22, 70], GLASS = [48, 108, 312, 308], COLORS = 'ac', NAMES = ['Ca²⁺', 'SO₄²⁻'];
  const X = (v) => X0 + v * UNIT, svg = stage.svg(W, H, 'Two bars for the ions that are put in, and a glass of water with the ions and the crystals in it');
  const bars = ROWS.map((y, i) => {
    svg.add('text', { x: 14, y: y + 5, class: `${COLORS[i]} strong` }, NAMES[i]);
    svg.add('line', { x1: X0, x2: X(MOST), y1: y, y2: y, class: 'axis' });
    return { bar: svg.add('rect', { x: X0, y: y - 6, height: 12, rx: 3, class: `${COLORS[i]} area` }), halo: svg.add('circle', { cy: y, r: 15, class: `${COLORS[i]} halo` }), grip: svg.add('circle', { cy: y, r: 9, class: `${COLORS[i]} grip` }), words: svg.add('text', { y: y - 0, class: `${COLORS[i]} strong` }) };
  });
  const [gx, gy, gr, gb] = GLASS;
  svg.add('rect', { x: gx, y: gy + 14, width: gr - gx, height: gb - gy - 14, class: 'f area plain', style: 'fill-opacity:.12' });
  const inside = svg.group();
  svg.add('path', { d: `M${gx} ${gy}V${gb - 8}q0 8 8 8H${gr - 8}q8 0 8 -8V${gy}`, class: 'axis bold' });
  /** An ion: a disc with its sign. */
  const ion = (x, y, i) => { inside.add('circle', { cx: x, cy: y, r: 9, class: `${COLORS[i]} area` }); inside.add('text', { x, y: y + 4, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:12px' }, i ? '2−' : '2+'); };
  function draw() {
    bars.forEach((b, i) => {
      const x = X(put[i]);
      svg.set(b.bar, { width: x - X0 });
      for (const e of [b.halo, b.grip]) svg.set(e, { cx: x });
      svg.set(b.words, { x: x > 300 ? x - 24 : x + 21, y: ROWS[i] + 5, class: `${COLORS[i]} strong ${x > 300 ? 'end' : ''}` }, put[i]);
    });
    inside.clear();
    const pairs = Math.round(solid()), n = [0, 1].map((i) => put[i] - pairs);
    // The crystals: the ions in rows, each beside one of the other kind.
    const across = 14, size = 17, rows = Math.ceil(pairs * 2 / across);
    for (let k = 0; k < pairs * 2; k++) { const r = Math.floor(k / across), c = k % across; ion(gx + 13 + size * (c + 0.5), gb - 4 - size * (r + 0.5), (c + r) % 2); }
    // The loose ones each have a place of a grid of 8 by 5, in a mixed order, so that none lies on another.
    const top = gy + 28, tall = gb - 12 - rows * size - top, lines = 5, spots = 40;
    let k = 0;
    const most = Math.max(...n);
    for (let j = 0; j < most; j++) for (const i of [0, 1]) if (j < n[i]) {
      const s = (k * 11 + 3) % spots, c = s % 8, r = Math.floor(s / 8);
      ion(gx + 22 + c * 31.5 + ((r * 13) % 9) - 4, top + (r + 0.5) * tall / lines + (((c * 7) % 5) - 2) * tall / 90, i);
      k++;
    }
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = solid(), a = say(loose(0), 1), b = say(loose(1), 1); return `dissolved [a:${a}] · [c:${b}] ${s ? '=' : is(put[0] * put[1]).startsWith('=') ? '=' : '≈'} **${s ? K : say(put[0] * put[1])}** | crystals: **${say(s, 1)}**`; });
  NAMES.forEach((name, i) => {
    const set = (v) => { put[i] = limit(Math.round(v), 1, MOST); };
    stage.handle({
      at: () => [X(put[i]), ROWS[i]], way: 'sideways', to: (x) => set((x - X0) / UNIT),
      axes: [{ label: `Put in: ${['calcium', 'sulfate'][i]} ions`, min: 1, max: MOST, step: 1, get: () => put[i], set }],
    });
  });
  const go = (a, b) => () => { put = [a, b]; stage.update(); };
  return {
    checks: { full: () => !stage.held && put[0] === put[1] && solid() > 0 && solid() < 1.5, common: () => !stage.held && put[0] === 10 && Math.abs(loose(0) - 4) < 0.05, clear: () => !stage.held && put[0] === 10 && !solid() },
    solve: { full: go(9, 9), common: go(10, 22), clear: go(10, 5) },
  };
});
