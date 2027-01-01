// A cup on a shelf by candlelight, as the dots of a camera count it. A finger carries the candle away, and the counts get small and uneven.
// Every count is drawn by chance with the right mean (Poisson), by a generator that gives the same numbers each time. Then each picture is made equally bright.
visual('pictures-camera-noise', (stage) => {
  const COLS = 64, ROWS = 42, AT_ONE = 400, NEAR = 0.5, FAR = 8; // AT_ONE: how many packets of light a dot of the gray wall counts on average, with the candle 1 m away
  let meters = 2, sheets = 0; // and how many pictures are added: 1, 4, 16
  const mean = () => AT_ONE / meters ** 2, added = () => 4 ** sheets, all = () => mean() * added(), scatter = () => 1 / Math.sqrt(all());
  /** How bright each dot is, compared with the gray wall: a cup with a stripe, a shelf, and a shadow. */
  const scene = Array.from({ length: COLS * ROWS }, (_, n) => {
    const x = n % COLS, y = Math.floor(n / COLS), d = Math.hypot(x - 46, (y - 22) * 0.95);
    if (d < 8 && d > 5 && x > 41) return 0.6;
    if (x >= 20 && x < 42 && y >= 10 && y < 33 && !(y > 29 && (x < 22 || x > 39))) return (y > 17 && y < 24 ? 0.35 : 1.7) * (1.15 - ((x - 20) / 22) ** 2 * 0.65);
    if ((x - 31) ** 2 / 121 + (y - 10) ** 2 / 5 < 1) return 0.55;
    if (y >= 33) return y < 35 ? 0.8 : 0.4;
    return 1;
  });
  const wall = scene.map((v, n) => (v === 1 ? n : -1)).filter((n) => n >= 0);
  /** Even numbers from 0 to 1 that look like chance, others for each number of pictures. */
  const chance = [0, 1, 2].map((seed) => { let s = 7919 + seed * 104729; return scene.map(() => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }); });
  /** The place on the bell curve under which the share u lies (Acklam's approximation is not needed here: a few steps of halving do). */
  const TABLE = (() => { const t = []; let sum = 0; for (let z = -4.5; z <= 4.5; z += 0.005) { sum += Math.exp(-z * z / 2) * 0.005 / Math.sqrt(TAU); t.push(sum); } return t; })();
  const bell = (u) => { let a = 0, b = TABLE.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (TABLE[m] < u) a = m; else b = m; } return -4.5 + b * 0.005; };
  /** A count with the mean m, for the chance u. Large ones are as good as a bell curve. */
  function counted(m, u) {
    if (m > 60) return Math.max(0, Math.round(m + Math.sqrt(m) * bell(u)));
    let k = 0, p = Math.exp(-m), sum = p;
    while (sum < u && k < 200) { k++; p *= m / k; sum += p; }
    return k;
  }

  const W = 360, H = 322, PX = 96, PW = 262, PH = 172, LINE = 206, X0 = 22, MX = 39.5;
  const svg = stage.svg(W, H, 'A picture of a cup that gets grainy when the candle is carried away, and a chart of how unequal the counts of the gray wall are');
  const image = svg.add('image', { x: PX, y: 2, width: PW, height: PH, preserveAspectRatio: 'none', style: 'image-rendering:pixelated' });
  svg.add('rect', { x: PX, y: 2, width: PW, height: PH, class: 'f' });
  const pen = document.createElement('canvas').getContext('2d');
  [pen.canvas.width, pen.canvas.height] = [COLS, ROWS];
  // Nine dots of the wall as cups, with what they have counted.
  const few = [0, 1, 2, 3, 4, 5].map((k) => ({ box: svg.add('rect', { x: 4 + (k % 2) * 42, y: 30 + Math.floor(k / 2) * 46, width: 38, height: 40, rx: 6 }), text: svg.add('text', { x: 23 + (k % 2) * 42, y: 55 + Math.floor(k / 2) * 46, class: 'middle' }) }));
  svg.add('text', { x: 4, y: 18 }, '6 dots');
  const pick = [3, 4, 5].flatMap((y) => [3, 4].map((x) => y * COLS + x));
  // The candle and its distance.
  svg.add('path', { d: `M${X0} ${LINE}H${X0 + FAR * MX}${Array.from({ length: 9 }, (_, k) => `M${X0 + k * MX} ${LINE - 4}v8`).join('')}`, class: 'axis' });
  svg.add('path', { d: `M${X0 - 9} ${LINE - 16}h18v14h-18ZM${X0 + 9} ${LINE - 12}h4v6h-4`, class: 'f bold' });
  const candle = svg.add('path', { class: 'f', style: 'fill:var(--text);stroke:none' }), flame = svg.add('path', { class: 'b solid plain' }), glow = svg.add('circle', { class: 'b area plain' });
  const grip = [svg.add('circle', { cy: LINE, r: 14, class: 'b halo' }), svg.add('circle', { cy: LINE, r: 8, class: 'b grip' })];
  // How the counts of all dots of the wall differ from their mean.
  const FOOT = 302, MID = 180, SPAN = 170, BINS = 33, bars = Array.from({ length: BINS }, (_, k) => svg.add('rect', { x: MID - SPAN + k * 2 * SPAN / BINS + 1, width: 2 * SPAN / BINS - 2, rx: 2, class: 'a solid plain' }));
  svg.add('path', { d: `M${MID - SPAN} ${FOOT}H${MID + SPAN}`, class: 'axis' });
  [[-1, '−100%'], [0, 'mean'], [1, '+100%']].forEach(([v, t]) => svg.add('text', { x: MID + v * (SPAN - 18), y: FOOT + 17, class: 'middle' }, t));

  function draw() {
    const m = all(), data = pen.createImageData(COLS, ROWS), counts = scene.map((v, n) => counted(v * m, chance[sheets][n]));
    counts.forEach((c, n) => { const v = 255 * limit(c / m * 0.36, 0, 1) ** (1 / 2.2); data.data.set([v, v * 0.95, v * 0.86, 255], n * 4); });
    pen.putImageData(data, 0, 0);
    svg.set(image, { href: pen.canvas.toDataURL() });
    few.forEach(({ box, text }, k) => { const c = counts[pick[k]], v = 255 * limit(c / m * 0.36, 0, 1) ** (1 / 2.2); svg.set(box, { style: `fill:rgb(${[v, v * 0.95, v * 0.86].map(Math.round).join(',')});stroke:none` }); svg.set(text, { style: `fill:${v > 125 ? '#000' : '#fff'};stroke:none` }, c); });
    const x = X0 + meters * MX;
    svg.set(candle, { d: `M${x - 4} ${LINE - 10}V${LINE - 20}h8v10Z` });
    svg.set(flame, { d: `M${x} ${LINE - 32}q5 6 0 11q-5 -5 0 -11Z` });
    svg.set(glow, { cx: x, cy: LINE - 25, r: 9 });
    for (const e of grip) svg.set(e, { cx: x });
    const bins = Array(BINS).fill(0);
    for (const n of wall) { const k = Math.floor(((counts[n] / m - 1) + 1) / 2 * BINS); if (k >= 0 && k < BINS) bins[k]++; else if (k >= BINS) bins[BINS - 1]++; }
    const top = Math.max(...bins);
    bars.forEach((b, k) => { const h = bins[k] / top * 62; svg.set(b, { y: FOOT - h, height: h }); });
  }
  const carry = (v) => { meters = limit(snap(v, 0.5), NEAR, FAR); };
  stage.drawn(draw);
  stage.numbers(() => `Candle at ${say(meters)} m | Mean count ${say(all(), all() < 20 ? 1 : 0)} | [a:Scatter] ${say(scatter() * 100, scatter() < 0.1 ? 1 : 0)}%`);
  stage.handle({ at: () => [X0 + meters * MX, LINE], way: 'sideways', to: (x) => carry((x - X0) / MX), axes: [{ label: 'How far away the candle is', min: NEAR, max: FAR, step: 0.5, get: () => meters, set: carry, say: (v) => `${say(v)} meters` }] });
  stage.choice({ label: 'How many pictures are added', options: ['1 picture', '4 added', '16 added'], get: () => sheets, set: (v) => { sheets = v; } });
  const go = (m, s) => () => { meters = m; sheets = s; stage.update(); };
  return {
    checks: { dark: () => !stage.held && meters === 8 && sheets === 0, near: () => !stage.held && sheets === 0 && scatter() <= 0.0501, added: () => !stage.held && meters === 8 && sheets === 2 },
    solve: { dark: go(8, 0), near: go(1, 0), added: go(8, 2) },
    film: { added: async (f) => { await f.set(0, 8); await f.set(1, 2); } },
  };
});
