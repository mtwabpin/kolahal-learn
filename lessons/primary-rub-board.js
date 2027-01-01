// A board that a finger lifts at one end, with three equal blocks on it. Each has another sole, and slides when the board is too steep for it.
// A block slides when the slope of the board, its height over its length on the ground, is more than the grip of sole and board.
visual('primary-rub-board', (stage) => {
  const W = 360, H = 272, X0 = 26, Y0 = 232, LONG = 276, STEEP = 70, WIDE = 56;
  const BOARDS = [['Smooth board', [0.2, 0.4, 0.8]], ['Rough paper', [0.36, 0.7, 1.1]]];
  const blocks = [{ name: 'plastic', color: 'a', from: 66 }, { name: 'cloth', color: 'b', from: 134 }, { name: 'rubber', color: 'c', from: 202 }];
  blocks.forEach((b, i) => Object.assign(b, { slides: false, at: b.from, rest: 5 + i * (WIDE + 4), speed: 0 }));
  // How high the end of the board is, in centimeters. The board is 100 cm long.
  let high = 0, board = 0;
  const angle = () => Math.asin(high / 100), grip = (i) => BOARDS[board][1][i];

  const svg = stage.svg(W, H, 'A board with three blocks on it: one with plastic under it, one with cloth, one with rubber. A finger lifts the end of the board');
  svg.add('path', { d: `M6 ${Y0 + 7}H${W - 6}`, class: 'f bold' });
  const arc = svg.add('path', { class: 'f dashed' }), rise = svg.add('path', { class: 'e dashed' }), tall = svg.add('text', { class: 'e strong middle' });
  const tilt = svg.group();
  tilt.add('rect', { x: -6, y: 0, width: LONG + 6, height: 7, rx: 2, class: 'f solid' });
  const paper = tilt.add('path', { d: `M0 -2${Array.from({ length: 68 }, (_, i) => `L${(i + 1) * 4} ${i % 2 ? -2 : -5}`).join('')}`, class: 'f bold' });
  tilt.add('path', { d: 'M-2 0V-14', class: 'f heavy' });
  for (const b of blocks) {
    b.g = tilt.group();
    b.g.add('rect', { x: 0, y: -38, width: WIDE, height: 32, rx: 4, style: 'fill:var(--card)' });
    b.g.add('rect', { x: 0, y: -38, width: WIDE, height: 32, rx: 4, class: `${b.color} area bold` });
    b.g.add('rect', { x: 0, y: -7, width: WIDE, height: 7, rx: 1, class: `${b.color} solid` });
    b.g.add('text', { x: WIDE / 2, y: -17, class: 'middle strong', style: 'font-size:14px' }, b.name);
  }
  const grips = [svg.add('circle', { r: 20, class: 'e halo' }), svg.add('circle', { r: 12, class: 'e grip' })];
  const end = (l = LONG + 14, up = -3) => { const a = angle(); return [X0 + l * Math.cos(a) + up * Math.sin(a), Y0 - l * Math.sin(a) + up * Math.cos(a) + 7]; };

  function draw() {
    const [x, y] = end();
    svg.set(tilt.root, { transform: `translate(${X0} ${Y0}) rotate(${round(-angle() * 360 / TAU, 2)})` });
    svg.show(paper, board === 1);
    for (const b of blocks) svg.set(b.g.root, { transform: `translate(${round(b.at, 1)} ${board ? -3 : 0})` });
    for (const g of grips) svg.set(g, { cx: x, cy: y });
    // The way the end can still go.
    const a = Math.asin(STEEP / 100), r = LONG + 14;
    svg.set(arc, { d: high < STEEP - 8 ? `M${x} ${y}A${r} ${r} 0 0 0 ${round(X0 + r * Math.cos(a), 1)} ${round(Y0 - r * Math.sin(a), 1)}` : '' });
    svg.set(rise, { d: y + 24 < Y0 ? `M${x} ${y + 24}V${Y0 + 4}` : '' });
    svg.set(tall, { x, y: Y0 + 34 }, `${high} cm`);
  }
  const motion = stage.motion((s) => {
    let busy = false;
    blocks.forEach((b, i) => {
      const to = b.slides ? b.rest : b.from;
      if (b.at === to) { b.speed = 0; return; }
      busy = true;
      // Downhill it gets faster, as on a real board. Back up it is put by a hand.
      b.speed = b.slides ? b.speed + Math.max(60, 700 * (Math.sin(angle()) - 0.7 * grip(i) * Math.cos(angle()))) * s : 260;
      b.at = b.slides ? Math.max(to, b.at - b.speed * s) : Math.min(to, b.at + b.speed * s);
    });
    if (!busy) motion.rest();
    draw();
  }, { go: false, held: false });
  function look() {
    blocks.forEach((b, i) => {
      if (high <= 2) b.slides = false;
      else if (Math.tan(angle()) > grip(i)) b.slides = true;
      if (stage.calm) b.at = b.slides ? b.rest : b.from;
    });
    if (!stage.calm) motion.go();
  }
  const lift = (cm) => { const n = limit(Math.round(cm), 0, STEEP); if (n !== high) { high = n; look(); } };
  const lay = (i) => { board = i; for (const b of blocks) b.slides = false; look(); };
  stage.drawn(draw);
  const holds = () => { const on = blocks.filter((b) => !b.slides).map((b) => b.name); return on.length === 3 ? 'All three hold' : on.length ? `Still ${on.length > 1 ? 'hold' : 'holds'}: ${on.join(', ')}` : 'All three slid down'; };
  stage.numbers(holds);
  stage.handle({
    at: () => end(), to: (x, y) => lift(100 * Math.sin(limit(Math.atan2(Y0 - y, Math.max(x - X0, 1)), 0, 1))),
    axes: [{ label: 'Height of the end of the board', min: 0, max: STEEP, step: 1, get: () => high, set: lift, say: (v) => `${v} cm` }],
  });
  stage.choice({ label: 'What lies under the blocks', options: BOARDS.map(([name]) => name), get: () => board, set: lay });
  const set = (i, ...cm) => () => { lay(i); cm.forEach(lift); stage.update(); };
  return {
    checks: {
      first: () => blocks[0].slides,
      rubber: () => blocks[1].slides && !blocks[2].slides,
      paper: () => board === 1 && high >= 25 && blocks.every((b) => !b.slides),
    },
    solve: { first: set(0, 0, 24), rubber: set(0, 48), paper: set(1, 0, 28) },
    film: { paper: async (film) => { await film.set(0, 0); await film.wait(0.5); await film.set(1, 1); await film.wait(0.5); await film.set(0, 28); await film.wait(0.8); } },
  };
});
