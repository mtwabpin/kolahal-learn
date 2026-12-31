// Why a small sample misleads: a net is pulled through a pond in which 40% are blue. A small net can be put where nearly all in it
// are blue, a large one can't. Below, the share in each catch, a row for each size of net.
visual('math-sample-net-in-pond', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const random = draws(5), W = 360, H = 326, POND = 150, COLS = 48, ROWS = 25, ALL = COLS * ROWS, BLUE = 0.4 * ALL, SIZES = [10, 40, 160], MOST = 100;
  let size = 0, net = [120, 92];
  const places = Array.from({ length: ALL }, (_, i) => [10 + (i % COLS + 0.5) * 340 / COLS + 3 * (random() - 0.5), 3 + (Math.floor(i / COLS) + 0.5) * 144 / ROWS + 2.4 * (random() - 0.5)]);
  const blue = places.map((_, i) => i < BLUE), past = SIZES.map(() => []);
  function stir() { for (let i = ALL - 1; i > 0; i--) { const k = Math.floor(random() * (i + 1)); [blue[i], blue[k]] = [blue[k], blue[i]]; } }
  stir();
  /** The dots nearest to the middle of the net, exactly as many as it holds, and how far out the last one is. */
  function caught() {
    const list = places.map(([x, y], i) => [Math.hypot(x - net[0], y - net[1]), i]).sort((p, q) => p[0] - q[0]).slice(0, SIZES[size]);
    return { list: list.map((p) => p[1]), r: list.at(-1)[0] + 3 };
  }
  const share = () => { const { list } = caught(); return list.filter((i) => blue[i]).length / list.length; };
  const room = () => Math.sqrt(SIZES[size] * 340 * 144 / ALL / Math.PI) + 5;
  const move = (x, y) => { const r = room(); net = [limit(x, 8 + r, W - 8 - r), limit(y, r, POND - r)]; };

  const svg = stage.svg(W, H, 'A pond with many dots, a round net in it, and the share of blue dots in each catch so far');
  svg.add('rect', { x: 6, y: 0, width: 348, height: POND, rx: 12, class: 'f area plain', style: 'fill-opacity:.1' });
  // One path for each color: dots are lines without a length and with round ends.
  const pond = ['f', 'a'].map((c) => svg.add('path', { class: c, style: `stroke-width:4.4${c === 'f' ? ';stroke-opacity:.55' : ''}` }));
  const ring = svg.add('circle', { class: 'e bold' }), grip = svg.add('circle', { r: 8, class: 'e grip', style: 'fill-opacity:.85' });
  const X = (v) => 56 + v * 288, Y = (i) => 184 + i * 40;
  for (const v of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
    svg.add('line', { x1: X(v), x2: X(v), y1: 164, y2: 286, class: v === 0.4 ? 'a dashed bold' : 'grid' });
    svg.add('text', { x: X(v), y: 303, class: `middle${v === 0.4 ? ' a strong' : ''}` }, `${say(v * 100)}%`);
  }
  svg.add('text', { x: X(0.5), y: 322, class: 'middle' }, 'share of blue dots in the net');
  const labels = SIZES.map((n, i) => svg.add('text', { x: 44, y: Y(i) + 5, class: 'end' }, n));
  SIZES.forEach((n, i) => svg.add('line', { x1: X(0), x2: X(1), y1: Y(i) + 20, y2: Y(i) + 20, class: 'grid' }));
  const rows = SIZES.map(() => svg.add('path', { class: 'a', style: 'stroke-width:4.4;stroke-opacity:.6' })), now = svg.add('circle', { r: 7, class: 'e bold' });
  const dot = ([x, y]) => `M${round(x, 1)} ${round(y, 1)}h0`;

  function draw() {
    pond.forEach((p, k) => svg.set(p, { d: places.filter((_, i) => blue[i] === !!k).map(dot).join('') }));
    svg.set(ring, { cx: net[0], cy: net[1], r: caught().r });
    svg.set(grip, { cx: net[0], cy: net[1] });
    // A small net would be hidden by its point, so that is left out: the ring is the handle.
    svg.show(grip, size > 0);
    labels.forEach((l, i) => svg.set(l, { class: i === size ? 'e strong end' : 'end' }));
    rows.forEach((r, i) => svg.set(r, { d: past[i].map(([v, up]) => dot([X(v), Y(i) + up])).join('') }));
    svg.set(now, { cx: X(share()), cy: Y(size) });
  }
  stage.drawn(draw);
  stage.numbers(() => { const v = share(); return `In the net: [a:${Math.round(v * SIZES[size])}] of ${SIZES[size]} | [a:${say(v * 100, 1)}%] | in the pond: [a:40%]`; });
  stage.handle({
    at: () => net, to: move,
    axes: [{ label: 'The net, sideways', min: 0, max: W, step: 4, get: () => net[0], set: (v) => move(v, net[1]) }, { label: 'The net, down', min: 0, max: POND, step: 4, get: () => net[1], set: (v) => move(net[0], v) }],
  });
  const setSize = (v) => { size = v; move(...net); };
  stage.choice({ label: 'Size of the net', options: ['10 dots', '40 dots', '160 dots'], get: () => size, set: setSize });
  /** Each catch is from a pond that was stirred before, so none of them says anything about the next. */
  function haul(n) {
    if (past[size].length + n > MOST) past[size] = [];
    for (let k = 0; k < n; k++) { stir(); past[size].push([share(), (random() - 0.5) * 28]); }
  }
  stage.buttons([['Stir and catch, 20 times', () => haul(20)]]);
  return {
    checks: { fooled: () => size === 0 && share() >= 0.7, small: () => past[0].length >= 20, large: () => past[2].length >= 20 },
    solve: {
      fooled: () => {
        setSize(0);
        for (let y = 16; y < POND - 14 && share() < 0.7; y += 4) for (let x = 24; x < W - 22 && share() < 0.7; x += 4) move(x, y);
        stage.update();
      },
      small: () => { setSize(0); haul(20); stage.update(); },
      large: () => { setSize(2); haul(20); stage.update(); },
    },
  };
});
