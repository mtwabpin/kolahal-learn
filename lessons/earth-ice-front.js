// A glacier as a budget. Above the snow line more snow falls in a year than melts, below it more melts than falls. The finger moves that line; a button lets years pass, in which the
// front moves until both sides are equal again. Seen from the front; heights are true to each other, and the glacier is drawn wider than it is.
visual('earth-ice-front', (stage) => {
  const W = 360, H = 312, LOW = 1600, HIGH = 3400, TOP = 3300, SLOPE = 0.3, THICK = 120, GAIN = 0.007, MOST = 2.6, WARM = 130, PX = 0.105, MID = 150; // heights and lengths in m; GAIN: m of water a year for each m of height
  const LINE = 2790, STEP = 10;
  let line = LINE, years = 0, front = 0;

  // ---- The numbers ----
  /** How wide the glacier is at a height, in m: a broad basin at the top and a narrow tongue below it. */
  const wide = (z) => { const k = limit((z - 2500) / 330, 0, 1), s = k * k * (3 - 2 * k); return (330 + 1170 * s) * Math.sqrt(Math.sin(limit((TOP - z) / 420, 0, 1) * Math.PI / 2)); };
  const budget = (z) => Math.min(MOST, GAIN * (z - line));
  /** What it gains and loses in a year, in millions of m³ of water. */
  function sums(from = front) {
    let gains = 0, loses = 0;
    for (let z = from + STEP / 2; z < TOP; z += STEP) { const v = wide(z) * STEP / SLOPE * budget(z) / 1e6; if (v > 0) gains += v; else loses -= v; }
    return { gains, loses };
  }
  /** Years pass: what is left over makes the tongue longer, and what is missing makes it shorter. */
  function pass(n) {
    for (let t = 0; t < n * 4; t++) {
      const { gains, loses } = sums();
      front = limit(front - (gains - loses) * 1e6 / THICK / Math.max(150, wide(front)) * SLOPE / 4, LOW, TOP);
    }
    years += n;
  }
  /** The start: in balance, as it would be after a very long time. */
  function rest() { line = LINE; let a = LOW, b = TOP - 400; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, { gains, loses } = sums(m); if (gains > loses) b = m; else a = m; } front = (a + b) / 2; years = 0; }
  rest();
  const first = front, gone = () => front > TOP - 60;

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A glacier on a mountain from the front, a line across it above which it gains snow, and two bars for what it gains and loses in a year');
  const Y = (z) => 296 - (z - LOW) / (HIGH - LOW) * 274;
  svg.add('path', { d: `M0 ${H}L0 190L38 130L58 96L84 46L122 28L150 12L176 32L214 42L244 92L266 128L296 196L296 ${H}Z`, style: 'fill:color-mix(in srgb, var(--muted) 32%, var(--card));stroke:var(--muted);stroke-width:2;stroke-linejoin:round' });
  const bare = svg.add('path', { style: 'fill:color-mix(in srgb, var(--warn) 30%, var(--card));stroke:var(--warn);stroke-width:1.5;stroke-dasharray:3 4' });
  const feed = svg.add('path', { style: 'fill:color-mix(in srgb, var(--info) 42%, var(--card));stroke:var(--info);stroke-width:2' }), melt = svg.add('path', { style: 'fill:color-mix(in srgb, var(--bad) 34%, var(--card));stroke:var(--bad);stroke-width:2' });
  const brook = svg.add('path', { class: 'a', style: 'stroke-width:3' });
  const cut = svg.add('path', { style: 'stroke:var(--text);stroke-width:2;stroke-dasharray:6 4' }), height = svg.add('text', { x: 8, class: 'strong' });
  const up = svg.add('text', { x: MID, class: 'a strong middle' }, 'gains'), down = svg.add('text', { class: 'c strong' }, 'loses');
  const GX = 314, LX = 342, FOOT = 262, bars = [[GX, 'a', 'gain'], [LX, 'c', 'loss']].map(([x, c, name]) => { svg.add('text', { x, y: FOOT + 17, class: `${c} middle` }, name); return { bar: svg.add('rect', { x: x - 10, width: 20, class: `${c} solid`, style: 'stroke:none' }), value: svg.add('text', { x, class: `${c} strong middle` }) }; });
  svg.add('path', { d: `M300 ${FOOT}H357`, class: 'axis' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e' });
  const hold = () => [262, Y(line)];
  /** The glacier between two heights. Its tongue is round at the front, and winds a little. */
  const middle = (z) => MID + 9 * Math.sin((z - 1500) / 260) * limit((2700 - z) / 500, 0, 1);
  function shape(from, to, round_) {
    if (to <= from) return '';
    const left = [], right = [];
    for (let z = from; z < to + 20; z += 20) { const h = Math.min(z, to), w = wide(h) * PX * (round_ ? Math.sqrt(limit((h - from) / 90, 0, 1)) : 1) * (1.35 - 0.35 * limit((wide(h) - 330) / 1170, 0, 1)) / 2; left.push([middle(h) - w, Y(h)]); right.push([middle(h) + w, Y(h)]); }
    return `${[...left, ...right.reverse()].map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('')}Z`;
  }
  function draw() {
    const at = limit(line, front, TOP), { gains, loses } = sums();
    svg.set(bare, { d: shape(first, TOP, true) });
    svg.set(feed, { d: gone() ? '' : shape(front, TOP, true) });
    // The part under the line is drawn over the whole, with the same edge.
    svg.set(melt, { d: gone() || at <= front ? '' : shape(front, at, true) });
    svg.set(cut, { d: `M34 ${Y(line)}H252` });
    svg.set(height, { y: Y(line) - 7 }, `${line} m`);
    svg.show(up, !gone() && TOP - line > 260);
    svg.set(up, { y: (Y(TOP) + Y(line)) / 2 + 8 });
    svg.show(down, !gone() && line - front > 260);
    const mid = (Math.min(line, 2560) + front) / 2;
    svg.set(down, { x: middle(mid) + 32, y: Y(mid) + 4 });
    svg.set(brook, { d: `M${middle(front).toFixed(1)} ${Y(front).toFixed(1)}Q${MID - 8} ${(Y(front) + H) / 2} ${MID + 6} ${H}` });
    [gains, loses].forEach((v, i) => { const tall = v * 13; svg.set(bars[i].bar, { y: FOOT - tall, height: tall }); svg.set(bars[i].value, { y: FOOT - tall - 6 }, say(v, 1)); });
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 4} ${y - 19}l4 -5l4 5M${x - 4} ${y + 19}l4 5l4 -5` });
  }
  stage.drawn(draw);
  const degrees = () => (line - LINE) / WARM;
  stage.numbers(() => { const d = degrees(), { gains, loses } = sums(), back = Math.round((front - first) / SLOPE / 10) * 10; return `**${Math.abs(d) < 0.05 ? 'as at the start' : `${say(Math.abs(d), 1)} °C ${d > 0 ? 'warmer' : 'colder'}`}** | after **${years} years** | ${gone() ? 'the glacier is **gone**' : Math.abs(back) < 30 ? `front: **${Math.abs(gains - loses) < 0.1 * loses ? 'stays' : 'as before'}**` : `front: **${Math.abs(back)} m** ${back > 0 ? 'back' : 'forward'}`}`; });
  stage.handle({
    at: hold, way: 'upright', to: (x, y) => { line = limit(snap(LOW + (296 - y) / 274 * (HIGH - LOW), 10), 2700, 3380); },
    axes: [{ label: 'Height of the snow line', min: 2700, max: 3380, step: 10, get: () => line, set: (v) => { line = v; }, say: (v) => `${v} m` }],
  });
  stage.buttons([['20 years pass', () => pass(20)], ['Start again', rest]]);
  const near = () => line >= 2900 && line <= 3000;
  const even = () => { const { gains, loses } = sums(); return Math.abs(gains - loses) <= Math.max(0.1 * gains, 0.12); };
  const go = (l, n) => () => { line = l; for (let i = 0; i < n; i++) pass(20); stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { lose: still(() => { const { gains, loses } = sums(); return near() && loses >= 2 * gains; }), even: still(() => years > 0 && near() && even()), grow: still(() => Math.round((first - front) / SLOPE / 10) >= 20) },
    solve: { lose: go(2920, 0), even: go(2920, 6), grow: go(2750, 5) },
    film: {
      lose: async (film) => { await film.set(0, 2920); },
      even: async (film) => { for (let i = 0; i < 6; i++) await film.press('20 years pass', 0.2); },
      grow: async (film) => { await film.set(0, 2750); for (let i = 0; i < 6; i++) await film.press('20 years pass', 0.2); },
    },
  };
});
