// Proof by induction as a row of tiles: one push, and each tile knocks over the next. Every fallen tile adds its odd number to a square.
visual('math-seq-dominoes', (stage) => {
  const W = 360, H = 304, COUNT = 8, TALL = 60, THICK = 9, PITCH = 28, GROUND = 236, LEFT = 40, BREAK = 4, CELL = 16, SX = 40, SY = 12;
  let extra = 0;                                   // how much further than the others tile 5 is from tile 4
  let pushed = false, front = 1, lean = 0, over = false; // the tile that falls now, its angle in degrees, and whether all has come to rest
  const foot = (k) => LEFT + (k - 1) * PITCH + (k > BREAK ? extra : 0), gap = (k) => foot(k + 1) - foot(k);

  /** Whether a tile at angle t touches the next one, which is s further and at angle u. Each turns about the lower right corner of its foot. */
  function touches(t, u, s) {
    const [st, ct, su, cu] = [t, u].flatMap((d) => [Math.sin(d * Math.PI / 180), Math.cos(d * Math.PI / 180)]);
    const bx = s - THICK * cu, by = THICK * su;
    const x = TALL * st - bx, y = TALL * ct - by, up = x * su + y * cu;
    if (x * cu - y * su >= 0 && up >= 0 && up <= TALL) return true;
    return [[bx, by], [bx + TALL * su, by + TALL * cu]].some(([px, py]) => px * ct - py * st <= 0 && px * st + py * ct >= 0 && px * st + py * ct <= TALL);
  }
  /** The angle at which it comes to lie on the next one, or null when it can't reach it. */
  function rest(u, s) {
    let high = 0;
    while (high <= 90 && !touches(high, u, s)) high += 2;
    if (high > 90) return null;
    let low = Math.max(high - 2, 0);
    for (let i = 0; i < 8; i++) { const m = (low + high) / 2; if (touches(m, u, s)) high = m; else low = m; }
    return low;
  }
  /** The angles of all tiles, from the one that falls now back to the first, which lean on each other. */
  function angles() {
    const all = Array(COUNT).fill(0);
    if (!pushed) { all[0] = lean; return all; }
    all[front - 1] = lean;
    for (let k = front - 1; k >= 1; k--) all[k - 1] = rest(all[k], gap(k)) ?? 90;
    return all;
  }
  const limitOf = (k) => (k < COUNT ? rest(0, gap(k)) : null) ?? 90;
  function advance(degrees) {
    lean += degrees;
    if (lean < limitOf(front)) return;
    lean = limitOf(front);
    if (lean >= 90 || front === COUNT) over = true;
    else { front++; lean = 0.01; }
  }
  const fallen = () => (!pushed ? 0 : over ? front : front - 1);
  const stand = () => { pushed = over = false; front = 1; lean = 0; run?.rest(); };
  const push = () => {
    if (pushed) return;
    pushed = true;
    front = 1;
    if (stage.calm) while (!over) advance(3); else run.go();
  };

  const svg = stage.svg(W, H, 'A square made of odd numbers of cells, and a row of eight tiles, each standing before the next');
  const square = svg.group(), words = [22, 44, 66].map((dy, i) => svg.add('text', { x: 190, y: SY + dy, class: i === 1 ? '' : 'strong' }));
  svg.add('line', { x1: 14, x2: W - 6, y1: GROUND, y2: GROUND, class: 'axis' });
  const tiles = Array.from({ length: COUNT }, () => svg.add('rect', { y: GROUND - TALL, width: THICK, height: TALL, rx: 2 }));
  const names = tiles.map((_, i) => svg.add('text', { y: GROUND + 19, class: 'middle' }, i + 1));
  const pull = svg.add('path', { class: 'c bold' });
  const dots = ['e', 'c'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);

  function draw() {
    const all = angles(), n = fallen();
    square.clear();
    for (let k = COUNT; k >= 1; k--) {
      // The k-th odd number of cells goes around the square before it, to the right and below.
      const a = (k - 1) * CELL, z = k * CELL, on = k <= n;
      square.add('path', { d: `M${SX + a} ${SY}H${SX + z}V${SY + z}H${SX}V${SY + a}H${SX + a}Z`, class: on ? `${k % 2 ? 'a' : 'b'} area` : 'grid' });
      square.add('text', { x: SX - 8, y: SY + z - 4, class: `end ${on ? (k % 2 ? 'a' : 'b') : ''}` }, 2 * k - 1);
    }
    if (n) for (let i = 1; i < n; i++) square.add('path', { d: `M${SX} ${SY + i * CELL}h${n * CELL}M${SX + i * CELL} ${SY}v${n * CELL}`, class: 'grid' });
    const odd = Array.from({ length: n }, (_, i) => 2 * i + 1);
    svg.set(words[0], {}, n ? `n = ${n}` : 'Nothing is shown yet');
    svg.set(words[1], {}, n > 5 ? `1 + 3 + 5 + … + ${2 * n - 1}` : odd.join(' + '));
    svg.set(words[2], {}, n ? `= ${n * n} = ${n} · ${n}` : '');
    all.forEach((t, i) => {
      const x = foot(i + 1);
      svg.set(tiles[i], { x: x - THICK, transform: `rotate(${t} ${x} ${GROUND})`, class: i < n ? `${i % 2 ? 'b' : 'a'} area` : 'f area' });
      svg.set(names[i], { x: x - THICK / 2 });
    });
    const [hx, hy] = top(), gx = foot(BREAK + 1) - THICK / 2;
    dots[0].forEach((c) => svg.set(c, { cx: hx, cy: hy }));
    dots[1].forEach((c) => svg.set(c, { cx: gx, cy: GROUND + 42 }));
    svg.set(pull, { d: `M${gx - 20} ${GROUND + 42}h-10m4 -4l-4 4l4 4M${gx + 20} ${GROUND + 42}h10m-4 -4l4 4l-4 4` });
  }
  const top = () => { const a = angles()[0] * Math.PI / 180; return [LEFT + TALL * Math.sin(a) - THICK / 2 * Math.cos(a), GROUND - TALL * Math.cos(a) - THICK / 2 * Math.sin(a)]; };
  // A finger holds the first tile while the others fall, so this goes on then.
  const run = stage.motion((s) => {
    advance((90 + lean * 7) * s);
    if (over) { run.rest(); stage.update(); } else draw();
  }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => {
    if (!pushed) return extra ? 'Tile 4 can\'t reach tile 5' : 'Each tile can reach the next';
    return fallen() === COUNT ? 'All 8 have fallen' : over ? `${front} have fallen, the others stand` : 'Falling';
  });
  stage.handle({
    at: top,
    to: (x, y) => {
      const t = limit(Math.atan2(x - LEFT, GROUND - y) * 180 / Math.PI, 0, 90);
      if (pushed) { if (t < 6) stand(); return; }
      lean = Math.min(t, limitOf(1));
      if (t >= limitOf(1)) push();
    },
    axes: [{ label: 'Push the first tile', min: 0, max: 90, step: 10, get: () => angles()[0], set: (v) => { if (v >= 10) push(); else stand(); }, say: () => (pushed ? `${fallen()} tiles have fallen` : 'It stands') }],
  });
  stage.handle({
    at: () => [foot(BREAK + 1) - THICK / 2, GROUND + 42], way: 'sideways',
    // Either near enough or clearly too far: nothing between, where a real tile might or might not fall.
    to: (x) => slide(x + THICK / 2 - LEFT - BREAK * PITCH),
    axes: [{ label: 'Move tile 5 away from tile 4', min: 0, max: 50, step: 50, get: () => extra, set: (v) => slide(v), say: () => (extra ? 'Too far to be reached' : 'Near enough') }],
  });
  function slide(v) {
    const next = v > 24 ? 50 : 0;
    if (next === extra) return;
    stand(); // tiles are moved while they stand
    extra = next;
  }
  stage.buttons([['Stand them up', stand]]);
  // Let go before the first tile reached the second: it falls back. First in the list, so that the place to hold it goes back too.
  stage.again.unshift(() => { if (!pushed && !stage.held && lean) { lean = 0; draw(); } });
  const finish = () => { push(); while (!over) advance(3); run.rest(); stage.update(); };
  return {
    checks: { all: () => over && front === COUNT, stuck: () => over && front === BREAK, still: () => !pushed && !extra },
    solve: { all: () => { stand(); extra = 0; finish(); }, stuck: () => { stand(); extra = 50; finish(); }, still: () => { stand(); extra = 0; stage.update(); } },
  };
});
