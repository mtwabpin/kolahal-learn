// A ball meets a bat at a place that a finger chooses. The bat is pushed back and turned at once, and at one place both cancel out where the hands are.
visual('physics-sport-bat', (stage) => {
  const LONG = 0.84, MASS = 0.9, MID = 0.56, INERTIA = 0.049, HANDS = 0.1, BALL = 0.145, SPRING = 0.5; // m, kg, m from the knob, kg·m² about the center of mass, kg
  const COME = 25, TURN = 28, AXIS = 0.17; // m/s of the ball, rad/s of the swing around a point that far beyond the knob
  let at = 0.45;
  /** The blow: how hard, in N·s, and what it does to the speed of the bat at [x] meters from the knob. Away from the pitcher counts minus. */
  const blow = (a = at) => (1 + SPRING) * (COME + TURN * (a + AXIS)) / (1 / BALL + 1 / MASS + (a - MID) ** 2 / INERTIA);
  const jolt = (x, a = at) => -blow(a) * (1 / MASS + (a - MID) * (x - MID) / INERTIA);
  const leaves = (a = at) => blow(a) / BALL - COME, hands = (a = at) => jolt(HANDS, a);
  const MIN = 0.25, MAX = 0.83, STEP = 0.01, places = Array.from({ length: Math.round((MAX - MIN) / STEP) + 1 }, (_, i) => round(MIN + i * STEP, 2));
  const seen = new Set([0.43, 0.44, 0.45]);

  const W = 360, H = 328, X0 = 20, U = 384, Y = 112, px = (x) => X0 + x * U, KICK = 1.15;
  const svg = stage.svg(W, H, 'A bat from above with two hands at its thin end, and a ball that hits it. Below, two curves over the length of the bat');
  const half = (x) => (x < 0.02 ? 9 : x < 0.32 ? 5.5 : x < 0.56 ? 5.5 + (x - 0.32) / 0.24 * 7 : 12.5);
  const outline = (shift) => { const up = [], down = []; for (const x of [0, 0.02, 0.021, 0.16, 0.32, 0.4, 0.48, 0.56, 0.7, 0.82, LONG]) { const r = x === LONG ? 8 : half(x), y = Y + shift(x); up.push(`${round(px(x), 1)} ${round(y - r, 1)}`); down.unshift(`${round(px(x), 1)} ${round(y + r, 1)}`); } return `M${up.join('L')}L${down.join('L')}Z`; };
  const ghost = svg.add('path', { class: 'f dashed' }), bat = svg.add('path', { class: 'b area', style: 'fill-opacity:.55;stroke-linejoin:round' });
  const fists = [0.065, 0.14].map(() => svg.add('ellipse', { rx: 11, ry: 12, class: 'e solid', style: 'stroke:var(--card);stroke-width:1.5' }));
  const kick = svg.arrow('c heavy'), feel = svg.add('text', { x: px(HANDS) - 24, class: 'c strong' });
  const fly = svg.arrow('a heavy'), ball = svg.add('circle', { cy: Y - 34, r: 12, class: 'a solid' }), halo = svg.add('circle', { cy: Y - 34, r: 20, class: 'a halo' }), seam = svg.add('path', { style: 'stroke:var(--card);stroke-width:1.5' });
  const fast = svg.add('text', { class: 'a strong' });
  // Below: both curves, as far as they were tried.
  const ZERO = 276, V = 2.5, TOP = 184;
  svg.add('path', { d: `M${px(0)} ${ZERO}H${px(LONG)}`, class: 'axis' });
  const upright = svg.add('path', { class: 'grid' }), curves = ['a bold', 'c bold'].map((c) => svg.add('path', { class: c })), dots = ['a', 'c'].map((c) => svg.add('circle', { r: 5, class: `${c} dot` }));
  svg.add('text', { x: px(0), y: TOP + 30, class: 'a' }, 'the ball leaves');
  svg.add('text', { x: px(0), y: ZERO - 7, class: 'c' }, 'jolt at the hands');
  svg.add('text', { x: px(0), y: ZERO + 17, class: '' }, 'knob');
  svg.add('text', { x: px(LONG), y: ZERO + 17, class: 'end' }, 'tip');
  const line = (f) => { let d = '', on = false; for (const p of places) { if (!seen.has(p)) { on = false; continue; } d += `${on ? 'L' : 'M'}${round(px(p), 1)} ${round(ZERO - f(p) * V * (f === leaves ? 0.95 : 1), 1)}`; on = true; } return d; };
  function draw() {
    const x = px(at), h = hands(), out = leaves();
    svg.set(ghost, { d: outline(() => 0) });
    svg.set(bat, { d: outline((m) => -jolt(m) * KICK) });
    fists.forEach((f, i) => { const m = [0.065, 0.14][i]; svg.set(f, { cx: px(m), cy: round(Y - jolt(m) * KICK, 1) }); });
    const hy = Y - h * KICK;
    kick.to(px(HANDS), Y, px(HANDS), Math.abs(h) < 0.9 ? Y : Y - h * KICK - Math.sign(h) * 24, 10);
    svg.set(feel, { y: h < -0.9 ? Math.max(hy + 42, Y + 46) : Y + 32 }, Math.abs(h) < 0.9 ? 'no jolt' : h < 0 ? 'into the palms' : 'out of the hands');
    for (const e of [ball, halo]) svg.set(e, { cx: round(x, 1) });
    svg.set(seam, { d: `M${round(x - 7, 1)} ${Y - 42}q6 8 0 16M${round(x + 7, 1)} ${Y - 42}q-6 8 0 16` });
    fly.to(x, Y - 48, x, Y - 48 - Math.max(2, out) * 1.75);
    svg.set(fast, { x: round(x + 12, 1), y: 26, class: 'a strong' }, `${say(out, 0)} m/s`);
    if (x > 290) svg.set(fast, { x: round(x - 12, 1), class: 'a strong end' });
    svg.set(curves[0], { d: line(leaves) });
    svg.set(curves[1], { d: line(hands) });
    svg.set(dots[0], { cx: round(x, 1), cy: round(ZERO - out * V * 0.95, 1) });
    svg.set(dots[1], { cx: round(x, 1), cy: round(ZERO - h * V, 1) });
    svg.set(upright, { d: `M${round(x, 1)} ${TOP - 4}V${H - 6}` });
  }
  stage.drawn(draw);
  stage.numbers(() => `Hit **${say((LONG - at) * 100, 0)} cm** from the tip | [a:Ball leaves] at ${say(leaves(), 1)} m/s | [c:Hands] ${Math.abs(hands()) < 0.9 ? 'hardly pushed' : `pushed at ${say(Math.abs(hands()), 0)} m/s`}`);
  const set = (v) => {
    const now = limit(snap(v, STEP), MIN, MAX);
    for (const p of places) if (p >= Math.min(at, now) - 1e-9 && p <= Math.max(at, now) + 1e-9) seen.add(p);
    at = now;
  };
  stage.handle({ at: () => [px(at), Y - 34], way: 'sideways', to: (x) => set((x - X0) / U), axes: [{ label: 'Where the ball hits the bat', min: MIN, max: MAX, step: STEP, get: () => at, set, say: (v) => `${say((LONG - v) * 100, 0)} cm from the tip` }] });
  const put = (v) => () => { set(v); stage.update(); };
  return {
    checks: {
      calm: () => !stage.held && Math.abs(hands()) < 0.9,
      tip: () => !stage.held && at >= 0.81,
      handle: () => !stage.held && at <= 0.3,
    },
    solve: { calm: put(0.68), tip: put(0.83), handle: put(0.27) },
  };
});
