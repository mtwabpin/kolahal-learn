// Temperature is motion: particles that hold on to each other, in a box with a thermometer that a finger pulls up and down.
visual('physics-cold-hot-swarm', (stage) => {
  const COUNT = 42, WIDE = 14, TALL = 14, LOW = -273, TOP = 200, STEP = 0.008;
  let t = -60;
  const state = () => (t < 0 ? 'solid' : t === 0 ? 'melting' : t < 100 ? 'liquid' : t === 100 ? 'boiling' : 'gas');
  /** The speed of a water particle, in m/s: the square root of the energy per particle. */
  const speed = () => Math.sqrt(3 * 8.314 * (t - LOW) / 0.018);
  /** The same temperature for the particles of the drawing, which hold on to each other in a simpler way than water does. */
  const warmth = () => {
    const part = (from, to, a, b) => a + (b - a) * (t - from) / (to - from);
    return t <= 0 ? part(LOW, 0, 0, 0.3) : t <= 100 ? part(0, 100, 0.4, 0.46) : part(100, TOP, 0.9, 1.5);
  };
  // Two particles push each other away when they are close, and pull a little when they are not quite so close.
  const at = Array.from({ length: COUNT }, (_, i) => {
    const row = Math.floor(i / 9), k = i % 9;
    return { x: 1.9 + k * 1.12 + (row % 2) * 0.56, y: 0.7 + row * 0.97, u: Math.sin(i * 7.3) * 0.4, v: Math.cos(i * 4.1) * 0.4, a: 0, b: 0 };
  });
  function forces() {
    for (const p of at) {
      p.a = 0;
      p.b = t > 100 ? -0.06 : -0.25; // their weight. More than it should be below 100 °C, so that a liquid gathers at the bottom soon
      for (const [d, key, sign] of [[p.x, 'a', 1], [WIDE - p.x, 'a', -1], [p.y, 'b', 1], [TALL - p.y, 'b', -1]]) if (d < 0.7) p[key] += sign * 60 * (0.7 - d);
    }
    for (let i = 0; i < COUNT; i++) for (let k = i + 1; k < COUNT; k++) {
      const p = at[i], q = at[k], x = p.x - q.x, y = p.y - q.y, r2 = Math.max(x * x + y * y, 0.7);
      if (r2 > 6.25) continue;
      const s = 1 / (r2 * r2 * r2), f = 24 * s * (2 * s - 1) / r2;
      p.a += f * x; p.b += f * y; q.a -= f * x; q.b -= f * y;
    }
  }
  function step() {
    for (const p of at) { p.u += p.a * STEP / 2; p.v += p.b * STEP / 2; p.x += p.u * STEP; p.y += p.v * STEP; }
    forces();
    let energy = 0;
    for (const p of at) { p.u += p.a * STEP / 2; p.v += p.b * STEP / 2; energy += p.u * p.u + p.v * p.v; }
    // The box warms or cools them little by little, until they move as fast as the thermometer says.
    const k = limit(Math.sqrt(1 + 0.02 * (warmth() / Math.max(energy / 2 / COUNT, 1e-4) - 1)), 0.996, 1.02);
    for (const p of at) { p.u *= k; p.v *= k; }
  }
  forces();

  const W = 360, H = 292, LEFT = 6, FLOOR = 280, ONE = 18.4, TUBE = 326, BOTTOM = 256, PER = 226 / (TOP - LOW);
  const Y = (v) => BOTTOM - (v - LOW) * PER;
  const svg = stage.svg(W, H, 'Particles in a box, and a thermometer');
  svg.add('rect', { x: LEFT, y: FLOOR - TALL * ONE, width: WIDE * ONE, height: TALL * ONE, rx: 10, class: 'f area', style: 'fill-opacity:.08' });
  const dots = at.map(() => svg.add('circle', { r: ONE * 0.5, class: 'a area bold', style: 'fill-opacity:.5' }));
  svg.add('rect', { x: TUBE - 6, y: Y(TOP) - 8, width: 12, height: BOTTOM - Y(TOP) + 14, rx: 6, class: 'f' });
  svg.add('circle', { cx: TUBE, cy: BOTTOM + 14, r: 12, class: 'c solid' });
  const mercury = svg.add('rect', { x: TUBE - 3, width: 6, class: 'c solid plain' });
  for (const v of [TOP, 100, 0, -100, LOW]) {
    svg.add('line', { x1: TUBE - 14, x2: TUBE - 7, y1: Y(v), y2: Y(v), class: 'axis' });
    svg.add('text', { x: TUBE - 19, y: Y(v) + 4, class: 'end' }, say(v));
  }
  const grip = svg.add('circle', { cx: TUBE, r: 8, class: 'c grip' }), halo = svg.add('circle', { cx: TUBE, r: 14, class: 'c halo' });
  function draw() {
    at.forEach((p, i) => svg.set(dots[i], { cx: LEFT + limit(p.x, 0.5, WIDE - 0.5) * ONE, cy: FLOOR - limit(p.y, 0.5, TALL - 0.5) * ONE }));
    svg.set(mercury, { y: Y(t), height: BOTTOM + 6 - Y(t) });
    for (const e of [grip, halo]) svg.set(e, { cy: Y(t) });
  }
  stage.motion((s) => { for (let k = Math.round(s * 480); k > 0; k--) step(); draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[c:${say(t)} °C] | **${state()}** | speed ${t === LOW ? '0' : `≈ ${say(Math.round(speed() / 10) * 10)}`} m/s`);
  const set = (v) => {
    const to = v < LOW + 5 ? LOW : limit(snap(v, 5), LOW, TOP);
    if (to === t) return;
    t = to;
    if (stage.calm) for (let k = 0; k < 7000; k++) step();
  };
  stage.handle({
    at: () => [TUBE, Y(t)], way: 'upright', to: (x, y) => set(LOW + (BOTTOM - y) / PER),
    axes: [{ label: 'Temperature', min: LOW, max: TOP, step: 1, get: () => t, set, say: (v) => `${say(v)} degrees Celsius` }],
  });
  const solve = (v) => () => { set(v); stage.update(); };
  return {
    checks: { melt: () => t >= 10 && t <= 90, boil: () => t >= 120, rest: () => t === LOW },
    solve: { melt: solve(40), boil: solve(180), rest: solve(LOW) },
  };
});
