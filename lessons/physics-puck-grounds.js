// Newton's first law: one push for three pucks, on sand, on ice and on a cushion of air. A mark each half second shows how each goes on.
visual('physics-puck-grounds', (stage) => {
  // What slows each puck down, in m/s². The third has nothing that does.
  const GROUNDS = [['Sand', 4], ['Ice', 0.5], ['Air cushion', 0]], LENGTH = 12, FASTEST = 6, BEAT = 0.5;
  const speed = (slows, v, t) => Math.max(0, v - slows * t);
  const way = (slows, v, t) => { const until = slows ? Math.min(t, v / slows) : t; return v * until - slows * until * until / 2; };

  const W = 360, H = 240, START = 80, END = W - 62, M = (END - START) / LENGTH, REST = START - 25, BACK = 43, lane = (i) => 40 + i * 80;
  // aim is the push while the bar is pulled back. pushed is the push that was given, and t the time since then.
  let aim = 0, pushed = 0, t = 0;
  const end = () => LENGTH / pushed, ended = () => pushed > 0 && t >= end();

  const svg = stage.svg(W, H, 'Three lanes from above, each with a puck: sand, ice and a cushion of air. A bar at the left pushes all three');
  const arrow = (x, y, to) => {
    const l = Math.abs(to - x), h = Math.min(9, l * 0.6) * Math.sign(to - x);
    return l < 1 ? '' : `M${x} ${y}H${to}M${to - h} ${y - Math.abs(h) * 0.6}L${to} ${y}L${to - h} ${y + Math.abs(h) * 0.6}`;
  };
  const lanes = GROUNDS.map(([name], i) => {
    const y = lane(i);
    svg.add('rect', { x: 1, y: y - 36, width: W - 2, height: 72, rx: 12, class: `${'bfa'[i]} area plain`, style: 'fill-opacity:.12' });
    // Grains of sand, scratches in the ice, holes that blow air.
    for (let k = 0; k < 44; k++) {
      const px = 10 + (k * 0.618034 % 1) * (W - 20), py = y - 28 + (k * 0.754878 % 1) * 56;
      if (i === 0) svg.add('circle', { cx: px, cy: py, r: 1.3, class: 'b solid plain', style: 'fill-opacity:.6' });
      if (i === 1 && k < 9) svg.add('path', { d: `M${px - 12} ${py + 3}l24 -6`, class: 'grid' });
    }
    if (i === 2) for (let px = 16; px < W; px += 20) for (const dy of [-22, 0, 22]) svg.add('circle', { cx: px, cy: y + dy, r: 1.5, class: 'grid' });
    svg.add('text', { x: START - 10, y: y - 20, class: 'strong' }, name);
    return { y, marks: svg.group(), value: svg.add('text', { x: W - 10, y: y - 20, class: 'a strong end' }), puck: svg.add('circle', { cy: y, r: 11, class: 'e dot' }),
      goes: svg.add('path', { class: 'a bold' }), slows: svg.add('path', { class: 'c bold' }) };
  });
  // The line where the run ends, below the values.
  for (const i of [0, 1, 2]) svg.add('line', { x1: END, x2: END, y1: lane(i) - 12, y2: lane(i) + 32, class: 'f dashed' });
  const bar = svg.add('line', { y1: 10, y2: H - 10, class: 'f heavy' });
  const grip = svg.add('circle', { cy: lane(1), r: 8, class: 'e grip' }), halo = svg.add('circle', { cy: lane(1), r: 14, class: 'e halo' });
  const barAt = () => REST - aim / FASTEST * BACK;

  const motion = stage.motion((s) => {
    t = Math.min(t + s, end());
    if (ended()) motion.rest();
    stage.update();
  }, { go: false });
  function push(v) {
    [aim, pushed, t] = [0, v, 0];
    // Without animations: the picture at the end of the run.
    if (stage.calm) t = end(); else motion.go();
  }
  function draw() {
    // The finger let go of the bar.
    if (aim && !stage.held) push(aim);
    svg.set(bar, { x1: barAt(), x2: barAt() });
    for (const e of [grip, halo]) svg.set(e, { cx: barAt() });
    lanes.forEach(({ y, marks, value, puck, goes, slows }, i) => {
      const by = GROUNDS[i][1], x = START + way(by, pushed, t) * M, v = pushed ? speed(by, pushed, t) : 0;
      svg.set(puck, { cx: x });
      svg.set(goes, { d: arrow(x, y, x + (aim || v) * 8), class: aim ? 'a bold dashed' : 'a bold' });
      // It is slowed down only while it moves.
      svg.set(slows, { d: v > 0 ? arrow(x - 12, y, x - 12 - by * 7) : '' });
      svg.set(value, {}, aim ? `${say(aim)} m/s` : pushed ? (v ? `${say(v, 1)} m/s` : 'stands still') : '');
      marks.clear();
      if (pushed) for (let k = 0; k * BEAT <= t + 1e-9; k++) {
        const at = way(by, pushed, k * BEAT);
        if (k && at === way(by, pushed, (k - 1) * BEAT)) break;
        marks.add('line', { x1: START + at * M, x2: START + at * M, y1: y + 17, y2: y + 29, class: 'e bold' });
      }
    });
  }
  stage.drawn(draw);
  stage.numbers(() => (aim ? 'Let go to push' : pushed ? `Time: ${say(t, 1)} s | One mark each half second` : 'Pull the bar back to the left'));
  stage.handle({
    at: () => [barAt(), lane(1)], way: 'sideways',
    to: (x) => { motion.rest(); [pushed, t] = [0, 0]; aim = snap(limit((REST - x) / BACK * FASTEST, 0, FASTEST), 0.5); if (aim) aim = Math.max(aim, 1); },
    axes: [{ label: 'Push all three pucks, in m/s', min: 1, max: FASTEST, step: 0.5, get: () => pushed || 1, set: push, say: (v) => `${say(v)} m/s` }],
  });
  const solve = (v) => () => { push(v); t = end(); motion.rest(); stage.update(); };
  return {
    checks: {
      run: () => ended(),
      ice: () => ended() && speed(GROUNDS[1][1], pushed, t) === 0,
      sand: () => ended() && way(GROUNDS[0][1], pushed, t) > 3,
    },
    solve: { run: solve(4), ice: solve(2), sand: solve(6) },
  };
});
