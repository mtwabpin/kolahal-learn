// A reflex: a finger brings the hand to a flame, and the signals run, in slow motion. One turns round in the spinal cord and
// pulls the hand back, the other goes on to the brain and gets there too late. A nerve can be blocked at three places.
visual('biology-reflex-race', (stage) => {
  // In milliseconds after the touch: 1 m to the spinal cord at 20 m/s, 5 ms to pass it on, 0.5 m back at 50 m/s; 0.4 m more to the
  // brain, and what the brain needs.
  const CORD = 50, SENT = 55, PULL = 65, BRAIN = 70, KNOWN = 220, END = 300, SLOW = 60;
  const REST = [186, 164], FLAME = [250, 204], BACK = [176, 142];
  let hand = [...REST], time = null, block = 0, locked = false;
  const pulls = () => block !== 1 && block !== 3, feels = () => block !== 1 && block !== 2;
  const over = () => time !== null && time >= END;

  const W = 360, H = 306, SHOULDER = [96, 128], UPPER = 92, LOWER = 98, SPINE = 64;
  const svg = stage.svg(W, H, 'A person from the side, with an arm, the spinal cord and the brain, and a candle. Two bars show the time');
  const skin = 'fill:color-mix(in srgb, var(--muted) 26%, var(--card));stroke:none';
  svg.add('path', { d: `M52 ${H}V132Q50 104 66 100V78H100V100Q124 106 124 136V${H}Z`, style: skin });
  svg.add('path', { d: 'M46 52A38 38 0 0 1 122 50L130 66Q131 70 124 70V82Q123 92 110 92H70Q46 88 46 52Z', style: skin });
  const brain = svg.add('path', { d: 'M54 52Q52 24 82 21Q114 20 114 46Q114 60 100 60H82Q78 72 66 70Q54 66 54 52Z', class: 'e bold' });
  svg.add('path', { d: 'M68 34Q78 30 80 40T94 44M92 28Q98 34 106 34M62 52Q72 48 78 54', class: 'e', style: 'stroke-opacity:.6' });
  svg.add('path', { d: `M${SPINE} 70V${H - 4}`, class: 'f', style: 'stroke-width:9;stroke-opacity:.45' });
  svg.add('text', { x: SPINE + 10, y: 278 }, 'spinal');
  svg.add('text', { x: SPINE + 10, y: 294 }, 'cord');
  // The candle.
  svg.add('path', { d: `M244 236H274V${H - 2}H244Z`, class: 'b area' });
  svg.add('path', { d: 'M259 236V228', style: 'stroke:var(--text);stroke-width:2' });
  const arm = svg.add('path', { style: 'stroke:color-mix(in srgb, var(--muted) 40%, var(--card));stroke-width:30' }), muscle = svg.add('ellipse', { class: 'c area' });
  svg.add('path', { d: 'M259 192Q271 212 268 221A9.5 9.5 0 0 1 250 221Q247 212 259 192Z', class: 'b solid plain' });
  const nerves = { sense: svg.add('path', { class: 'a', style: 'stroke-width:2;stroke-opacity:.55' }), motor: svg.add('path', { class: 'c', style: 'stroke-width:2;stroke-opacity:.55' }), up: svg.add('path', { class: 'a', style: 'stroke-width:2;stroke-opacity:.55' }) };
  const runs = { sense: svg.add('path', { class: 'a', style: 'stroke-width:4.5' }), motor: svg.add('path', { class: 'c', style: 'stroke-width:4.5' }), up: svg.add('path', { class: 'a', style: 'stroke-width:4.5' }) };
  const spots = ['A', 'B', 'C'].map((name) => { const g = svg.group(); return { g, disc: g.add('circle', { cx: 0, cy: 0, r: 10, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' }), text: g.add('text', { x: 0, y: 4.5, class: 'middle', style: 'stroke:none;font-weight:600;fill:var(--text)' }, name) }; });
  const halo = svg.add('circle', { r: 14, class: 'halo' }), grip = svg.add('circle', { r: 8, class: 'grip' });
  // The clock: a bar for the hand and one for the brain.
  const LEFT = 150, WIDE = 200, x = (t) => LEFT + t / END * WIDE;
  const rows = [['c', 'the hand pulls back', 30], ['e', 'the brain knows', 78]].map(([c, words, y]) => {
    svg.add('path', { d: `M${LEFT} ${y}H${LEFT + WIDE}`, class: 'grid', style: 'stroke-width:8' });
    return { bar: svg.add('path', { class: c, style: 'stroke-width:8' }), text: svg.add('text', { x: LEFT - 4, y: y - 12, style: 'fill:var(--text)' }), words, y };
  });
  for (const t of [0, 100, 200, 300]) svg.add('text', { x: t === 300 ? x(t) + 4 : x(t), y: 104, class: t === 300 ? 'end' : 'middle' }, t === 300 ? '300 ms' : t);

  /** The place a part of the way (0 to 1) along a list of points, and the way up to there. */
  function along(list, part) {
    const l = list.slice(1).map((p, i) => Math.hypot(p[0] - list[i][0], p[1] - list[i][1]));
    let left = l.reduce((a, b) => a + b, 0) * limit(part, 0, 1);
    const way = [list[0]];
    for (let i = 0; i < l.length; i++) {
      if (left <= l[i]) { const k = left / l[i]; way.push([0, 1].map((n) => list[i][n] + (list[i + 1][n] - list[i][n]) * k)); break; }
      left -= l[i];
      way.push(list[i + 1]);
    }
    return way;
  }
  const path = (list) => list.map((p, i) => `${i ? 'L' : 'M'}${round(p[0], 1)} ${round(p[1], 1)}`).join('');
  function draw() {
    // The arm bends at the elbow so that the hand is where it should be.
    const [sx, sy] = SHOULDER, d = limit(Math.hypot(hand[0] - sx, hand[1] - sy), 30, UPPER + LOWER - 1), a = Math.atan2(hand[1] - sy, hand[0] - sx);
    const b = Math.acos((UPPER ** 2 + d ** 2 - LOWER ** 2) / (2 * UPPER * d)), ax = a + b, elbow = [sx + UPPER * Math.cos(ax), sy + UPPER * Math.sin(ax)];
    const lower = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]), off = (p, angle, by) => [p[0] - Math.sin(angle) * by, p[1] + Math.cos(angle) * by];
    svg.set(arm, { d: path([SHOULDER, elbow, hand]) });
    const pulled = time !== null && time >= PULL && pulls(), mid = [sx + 50 * Math.cos(ax), sy + 50 * Math.sin(ax)], on = off(mid, ax, -5);
    svg.set(muscle, { cx: on[0], cy: on[1], rx: pulled ? 21 : 26, ry: pulled ? 11 : 7, transform: `rotate(${round(ax * 180 / Math.PI)} ${round(on[0])} ${round(on[1])})` });
    const ways = {
      sense: [hand, off(elbow, (ax + lower) / 2, 7), off(SHOULDER, ax, 8), [SPINE, 133]],
      motor: [[SPINE, 114], off(SHOULDER, ax, -7), on], up: [[SPINE, 133], [SPINE, 66]],
    };
    const parts = time === null ? { sense: 0, motor: 0, up: 0 } : { sense: time / CORD, motor: (time - SENT) / (PULL - SENT), up: (time - CORD) / (BRAIN - CORD) };
    // A blocked nerve lets the signal come as far as the block.
    const A = 0.3, B = 0.62, C = 0.42;
    if (block === 1) Object.assign(parts, { sense: Math.min(parts.sense, A), motor: 0, up: 0 });
    if (block === 2) parts.up = Math.min(parts.up, B);
    if (block === 3) parts.motor = Math.min(parts.motor, C);
    for (const k of ['sense', 'motor', 'up']) {
      svg.set(nerves[k], { d: path(ways[k]) });
      svg.show(runs[k], parts[k] > 0);
      if (parts[k] > 0) svg.set(runs[k], { d: path(along(ways[k], parts[k])) });
    }
    [along(ways.sense, A), along(ways.up, B), along(ways.motor, C)].forEach((w, i) => {
      const p = w.at(-1), { g, disc, text } = spots[i], shut = block === i + 1;
      svg.set(g.root, { transform: `translate(${round(p[0])} ${round(p[1])})` });
      disc.style.fill = shut ? 'var(--text)' : 'var(--card)';
      text.style.fill = shut ? 'var(--card)' : 'var(--text)';
    });
    const knows = time !== null && feels() ? limit((time - BRAIN) / (KNOWN - BRAIN), 0, 1) : 0;
    brain.style.fill = `color-mix(in srgb, var(--accent) ${round(knows * 75, 0)}%, var(--card))`;
    [[PULL, pulls()], [KNOWN, feels()]].forEach(([when, comes], i) => {
      const { bar, text, words, y } = rows[i], t = time === null ? 0 : comes ? Math.min(time, when) : 0;
      svg.show(bar, t > 0);
      svg.set(bar, { d: `M${LEFT} ${y}H${x(t)}` });
      svg.set(text, {}, comes ? (time !== null && time >= when ? `${words}: ${when} ms` : `${words}: …`) : over() ? `${words}: never` : `${words}: …`);
    });
    for (const e of [halo, grip]) svg.set(e, { cx: hand[0], cy: hand[1] });
  }
  /** The clock goes on: the hand is pulled back after the signal has come to the muscle. */
  function pass(ms) {
    time = Math.min(END, time + ms);
    if (pulls() && time > PULL) { const k = limit((time - PULL) / 45, 0, 1); hand = [0, 1].map((i) => FLAME[i] + (BACK[i] - FLAME[i]) * k * (2 - k)); }
  }
  const run = stage.motion((s) => { pass(s * SLOW); if (over()) { run.rest(); stage.update(); } else draw(); }, { go: false, held: false });
  const put = (x_, y_) => {
    if (locked) return;
    if (over()) time = null;
    const d = Math.hypot(x_ - SHOULDER[0], y_ - SHOULDER[1]), k = Math.min(1, (UPPER + LOWER - 4) / d);
    hand = [limit(SHOULDER[0] + (x_ - SHOULDER[0]) * k, 140, 300), limit(SHOULDER[1] + (y_ - SHOULDER[1]) * k, 122, 290)];
    if (Math.hypot(hand[0] - FLAME[0], hand[1] - FLAME[1]) > 17) return;
    // Touched: from here on the body does it, until the finger has let go.
    [hand, time, locked] = [[...FLAME], 0, true];
    if (stage.calm) pass(END); else run.go();
  };
  const fresh = () => { run.rest(); [hand, time, locked] = [[...REST], null, false]; };
  stage.drawn(draw);
  stage.again.push(() => { if (locked && over() && !stage.held) locked = false; });
  stage.numbers(() => (time === null ? 'Bring the hand to the flame' : !over() ? 'In slow motion' : `The hand ${pulls() ? '**pulls back**' : '**stays**'} | The person ${feels() ? '**feels it**' : '**feels nothing**'}`));
  stage.handle({
    at: () => hand, to: put,
    axes: [{ label: 'The hand, to the flame', min: 0, max: 1, step: 0.1, get: () => 0, set: (v) => put(...[0, 1].map((i) => REST[i] + (FLAME[i] - REST[i]) * v)), say: (v) => (v ? 'nearer to the flame' : 'away from the flame') }],
  });
  stage.choice({ label: 'Where a nerve is blocked', options: ['No block', 'A', 'B', 'C'], get: () => block, set: (i) => { block = i; fresh(); } });
  const go = (b) => () => { run.rest(); block = b; time = 0; hand = [...FLAME]; pass(END); stage.update(); };
  const film = (b) => async (film_) => { if (b) await film_.set(1, b); await film_.move(REST, FLAME, 0.8); await film_.wait(4.6); };
  return {
    checks: { touch: () => over() && block === 0, silent: () => over() && block === 2, stays: () => over() && block === 3 },
    solve: { touch: go(0), silent: go(2), stays: go(3) },
    film: { touch: film(0), silent: film(2), stays: film(3) },
  };
});
