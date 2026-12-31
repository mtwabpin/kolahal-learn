// Why heat spreads: packets of energy that hop from atom to atom by chance, in two blocks that a finger pushes together.
visual('physics-packets-spread', (stage) => {
  const SIZES = [2, 6], APART = 64;
  let big = 0, gap = APART, been = false, cells = [], pairs = [];
  // waited: seconds since they were even, or since all were back. stay: how long that is still shown, and hold: how long it is.
  let waited = 0, stay = 0, hold = 2;
  /** How many pairs of neighbors are asked each second. More and more while someone waits for all 4 to be back: that takes about 500, or several times that. */
  const picks = () => (big ? 900 : been ? Math.min(600, 25 * 1.35 ** waited) : 25);
  const side = () => SIZES[big], room = () => side() ** 2, touching = () => gap < 3;
  const left = () => cells.reduce((sum, on, i) => sum + (on && i % (2 * side()) < side() ? 1 : 0), 0);
  const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return Math.round(c); };
  /** In how many ways k packets can lie on the left and the others on the right, one at most in each atom. */
  const ways = (k) => choose(room(), k) * choose(room(), room() - k);
  function fill() {
    const n = side();
    // One row of atoms after another, through both blocks. All packets start on the left.
    cells = Array.from({ length: 2 * n * n }, (_, i) => i % (2 * n) < n);
    pairs = [];
    cells.forEach((_, i) => {
      const x = i % (2 * n);
      if (x + 1 < 2 * n) pairs.push([i, i + 1, x === n - 1]);
      if (i + 2 * n < cells.length) pairs.push([i, i + 2 * n, false]);
    });
    [been, gap, waited, stay] = [false, APART, 0, 0];
  }
  const even = () => (big ? Math.abs(2 * left() - room()) <= 4 : left() === room() / 2);
  const back4 = () => !big && been && left() === room();
  /** Two neighbors, picked by chance, exchange what they have. */
  function hop() {
    const [a, b, across] = pairs[Math.floor(Math.random() * pairs.length)];
    if (across && !touching()) return false;
    if (cells[a] === cells[b]) return false;
    [cells[a], cells[b]] = [cells[b], cells[a]];
    if (even()) been = true;
    return true;
  }
  fill();

  const W = 360, H = 312, MID = 148, TOP = 8, SIZE = 120, BASE = 288, TALL = 100;
  const svg = stage.svg(W, H, 'Two blocks of atoms, the left one with packets of energy, and a bar for each way to share them');
  const back = svg.group(), dots = svg.group(), bars = svg.group();
  const grip = svg.add('circle', { cy: TOP + SIZE / 2, r: 8, class: 'e grip' }), halo = svg.add('circle', { cy: TOP + SIZE / 2, r: 14, class: 'e halo' });
  const HOLD = () => MID + gap + SIZE + 14;
  function draw() {
    const n = side(), one = SIZE / n, k = left(), all = room(), most = ways(Math.floor(all / 2));
    back.clear();
    dots.clear();
    for (const [x, part] of [[MID - SIZE, k / all], [MID + gap, 1 - k / all]]) {
      back.add('rect', { x, y: TOP, width: SIZE, height: SIZE, rx: 8, class: 'a area plain', style: `fill-opacity:${0.32 * (1 - part)}` });
      back.add('rect', { x, y: TOP, width: SIZE, height: SIZE, rx: 8, class: 'c area', style: `fill-opacity:${0.4 * part}` });
    }
    cells.forEach((on, i) => {
      const x = i % (2 * n), y = Math.floor(i / 2 / n), cx = MID - SIZE + (x + 0.5) * one + (x >= n ? gap : 0), cy = TOP + (y + 0.5) * one;
      dots.add('circle', { cx, cy, r: one * 0.36, class: 'f', style: 'stroke-opacity:.45' });
      if (on) dots.add('circle', { cx, cy, r: one * 0.24, class: 'b solid plain' });
    });
    for (const e of [grip, halo]) svg.set(e, { cx: HOLD() });
    // The bars: as tall as there are ways, for each number of packets on the left.
    bars.clear();
    bars.add('text', { x: 180, y: TOP + SIZE + 26, class: 'middle' }, 'Ways to share the packets');
    const wide = 320 / (all + 1);
    for (let v = 0; v <= all; v++) {
      const h = Math.max(1.5, ways(v) / most * TALL), x = 20 + v * wide, on = v === k;
      bars.add('rect', { x: x + wide * 0.1, y: BASE - h, width: wide * 0.8, height: h, rx: Math.min(3, h / 2), class: on ? 'b solid plain' : 'f area plain' });
      if (!big) bars.add('text', { x: x + wide / 2, y: BASE - h - 6, class: `middle ${on ? 'b strong' : ''}` }, ways(v));
      if (on && big) bars.add('path', { d: `M${x + wide / 2} ${BASE - h - 5}l-5 -8h10Z`, class: 'b solid' });
      if (!big || v % 6 === 0) bars.add('text', { x: x + wide / 2, y: BASE + 17, class: 'middle' }, big ? v : `${v} left`);
    }
    bars.add('line', { x1: 20, x2: 340, y1: BASE, y2: BASE, class: 'axis' });
  }
  let due = 0;
  const motion = stage.motion((s) => {
    let any = false;
    if (stay > 0) { stay -= s; return; }
    if (been) waited += s;
    for (due += s * picks(); due >= 1; due--) {
      if (!hop()) continue;
      any = true;
      // All are back: it stays to be seen for a moment.
      if (back4()) { [waited, stay, due] = [0, hold, 0]; break; }
    }
    if (any) stage.update();
  }, { go: false, held: false });
  const move = (v) => { gap = limit(v, 0, APART); if (gap < 14) gap = 0; if (touching()) { if (!stage.calm) motion.go(); } else motion.rest(); };
  stage.drawn(draw);
  stage.numbers(() => {
    const k = left(), w = ways(k), p = Math.floor(Math.log10(w));
    return `[b:Packets]: ${k} left, ${room() - k} right | ${w < 1e5 ? `${w === 1 ? '1 way' : `${w} ways`}` : `$\\approx ${say(w / 10 ** p, 1)} \\cdot 10^{${p}}$ ways`}`;
  });
  stage.handle({
    at: () => [HOLD(), TOP + SIZE / 2], way: 'sideways', to: (x) => move(x - MID - SIZE - 14),
    axes: [{ label: 'Gap between the blocks', min: 0, max: APART, step: 16, get: () => gap, set: move }],
  });
  stage.choice({ label: 'Atoms in each block', options: ['4 atoms each', '36 atoms each'], get: () => big, set: (i) => { big = i; fill(); motion.rest(); } });
  const burst = () => {
    if (!touching()) return;
    if (been) waited++;
    for (let k = big ? 4000 : been ? picks() : 3; k > 0; k--) if (hop() && back4()) { waited = 0; break; }
  };
  stage.buttons([['Start again', () => { fill(); motion.rest(); }], ...(stage.calm ? [['Let them hop', burst]] : [])]);
  const until = (size, done) => () => {
    if (big !== size || !cells.length) { big = size; fill(); }
    move(0);
    motion.rest();
    for (let k = 0; k < 4e5 && !done(); k++) hop();
    stage.update();
  };
  const checks = {
    even: () => !big && touching() && even(),
    back: back4,
    large: () => big === 1 && touching() && even(),
  };
  return {
    checks, solve: { even: until(0, checks.even), back: until(0, checks.back), large: until(1, checks.large) },
    film: { back: async (film) => { [waited, hold] = [6, 60]; move(0); await film.wait(5.5); hold = 2; } },
  };
});
