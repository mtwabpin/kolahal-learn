// Momentum: two carts roll toward each other and stick together or spring apart. The arrows below add up their momentum, before and after.
visual('physics-carts-collide', (stage) => {
  const MOST = 4, m = [2, 1], v = [3, -1], AT = [75, 285], HALF = 24, MEET = 1.2;
  let spring = 0, time = null, hit = false; // time runs during a drive. hit: it is over, and the carts are shown after it
  const sum = (w) => m[0] * w[0] + m[1] * w[1], energy = (w) => (m[0] * w[0] ** 2 + m[1] * w[1] ** 2) / 2;
  /** The velocities after the hit: one for both, or each turned around as seen from the common one. */
  function after() {
    const both = sum(v) / (m[0] + m[1]);
    return spring ? v.map((u) => 2 * both - u) : [both, both];
  }
  const near = (a, b) => Math.abs(a - b) < 1e-9;

  const W = 360, H = 270, TRACK = 104, N = 14, K = 13, MID = 180;
  const svg = stage.svg(W, H, 'Two carts on a track with arrows for their velocities, and below them the arrows of their momentum');
  svg.add('line', { x1: 4, x2: W - 4, y1: TRACK, y2: TRACK, class: 'axis' });
  const cut = svg.add('clipPath', { id: 'carts-track' });
  cut.append(svg.add('rect', { x: 2, y: 0, width: W - 4, height: TRACK + 2 }));
  const inside = svg.group({ 'clip-path': 'url(#carts-track)' });
  const carts = ['a', 'b'].map((c, i) => {
    const g = inside.group();
    for (const x of [-14, 14]) g.add('circle', { cx: x, cy: TRACK - 7, r: 6, class: 'f dot' });
    const body = g.add('rect', { x: -HALF, width: HALF * 2, rx: 5, class: `${c} solid` }), kg = g.add('text', { x: 0, y: TRACK - 18, class: 'middle on' });
    return { g, body, kg, arrow: svg.arrow(`${c} heavy`), words: svg.add('text', { y: 16, class: `${c} strong middle` }), halo: svg.add('circle', { cy: 38, r: 14, class: `${c} halo` }), grip: svg.add('circle', { cy: 38, r: 8, class: `${c} grip` }) };
  });
  const rows = [140, 212].map((y) => ({
    y, words: svg.add('text', { x: MID, y, class: 'middle' }), from: svg.add('line', { x1: MID, x2: MID, y1: y + 8, y2: y + 46, class: 'grid' }),
    parts: [svg.arrow('a heavy'), svg.arrow('b heavy')], all: svg.arrow('e heavy'),
  }));

  function row(r, name, w) {
    const p = m.map((k, i) => k * w[i] * K), y = r.y;
    svg.set(r.words, {}, `${name}: ${say(sum(w), 1)} kg·m/s together`);
    r.parts[0].to(MID, y + 14, MID + p[0], y + 14);
    r.parts[1].to(MID + p[0], y + 26, MID + p[0] + p[1], y + 26);
    r.all.to(MID, y + 40, MID + p[0] + p[1], y + 40);
  }
  function draw() {
    const w = after(), gone = hit || (time !== null && time > MEET), now = gone ? w : v;
    // On the way the carts are as fast as it takes to meet after a little more than a second, whatever their speeds are.
    const gap = AT[1] - AT[0] - 2 * HALF, rate = gap / ((v[0] - v[1]) || 1), u = time ?? (hit ? MEET : 0), first = Math.min(u, MEET) / MEET, then = hit ? 0.25 : Math.max(0, u - MEET) / MEET;
    const x = AT.map((a, i) => a + v[i] * rate * first + w[i] * rate * then);
    carts.forEach((c, i) => {
      const high = 14 + m[i] * 8;
      svg.set(c.g.root, { transform: `translate(${round(x[i])} 0)` });
      svg.set(c.body, { y: TRACK - 11 - high, height: high });
      svg.set(c.kg, {}, `${m[i]} kg`);
      const still = time === null && !hit, tip = AT[i] + v[i] * N;
      svg.show(c.halo, still);
      svg.show(c.grip, still);
      for (const e of [c.halo, c.grip]) svg.set(e, { cx: tip });
      // Before the drive over the cart's place, after it over the cart.
      const long = now[i] * N, cx = still ? AT[i] : limit(x[i], 6 - Math.min(0, long), W - 6 - Math.max(0, long)), close = !still && Math.abs(x[1] - x[0]) < 90;
      c.arrow.to(cx, 38, cx + long, 38);
      // The point to pull is the end of the arrow.
      if (still) c.arrow.head.style.display = 'none';
      svg.set(c.words, { x: limit(close ? cx + (i ? 24 : -24) : cx, i ? 60 : 30, i ? W - 30 : W - 90), y: 16 }, `${say(now[i], 1)} m/s`);
    });
    row(rows[0], 'momentum before', v);
    if (hit) row(rows[1], 'momentum after', w);
    else { svg.set(rows[1].words, {}, 'momentum after: let them roll'); for (const a of [...rows[1].parts, rows[1].all]) a.show(false); }
  }
  const drive = stage.motion((s) => { time += s; if (time >= MEET * 1.9) { time = null; hit = true; drive.rest(); } stage.update(); }, { go: false });
  const back = () => { drive.rest(); [time, hit] = [null, false]; };
  stage.drawn(draw);
  stage.numbers(() => `Energy of motion: ${say(energy(v), 1)} J${hit ? `, then ${say(energy(after()), 1)} J` : ''}`);
  v.forEach((_, i) => {
    const [min, max] = i ? [-MOST, 0] : [0, MOST], set = (n) => { v[i] = limit(Math.round(n), min, max); back(); };
    stage.handle({
      at: () => [AT[i] + v[i] * N, 38], way: 'sideways', to: (x) => set((x - AT[i]) / N),
      axes: [{ label: i ? 'Velocity of the right cart' : 'Velocity of the left cart', min, max, step: 1, get: () => v[i], set, say: (n) => `${say(n)} m/s` }],
    });
  });
  stage.buttons([[() => (hit ? 'Back to the start' : 'Let them roll'), () => {
    if (hit || time !== null) return back();
    if (v[0] === v[1]) return;
    if (stage.calm) hit = true; else { time = 0; drive.go(); }
  }]]);
  stage.choice({ label: 'What happens when they meet', options: ['They stick', 'They spring apart'], get: () => spring, set: (i) => { spring = i; back(); } });
  ['a', 'b'].forEach((color, i) => stage.stepper({ label: i ? 'Right cart' : 'Left cart', color, min: 1, max: 3, get: () => m[i], set: (n) => { m[i] = n; back(); }, say: (n) => `${n} kg` }));
  const put = (kind, masses, speeds) => () => { drive.rest(); [spring, time, hit] = [kind, null, true]; masses.forEach((k, i) => { m[i] = k; v[i] = speeds[i]; }); stage.update(); };
  return {
    checks: {
      half: () => hit && !spring && v[1] === 0 && near(after()[0], v[0] / 2),
      still: () => hit && !spring && v[0] > 0 && near(after()[0], 0),
      swap: () => hit && spring === 1 && v[0] > 0 && v[1] === 0 && near(after()[0], 0),
      back: () => hit && spring === 1 && v[1] === 0 && after()[0] < -1e-9,
    },
    solve: { half: put(0, [2, 2], [4, 0]), still: put(0, [2, 1], [2, -4]), swap: put(1, [2, 2], [4, 0]), back: put(1, [1, 3], [4, 0]) },
  };
});
