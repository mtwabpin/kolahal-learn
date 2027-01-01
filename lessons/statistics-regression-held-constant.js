// A rent that hangs on two things, as a map: how far out a flat is, and how large. The lines join flats of equal rent, as on a map of hills.
// A flat is pulled over the map, and the two steps, each times its own slope, add up to the change of the rent. An invented town.
visual('statistics-regression-held-constant', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(21), KM = -30, AREA = 8, rent = (d, s) => 300 + AREA * s + KM * d;
  const usual = (d) => 42 + 6 * d, START = [3, 60]; // what flats at this distance are like on average
  const flats = Array.from({ length: 70 }, (_, i) => [0.4 + i * 9.2 / 69, (random() + random() + random() - 1.5) * 26]);
  { // What chance left of a height and a slope is taken out, so that the line of best fit through the sizes is the usual size.
    const n = flats.length, md = flats.reduce((s, p) => s + p[0], 0) / n, mo = flats.reduce((s, p) => s + p[1], 0) / n;
    const slope = flats.reduce((s, [d, o]) => s + (d - md) * (o - mo), 0) / flats.reduce((s, [d]) => s + (d - md) ** 2, 0);
    for (const p of flats) p[1] += usual(p[0]) - mo - slope * (p[0] - md);
  }
  let flat = [4, 60];
  const parts = () => [KM * (flat[0] - START[0]), AREA * (flat[1] - START[1])];

  const svg = stage.svg(360, 326, 'A map of flats: to the right farther from the center, up larger. Slanted lines join flats of equal rent. Bars below show how the rent changes');
  const plot = stage.plot({ svg, x: [0, 10], y: [20, 120], box: [34, 20, 322, 216], xStep: 2, yStep: 20, grid: false });
  svg.add('text', { x: 4, y: 11, class: 'b' }, 'size in m²');
  svg.add('text', { x: 322, y: 250, class: 'a end' }, 'km from the center');
  for (let r = 300; r <= 1200; r += 100) {
    const at = (d) => (r - 300 - KM * d) / AREA;
    plot.inside.add('line', { x1: plot.X(0), y1: plot.Y(at(0)), x2: plot.X(10), y2: plot.Y(at(10)), class: 'e', style: 'stroke-width:1.2;stroke-opacity:.7' });
    if (r % 200 === 0 && at(10) < 118 && at(10) > 22) svg.add('text', { x: 326, y: plot.Y(at(10)) + 4, class: 'e' }, r);
  }
  svg.add('text', { x: 356, y: 11, class: 'e end' }, 'equal rent');
  plot.inside.add('path', { d: flats.map(([d, s]) => `M${round(plot.X(d), 1)} ${round(plot.Y(s), 1)}h0`).join(''), class: 'f', style: 'stroke-width:5;stroke-opacity:.5' });
  plot.inside.add('line', { x1: plot.X(0), y1: plot.Y(usual(0)), x2: plot.X(10), y2: plot.Y(usual(10)), class: 'bold dashed', style: '--c:var(--text)' });
  const out = svg.arrow('a heavy'), up = svg.arrow('b heavy');
  svg.add('circle', { cx: plot.X(START[0]), cy: plot.Y(START[1]), r: 6, class: 'dot', style: '--c:var(--text)' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  // The bars: each from where the one before ended.
  const MID = 196, PER = 0.42, bars = ['a', 'b', 'c'].map((c, i) => ({ bar: svg.add('rect', { y: 262 + i * 22, height: 14, rx: 3, class: `${c} solid plain` }), label: svg.add('text', { y: 274 + i * 22, class: `${c} strong` }) }));
  ['farther', 'larger', 'together'].forEach((t, i) => svg.add('text', { x: 4, y: 274 + i * 22, class: 'abc'[i] }, t));
  svg.add('line', { x1: MID, x2: MID, y1: 256, y2: 324, class: 'axis' });
  const signed = (v) => (v > 0 ? `+${say(v, 0)}` : say(v, 0));
  /** Drawn no longer than there is room for. A number says the rest. */
  const px = (v) => limit(MID + v * PER, 62, 356);

  function draw() {
    const [far, large] = parts(), [x0, y0, x1, y1] = [plot.X(START[0]), plot.Y(START[1]), plot.X(flat[0]), plot.Y(flat[1])];
    out.to(x0, y0, x1, y0, 10);
    up.to(x1, y0, x1, y1, 10);
    for (const e of [halo, grip]) svg.set(e, { cx: x1, cy: y1 });
    [[0, far], [far, far + large], [0, far + large]].forEach(([from, to], i) => {
      const [l, r] = [px(from), px(to)].sort((a, b) => a - b), v = [far, large, far + large][i], right = r < 312;
      svg.set(bars[i].bar, { x: l, width: Math.max(r - l, 0.1) });
      svg.set(bars[i].label, { x: right ? r + 7 : l - 7, class: `${'abc'[i]} strong${right ? '' : ' end'}` }, signed(v));
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `rent ${say(rent(...START), 0)} → [c:${say(rent(...flat), 0)}] coins | [a:${say(flat[0], 1)} km] | [b:${say(flat[1], 0)} m²]`);
  const set = [(v) => { flat = [limit(snap(v, 0.5), 0, 10), flat[1]]; }, (v) => { flat = [flat[0], limit(snap(v, 2), 24, 116)]; }];
  stage.handle({ at: () => [plot.X(flat[0]), plot.Y(flat[1])], to: (x, y) => { set[0](plot.xAt(x)); set[1](plot.yAt(y)); },
    axes: [{ label: 'Distance from the center', min: 0, max: 10, step: 0.5, get: () => flat[0], set: set[0], say: (v) => `${v} km` }, { label: 'Size of the flat', min: 24, max: 116, step: 2, get: () => flat[1], set: set[1], say: (v) => `${v} m²` }] });
  const go = (...p) => () => { flat = p; stage.update(); }, is6 = () => flat[0] === 6;
  return {
    checks: { far: () => is6() && flat[1] === 60, large: () => flat[0] === 3 && flat[1] === 90, usual: () => is6() && flat[1] === usual(6) },
    solve: { far: go(6, 60), large: go(3, 90), usual: go(6, 78) },
  };
});
