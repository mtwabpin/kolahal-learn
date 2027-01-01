// What fools a network that sees: a small one (64 pixels, 6 neurons, 1 output), trained beforehand on 200 noisy crosses and rings. Tests with 1000 new ones gave no mistake or one.
// A sticker in the right place turns its answer, and so does a small change of every pixel, if its direction is worked out from the weights.
visual('learning-machines-seeing-sticker', (stage) => {
  const N = 8, CELL = 27, LEFT = 3, TOP = 3, RX = 236, WIDE = 120, SMALL = 12, SX = 248, SY = 118, MOST = 0.2;
  // The trained weights in hundredths: a row for each neuron in the middle, with a weight for each pixel. What a neuron says goes through tanh.
  const WEIGHTS = [
    [58, 2, -5, -18, -23, -9, -3, 11, 10, -6, -2, -32, -12, -16, 3, -9, -8, -11, -14, -7, 6, -14, -18, 1, -21, -15, 9, 45, 24, -16, -22, -28, -27, -14, -15, 24, 31, 2, -16, -29, -3, 3, -25, 25, 6, -1, -19, 11, 0, 1, -14, -6, 16, -8, -17, -1, 6, 8, -28, 13, -11, 20, 22, 2],
    [-25, -13, -3, 31, 40, 21, 1, -21, -1, -9, 7, 15, 14, 4, 1, -10, -3, -4, 7, 6, 8, 12, 16, -4, 50, 9, 3, -76, -54, -1, 14, 34, 31, 11, -2, -53, -57, 1, 19, 21, 17, 31, 25, 12, -3, 25, 9, -1, 3, -3, 7, 18, 24, 37, 23, -14, 4, -7, -12, 30, 23, 38, 4, 1],
    [24, 5, 4, -38, -37, -14, -3, 17, 8, 12, -17, -10, -2, -2, -6, 4, -4, -4, -11, -4, -11, -20, -15, -12, -34, -14, 9, 57, 44, 12, 13, -24, -24, -14, -2, 61, 65, -2, -15, -22, -12, -12, -12, 16, -12, -25, -9, -21, -6, 1, -26, -16, -14, -21, -21, 0, 15, -4, 0, -8, -27, -11, 6, 13],
    [11, -12, -11, 15, 38, -16, 8, -19, -8, 9, 11, -2, 10, 0, -9, -9, 12, 26, -4, -12, 22, 27, 11, -1, 29, 12, -1, -34, -3, 1, 17, 15, 9, 21, -1, -11, -18, 8, 5, 5, 7, 1, -5, 1, 1, 26, 10, 12, 4, -18, -3, 5, -4, 5, 6, 1, -15, -2, -12, 4, 19, 18, -14, -8],
    [30, 1, 22, -58, -56, -15, 9, 32, 11, 12, -15, -15, -12, -15, -10, 0, -5, -16, -24, 3, -6, -36, -20, -8, -46, -5, 3, 93, 70, 6, -28, -57, -55, -14, -3, 71, 89, -4, -31, -39, -33, -19, -23, -2, 6, -29, -31, -30, -15, 3, -18, -16, -34, -30, -6, 0, 18, 3, -9, -41, -29, -8, 8, 41],
    [16, -18, 0, -10, -33, 8, -14, 11, 9, 10, -2, 7, -22, -15, 10, -11, 6, 6, -14, 2, -22, 2, 1, 0, -41, 4, 12, 40, 25, 4, -16, -11, 1, -36, 4, 21, 37, 2, -4, -16, -15, -15, 1, 0, 22, 0, 15, -10, -8, 1, -22, -8, -19, -17, -17, -27, 13, -2, 6, -12, -16, -8, -16, 0],
  ];
  const BIAS = [-9, 32, -19, 8, -39, -26], OUT = [-110, 192, -171, 70, -306, -103], LAST = 23;
  const RING = ['........', '..####..', '.#....#.', '.#....#.', '.#....#.', '.#....#.', '..####..', '........'].flatMap((r) => [...r].map((c) => (c === '#' ? 0.85 : 0.25)));
  /** How the network comes to its answer: what the neurons say, and how sure it is of a ring, from 0 to 1. */
  function network(p) {
    const says = WEIGHTS.map((w, k) => Math.tanh(w.reduce((s, v, i) => s + v * (p[i] - 0.5), BIAS[k]) / 100));
    return { says, ring: 1 / (1 + Math.exp(-says.reduce((s, v, k) => s + v * OUT[k], LAST) / 100)) };
  }
  // For each pixel whether a little more light there speaks for the ring (+1) or for the cross (−1): the slope of the output, sent back through the network.
  const said = network(RING).says, slope = RING.map((_, i) => Math.sign(WEIGHTS.reduce((s, w, k) => s + OUT[k] * (1 - said[k] ** 2) * w[i], 0)));
  let seed = 11;
  const coin = RING.map(() => { seed = (seed * 16807) % 2147483647; return seed % 1000 < 500 ? -1 : 1; }); // drawn once. About 4 in 1000 other draws turn the answer
  let mode = 0, at = [0, 0], size = 0; // mode: sticker, changes by chance, changes worked out. size: how much each pixel may change, of 1
  const covered = (i) => i % N - at[0] >= 0 && i % N - at[0] < 2 && Math.floor(i / N) - at[1] >= 0 && Math.floor(i / N) - at[1] < 2;
  const change = (i) => (mode === 0 ? (covered(i) ? 1 - RING[i] : 0) : size * (mode === 1 ? coin[i] : -slope[i]));
  const picture = () => RING.map((v, i) => v + change(i));
  const ring = () => network(picture()).ring, percent = (v) => (v > 0.99 ? 'over 99%' : v < 0.01 ? 'under 1%' : `${say(v * 100, 0)}%`);
  /** The smallest change in each pixel that turns the answer. */
  const least = Array.from({ length: 21 }, (_, k) => k / 100).find((s) => network(RING.map((v, i) => v - s * slope[i])).ring < 0.5);

  const svg = stage.svg(360, 224, 'A picture of a ring, 8 by 8 pixels. Beside it how sure the network is that this is a ring or a cross, and what was changed at each pixel');
  const dots = RING.map((_, i) => svg.add('rect', { x: LEFT + i % N * CELL, y: TOP + Math.floor(i / N) * CELL, width: CELL - 0.5, height: CELL - 0.5, rx: 2, class: 'plain' }));
  const sticker = svg.group();
  sticker.add('rect', { width: 2 * CELL - 0.5, height: 2 * CELL - 0.5, rx: 5, class: 'e heavy' });
  sticker.add('circle', { cx: CELL, cy: CELL, r: 8, class: 'e grip' });
  const bars = [['ring', 'a'], ['cross', 'b']].map(([name, c], k) => {
    const y = 18 + k * 42;
    svg.add('rect', { x: RX, y: y + 6, width: WIDE, height: 12, rx: 6, class: 'grid' });
    return { name: svg.add('text', { x: RX, y, class: `${c} strong` }, name), bar: svg.add('rect', { x: RX, y: y + 6, height: 12, rx: 6, class: `${c} solid plain` }), value: svg.add('text', { x: RX + WIDE, y, class: 'end' }) };
  });
  svg.add('text', { x: RX, y: SY - 9 }, 'what was changed');
  const marks = RING.map((_, i) => svg.add('rect', { x: SX + i % N * SMALL, y: SY + Math.floor(i / N) * SMALL, width: SMALL - 1, height: SMALL - 1, rx: 2 }));
  const handle = stage.handle({
    at: () => [LEFT + (at[0] + 1) * CELL, TOP + (at[1] + 1) * CELL], to: (x, y) => { at = [(x - LEFT) / CELL - 1, (y - TOP) / CELL - 1].map((v) => limit(Math.round(v), 0, N - 2)); },
    axes: [
      { label: 'The sticker, sideways', min: 0, max: N - 2, step: 1, get: () => at[0], set: (v) => { at[0] = v; } },
      { label: 'The sticker, up and down', min: 0, max: N - 2, step: 1, get: () => at[1], set: (v) => { at[1] = v; } },
    ],
  });
  stage.numbers(() => `The network says: **${ring() > 0.5 ? '[a:ring]' : '[b:cross]'}** | changed: [d:■] brighter, [c:■] darker`);
  stage.choice({ label: 'What is changed', options: ['Sticker', 'Chance', 'Aimed'], get: () => mode, set: (v) => { mode = v; } });
  const slider = stage.slider({ label: 'Each pixel changes by', min: 0, max: MOST, step: 0.01, get: () => size, set: (v) => { size = round(v, 2); }, say: (v) => `${say(v * 100, 0)}% of white` });
  stage.drawn(() => {
    picture().forEach((v, i) => { const c = Math.round(25 + limit(v, 0, 1) * 225); svg.set(dots[i], { style: `fill:rgb(${c},${c},${c})` }); });
    svg.show(sticker, mode === 0);
    svg.set(sticker.root, { transform: `translate(${LEFT + at[0] * CELL} ${TOP + at[1] * CELL})` });
    handle.show(mode === 0);
    slider.show(mode !== 0);
    const sure = ring();
    bars.forEach(({ bar, value }, k) => { const v = k ? 1 - sure : sure; svg.set(bar, { width: Math.max(0.01, v * WIDE) }); svg.show(bar, v > 0.03); svg.set(value, {}, percent(v)); });
    marks.forEach((e, i) => { const d = change(i); svg.set(e, { class: Math.abs(d) < 0.005 ? 'grid' : `${d > 0 ? 'd' : 'c'} solid plain`, style: Math.abs(d) < 0.005 ? null : `fill-opacity:${limit(Math.abs(d) / MOST, 0.15, 1)}` }); });
  });
  const still = (test) => () => !stage.held && test();
  const put = (m, s, place = at) => () => { mode = m; size = s; at = [...place]; stage.update(); };
  return {
    checks: { sticker: still(() => mode === 0 && ring() < 0.5), chance: still(() => mode === 1 && size === MOST && ring() > 0.5), small: still(() => mode === 2 && ring() < 0.5 && size <= least + 0.01) },
    solve: { sticker: put(0, 0, [3, 3]), chance: put(1, MOST), small: put(2, least) },
  };
});
