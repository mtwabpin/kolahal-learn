// Speed and equilibrium: molecules of two gases in a box. When a blue pair meets a yellow one they may swap partners,
// and two mixed pairs may swap back. A finger pushes the wall in, and a curve shows how much is mixed.
visual('chemistry-there-and-back', (stage) => {
  const COUNT = 120, W = 360, H = 316, L = 8, T = 8, WIDE = 330, TALL = 166, REACH = 7, LOOK = 5, SPAN = 20;
  // How fast the molecules go in units a second, and how often a meeting of two unlike pairs changes them.
  const HEAT = [{ speed: 80, change: 0.024 }, { speed: 115, change: 0.15 }], BACK = 2 / 9;
  let hot = 0, wide = 1, all, time, trace, last = [], events, run, before = null, half = null, halfBefore = null, from = 0;
  const g = stage.canvas(W, H, 'Molecules in a box, and a curve of how many are mixed pairs');

  const mixed = () => all.filter((m) => m.kind === 2).length;
  /** All as two gases (0), or all as mixed pairs (1). kind: 0 blue pair, 1 yellow pair, 2 mixed. */
  function begin(k) {
    if (trace?.length > 1) last = trace;
    if (half) halfBefore = half;
    [from, time, trace, events, half] = [k, 0, [], [], null];
    // Whether it was hot and crowded all the time since the start.
    run = { hot: hot === 1, crowded: wide <= 0.56 };
    all = Array.from({ length: COUNT }, (_, i) => {
      const a = Math.random() * TAU, v = 0.6 + Math.random() * 0.8;
      return { kind: k ? 2 : i % 2, x: L + 8 + ((i * 0.618034) % 1) * (WIDE * wide - 16), y: T + 8 + (i + 0.5) / COUNT * (TALL - 16), vx: Math.cos(a) * v, vy: Math.sin(a) * v, turn: Math.random() * TAU };
    });
  }
  function step(s) {
    const right = L + WIDE * wide, { speed, change } = HEAT[hot];
    time += s;
    if (!hot) run.hot = false;
    if (wide > 0.56) run.crowded = false;
    for (const m of all) {
      m.x += m.vx * speed * s;
      m.y += m.vy * speed * s;
      m.turn += s * 2;
      if ((m.x < L + 6 && m.vx < 0) || (m.x > right - 6 && m.vx > 0)) m.vx = -m.vx;
      if ((m.y < T + 6 && m.vy < 0) || (m.y > T + TALL - 6 && m.vy > 0)) m.vy = -m.vy;
      m.x = limit(m.x, L + 6, right - 6);
    }
    for (let i = 0; i < COUNT; i++) {
      const p = all[i];
      for (let k = i + 1; k < COUNT; k++) {
        const q = all[k], dx = q.x - p.x, dy = q.y - p.y;
        if (dx > REACH || dx < -REACH || dx * dx + dy * dy > REACH * REACH) continue;
        // Only while they come closer, so that one meeting counts once.
        if (dx * (q.vx - p.vx) + dy * (q.vy - p.vy) >= 0) continue;
        [p.vx, p.vy, q.vx, q.vy] = [q.vx, q.vy, p.vx, p.vy];
        if (p.kind + q.kind === 1 && Math.random() < change) { p.kind = q.kind = 2; events.push([time, 1]); }
        else if (p.kind === 2 && q.kind === 2 && Math.random() < change * BACK) { p.kind = 0; q.kind = 1; events.push([time, 0]); }
      }
    }
    while (events.length && events[0][0] < time - LOOK) events.shift();
    if (!trace.length || time - trace.at(-1)[0] >= 0.25) trace.push([time, mixed() / COUNT]);
    if (trace.length > SPAN * 4 + 2) trace.shift();
    if (from === 0 && !half && mixed() >= COUNT / 2) half = { time, ...run };
  }
  const there = () => events.filter(([, way]) => way).length, back = () => events.length - there();
  const even = () => time > LOOK && Math.min(there(), back()) >= 4 && Math.abs(there() - back()) <= 0.15 * (there() + back());

  // The colors and the font are asked for when the theme or a control changed, not for each picture: that takes longer than all the balls.
  let look;
  const looks = () => { look = { colors: ['a', 'b', 'e', 'text', 'muted', 'line', 'card'].map((n) => stage.color(n)), font: `13px ${getComputedStyle(document.body).fontFamily}` }; };
  function draw() {
    g.clearRect(0, 0, W, H);
    const [a, b, e, text, muted, line, card] = look.colors;
    const right = L + WIDE * wide;
    g.globalAlpha = 0.09;
    g.fillStyle = a;
    g.beginPath(); g.roundRect(L, T, WIDE * wide, TALL, 8); g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = muted; g.lineWidth = 1.5; g.stroke();
    for (const [first, color] of [[0, a], [1, b]]) {
      g.fillStyle = color;
      g.beginPath();
      for (const m of all) {
        const dx = Math.cos(m.turn) * 3.2, dy = Math.sin(m.turn) * 3.2;
        const dot = (x, y) => { g.moveTo(x + 3.5, y); g.arc(x, y, 3.5, 0, TAU); };
        if (m.kind === first || m.kind === 2) dot(m.x + (first && m.kind === 2 ? -dx : dx), m.y + (first && m.kind === 2 ? -dy : dy));
        if (m.kind === first) dot(m.x - dx, m.y - dy);
      }
      g.fill();
    }
    // The wall that moves, and its grip.
    g.strokeStyle = text; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(right, T + 2); g.lineTo(right, T + TALL - 2); g.stroke();
    g.fillStyle = e; g.strokeStyle = card; g.lineWidth = 3;
    g.beginPath(); g.arc(right, T + TALL / 2, 10, 0, TAU); g.fill(); g.stroke();
    // The curve below: how much is mixed pairs, now and in the run before.
    const [x0, x1, y0, y1] = [42, W - 10, H - 20, 204], start = Math.max(0, time - SPAN);
    const X = (t) => x0 + (t - start) / SPAN * (x1 - x0), Y = (v) => y0 - v * (y0 - y1);
    g.font = look.font;
    g.lineWidth = 1;
    for (const v of [0, 0.5, 1]) {
      g.strokeStyle = v ? line : muted;
      g.beginPath(); g.moveTo(x0, Y(v)); g.lineTo(x1, Y(v)); g.stroke();
      g.fillStyle = muted; g.textAlign = 'right'; g.fillText(`${v * 100}%`, x0 - 5, Y(v) + 4);
    }
    g.textAlign = 'right'; g.fillText('time', x1, y0 + 15);
    g.textAlign = 'left'; g.fillText('mixed pairs', x0, y1 - 8);
    const curve = (list, color, width, dash, shift) => {
      if (list.length < 2) return;
      g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round'; g.setLineDash(dash);
      g.beginPath(); list.forEach(([t, v], i) => (i ? g.lineTo(X(t - shift), Y(v)) : g.moveTo(X(t - shift), Y(v)))); g.stroke(); g.setLineDash([]);
    };
    if (start === 0 && last.length) curve(last, muted, 1.5, [3, 4], last[0][0]);
    curve(trace, e, 2.5, [], 0);
  }
  begin(0);
  stage.drawn(() => { looks(); draw(); });
  let sum = 0;
  const motion = stage.motion((s) => {
    step(s);
    sum += s;
    // The numbers a few times a second, the picture each time.
    if (sum > 0.25) { sum = 0; stage.update(); } else draw();
  }, { held: false });
  stage.numbers(() => [`Last ${LOOK} seconds: **${there()}** mixed, **${back()}** went back`,
    half ? `half were mixed after **${say(half.time, 1)} s**${halfBefore ? `, before: ${say(halfBefore.time, 1)} s` : ''}` : null].filter(Boolean).join(' | '));
  const squeeze = (v) => { wide = limit(v, 0.5, 1); for (const m of all) m.x = Math.min(m.x, L + WIDE * wide - 6); };
  stage.handle({
    at: () => [L + WIDE * wide, T + TALL / 2], way: 'sideways', to: (x) => squeeze((x - L) / WIDE),
    axes: [{ label: 'Width of the box', min: 0.5, max: 1, step: 0.05, get: () => wide, set: squeeze, say: (v) => `${say(v * 100, 0)}%` }],
  });
  stage.choice({ label: 'How warm', options: ['Cold', 'Hot'], get: () => hot, set: (i) => { hot = i; motion.go(); } });
  stage.buttons([['From two gases', () => { begin(0); motion.go(); }], ['From mixed pairs', () => { begin(1); motion.go(); }]]);
  const checks = { even: () => hot === 1 && even(), crowded: () => !!half && half.hot && half.crowded, other: () => from === 1 && hot === 1 && even() };
  /** Runs it without waiting until something is so. */
  const go = (start, width, until) => () => {
    [hot, wide] = [1, width];
    begin(start);
    for (let i = 0; i < 12000 && !until(); i++) step(1 / 60);
    stage.update();
  };
  return { checks, solve: { even: go(0, 1, checks.even), crowded: go(0, 0.5, checks.crowded), other: go(1, 1, checks.other) } };
});
