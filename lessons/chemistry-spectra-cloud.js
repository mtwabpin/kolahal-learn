// Where a hydrogen is seen: a bromine is hung on a chain of three carbons. It pulls the clouds of electrons at the hydrogens thin, and their signals move to the left.
visual('chemistry-spectra-cloud', (stage) => {
  // Schematic. Shifts in ppm. With Br: the values of OpenStax 13.6 (2-bromopropane) and LibreTexts, Wade 12.14. Without: from the ranges for alkanes, OpenStax table 13.3.
  const OFF = [0.9, 1.3, 0.9], WITH = [[3.4, 1.9, 1.0], [1.7, 4.3, 1.7], [1.0, 1.9, 3.4]], HAVE = [3, 2, 3], C = [[92, 94], [180, 94], [268, 94]], UP = 46, FREE = [334, 32];
  let slot = -1, br = [...FREE], was = false;
  const hook = (i) => (i < 0 ? FREE : [C[i][0], C[i][1] - UP]);
  const nearest = () => [-1, 0, 1, 2].map((i) => [i, Math.hypot(br[0] - hook(i)[0], br[1] - hook(i)[1])]).sort((a, b) => a[1] - b[1])[0];
  const put = (i) => { slot = i; br = [...hook(i)]; };
  /** Which place the Br is at and how near, 0 to 1. While a finger carries it, the signals follow. */
  const state = () => { const [i, d] = nearest(); return i < 0 ? [0, 0] : [i, limit(1 - (d - 6) / 34, 0, 1)]; };
  const shifts = () => { const [i, w] = state(); return OFF.map((v, k) => v + (WITH[i][k] - v) * w); };
  const count = (k) => { const [i, w] = state(); return HAVE[k] - (w > 0.5 && i === k ? 1 : 0); };

  const svg = stage.svg(360, 300, 'Three carbons with their hydrogens and a bromine to hang on them, and a schematic spectrum with the signals of the hydrogens below');
  const picture = svg.group(), BASE = 262, X = (v) => 28 + (5 - v) / 5 * 310;
  for (const v of [5, 4, 3, 2, 1, 0]) { svg.add('line', { x1: X(v), x2: X(v), y1: 172, y2: BASE, class: 'grid' }); svg.add('text', { x: X(v), y: BASE + 19, class: 'middle' }, v); }
  svg.add('text', { x: 348, y: 299, class: 'end' }, 'ppm');
  svg.add('line', { x1: 24, x2: 342, y1: BASE, y2: BASE, class: 'axis' });
  function draw() {
    if (stage.held) was = true; else if (was) { was = false; put(nearest()[0]); }
    picture.clear();
    const d = shifts(), [i, w] = state(), twins = Math.abs(d[0] - d[2]) < 0.03, color = ['a', 'b', twins ? 'a' : 'd'];
    const line = (x1, y1, x2, y2) => picture.add('line', { x1, y1, x2, y2, class: 'f heavy' });
    line(...C[0], ...C[2]);
    C.forEach(([x, y], k) => {
      const ways = [[0, -1], [0, 1], ...(k === 0 ? [[-1, 0]] : k === 2 ? [[1, 0]] : [])].filter(([, v]) => !(v < 0 && w > 0.5 && i === k));
      for (const [u, v] of ways) {
        const [hx, hy] = [x + u * UP, y + v * UP];
        line(x, y, hx, hy);
        picture.add('circle', { cx: hx, cy: hy, r: 24 - 3.1 * d[k], class: `${color[k]} area plain`, style: 'fill-opacity:.38' });
        picture.add('circle', { cx: hx, cy: hy, r: 9, class: `${color[k]} dot` });
        picture.add('text', { x: hx, y: hy + 4, class: 'middle on', style: 'font-size:11px' }, 'H');
      }
      if (w > 0.5 && i === k) line(x, y, ...br);
      picture.add('circle', { cx: x, cy: y, r: 15, class: 'f dot' });
      picture.add('text', { x, y: y + 5, class: 'middle on' }, 'C');
    });
    picture.add('circle', { cx: br[0], cy: br[1], r: 24, class: 'c halo' });
    picture.add('circle', { cx: br[0], cy: br[1], r: 18, class: 'c dot' });
    picture.add('text', { x: br[0], y: br[1] + 5, class: 'middle on' }, 'Br');
    // One signal for each kind of hydrogen: equal ones add up.
    const kinds = twins ? [[d[0], count(0) + count(2), 'a'], [d[1], count(1), 'b']] : d.map((v, k) => [v, count(k), color[k]]);
    const names = [];
    for (const [v, n, c] of kinds.sort((a, b) => b[1] - a[1])) {
      const x = X(v), h = n * 10.5;
      // On the move two signals can be close: then a name goes above the other.
      let y = BASE - h - 6;
      while (names.some(([u, w]) => Math.abs(u - x) < 26 && Math.abs(w - y) < 15)) y -= 3;
      names.push([x, y]);
      picture.add('path', { d: `M${x - 9} ${BASE}C${x - 2} ${BASE} ${x - 3} ${BASE - h} ${x} ${BASE - h}C${x + 3} ${BASE - h} ${x + 2} ${BASE} ${x + 9} ${BASE}Z`, class: `${c} bold`, style: 'fill:var(--c);fill-opacity:.5' });
      picture.add('text', { x, y, class: `${c} strong middle` }, `${n}H`);
    }
  }
  stage.drawn(draw);
  stage.handle({
    at: () => br, to: (x, y) => { br = [limit(x, 22, 338), limit(y, 22, 150)]; },
    axes: [{ label: 'The bromine hangs on carbon', min: 0, max: 3, step: 1, get: () => slot + 1, set: (v) => put(Math.round(v) - 1), say: (v) => (v ? String(Math.round(v)) : 'none') }],
  });
  stage.numbers(() => { const d = shifts().map((v) => v.toFixed(1)), twins = d[0] === d[2]; return `signals at ${(twins ? [[d[0], 'a'], [d[1], 'b']] : [[d[0], 'a'], [d[1], 'b'], [d[2], 'd']]).sort((a, b) => b[0] - a[0]).map(([v, c]) => `[${c}:${v}]`).join(' | ')}`; });
  const set = (i) => () => { put(i); stage.update(); }, is = (i) => () => !stage.held && slot === i, film = (i) => async (film) => { await film.move([...br], hook(i), 1.4); };
  return { checks: { end: is(0), middle: is(1), other: is(2) }, solve: { end: set(0), middle: set(1), other: set(2) }, film: { end: film(0), middle: film(1), other: film(2) } };
});
