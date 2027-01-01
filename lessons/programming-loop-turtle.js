// A loop: a turtle goes ahead and turns, again and again. A finger pulls at the second corner, which sets how far and how much.
visual('programming-loop-turtle', (stage) => {
  const W = 360, H = 292, MIDDLE = W / 2, CENTER = 184, ROUND = 200, MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px;white-space:pre';
  const LOW = 36, HIGH = 156, SHORT = 50, LONG = 140;
  let times = 3, turn = 60, want = 80, side = 80, ran = 9, clock = 0; // side is as long as wanted, or as fits. ran: how many lines have run, 3 for each time round

  const rad = (deg) => deg * Math.PI / 180;
  /** The longest side with which the figure stays inside the drawing: all corners are on a circle, side = 2 r sin(turn / 2). */
  const longest = (angle) => Math.min(LONG, Math.floor(ROUND * Math.sin(rad(angle) / 2) / 5) * 5);
  /** The corners after going ahead [count] times, y upward, from 0, 0 to the right. */
  function corners(count, length, angle) {
    const out = [[0, 0]];
    for (let i = 0; i < count; i++) out.push([out[i][0] + length * Math.cos(rad(i * angle)), out[i][1] + length * Math.sin(rad(i * angle))]);
    return out;
  }
  // The circle through all corners stays in the middle, so that nothing goes outside.
  const place = ([x, y], length = side, angle = turn) => [MIDDLE - length / 2 + x, CENTER + length / 2 / Math.tan(rad(angle / 2)) - y];
  const second = (length, angle) => place(corners(2, length, angle)[2], length, angle);
  const setTurn = (angle) => { turn = angle; side = Math.min(want, longest(angle)); };
  /** The length and the angle that bring the second corner nearest to a finger. */
  function nearest(x, y) {
    let best = Infinity;
    for (let angle = LOW; angle <= HIGH; angle += 3) for (let length = SHORT; length <= longest(angle); length += 5) {
      const [u, v] = second(length, angle), d = Math.hypot(u - x, v - y);
      if (d < best) [best, turn, side, want] = [d, angle, length, length];
    }
  }
  const whole = () => { ran = times * 3; run.rest(); };
  const closed = () => times * turn % 360 === 0;

  const svg = stage.svg(W, H, 'A program with a loop, and the figure that a turtle draws with it');
  const lines = svg.group();
  const ahead = svg.add('line', { class: 'b dashed' }), arc = svg.add('path', { class: 'b bold' });
  const plan = svg.add('polyline', { class: 'grid' }), trail = svg.add('polyline', { class: 'e heavy' });
  const angleName = svg.add('text', { class: 'b strong middle' });
  const turtle = svg.add('path', { d: 'M-8 -7L11 0L-8 7L-4 0Z', class: 'd dot' });
  const halo = svg.add('circle', { r: 14, class: 'halo' }), grip = svg.add('circle', { r: 8, class: 'grip' });

  function code(x, y, parts) {
    const text = lines.add('text', { x, y, style: MONO });
    for (const [words, color] of parts) {
      const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      span.textContent = words;
      if (color) { span.setAttribute('class', color); span.style.cssText = 'fill:var(--c);font-weight:700'; }
      text.append(span);
    }
  }
  function draw() {
    lines.clear();
    const lit = ran > 0 && ran < times * 3 ? (ran - 1) % 3 : -1;
    if (lit >= 0) lines.add('rect', { x: lit ? 32 : 6, y: 3 + lit * 22, width: lit ? 140 : 186, height: 22, rx: 6, class: 'e area' });
    code(12, 19, [['for i in range('], [`${times}`, 'a'], ['):']]);
    code(40, 41, [['forward('], [`${side}`, 'd'], [')']]);
    code(40, 63, [['left('], [`${turn}`, 'b'], [')']]);
    const all = corners(times, side, turn), gone = Math.floor((ran + 1) / 3), heading = Math.floor(ran / 3) * turn;
    const show = (points) => points.map((p) => place(p).map((v) => round(v, 1)).join()).join(' ');
    svg.set(plan, { points: show(all) });
    svg.set(trail, { points: show(all.slice(0, gone + 1)) });
    const [x1, y1] = place([side, 0]), [x2, y2] = second(side, turn), [tx, ty] = place(all[gone]), r = 26;
    svg.set(ahead, { x1, y1, x2: x1 + 52, y2: y1 });
    svg.set(arc, { d: `M${x1 + r} ${y1}A${r} ${r} 0 0 0 ${x1 + r * Math.cos(rad(turn))} ${y1 - r * Math.sin(rad(turn))}` });
    // Beside the arc, or for a small angle at the end of the dashed line, clear of the point to pull.
    const half = turn < 57 ? 0 : Math.min(turn / 2, 32), far = turn < 57 ? 74 : 48;
    svg.set(angleName, { x: x1 + far * Math.cos(rad(half)), y: y1 - far * Math.sin(rad(half)) + 6 }, `${turn}°`);
    svg.set(turtle, { transform: `translate(${tx} ${ty}) rotate(${-heading})` });
    for (const c of [halo, grip]) svg.set(c, { cx: x2, cy: y2 });
  }
  const run = stage.motion((s) => {
    clock += s;
    if (clock < 0.32) return;
    clock = 0;
    if (ran >= times * 3) run.rest(); else { ran++; stage.update(); }
  }, { go: false });
  stage.drawn(draw);
  stage.handle({
    at: () => second(side, turn), to: (x, y) => { nearest(x, y); whole(); },
    axes: [
      { label: 'How far', min: SHORT, max: LONG, step: 5, get: () => side, set: (v) => { want = v; setTurn(turn); whole(); } },
      { label: 'Angle', min: LOW, max: HIGH, step: 3, get: () => turn, set: (v) => { setTurn(v); whole(); }, say: (v) => `${v}°` },
    ],
  });
  stage.numbers(() => (ran < times * 3
    ? `Time ${Math.max(1, Math.ceil(ran / 3))} of ${times}`
    : `${times} × ${turn}° = ${times * turn}° in all | ${closed() ? '**back at the start**' : 'not back at the start'}`));
  stage.stepper({ label: 'How many times', color: 'a', min: 2, max: 12, get: () => times, set: (v) => { times = v; whole(); } });
  stage.slider({ label: 'Angle to turn', color: 'b', min: LOW, max: HIGH, step: 3, get: () => turn, set: (v) => { setTurn(v); whole(); }, say: (v) => `${v}°` });
  stage.buttons([['Run', () => { ran = 0; clock = 0; run.go(); }], ['Step', () => { run.rest(); ran = ran >= times * 3 ? 1 : ran + 1; }]]);
  const is2 = (n, angle) => times === n && turn === angle && ran === n * 3;
  const solve = (n, angle, length) => () => { [times, want] = [n, length]; setTurn(angle); whole(); stage.update(); };
  return {
    checks: { square: () => is2(4, 90), triangle: () => is2(3, 120), eight: () => is2(8, 45), star: () => is2(5, 144) },
    solve: { square: solve(4, 90, 130), triangle: solve(3, 120, 140), eight: solve(8, 45, 75), star: solve(5, 144, 140) },
  };
});
