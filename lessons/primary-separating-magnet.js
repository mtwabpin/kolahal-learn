// Seven things on a table and a magnet on a rope. What is iron or steel jumps up to it when it comes near, and hangs there. The rest stays.
visual('primary-separating-magnet', (stage) => {
  const TABLE = 232, NEAR = 44, HALF = 44, SLOT = 27;
  const fill = (color, part) => `fill:color-mix(in srgb, var(--${color}) ${part}%, var(--card))`;
  // high: how tall it is. Each is drawn from its top middle down, as it hangs.
  const can = (n) => (g) => {
    g.add('path', { d: 'M-15 6V44Q0 51 15 44V6', style: fill('muted', 34) });
    g.add('ellipse', { cx: 0, cy: 6, rx: 15, ry: 5, style: fill('muted', 16) });
    g.add('path', { d: 'M-15 17Q0 24 15 17V33Q0 40 -15 33Z', class: 'b', style: fill('warn', 40) });
    g.add('text', { x: 0, y: 34, class: 'middle strong', style: 'stroke:none' }, n);
  };
  const THINGS = [
    { name: 'Nail', of: 'iron', iron: true, x: 30, high: 46, make: (g) => { g.add('path', { d: 'M-8 2H8M0 2V38L0 46', style: 'stroke:var(--text);stroke-width:5' }); } },
    { name: 'Stick', of: 'wood', x: 78, high: 46, make: (g) => { g.add('rect', { x: -7, y: 0, width: 14, height: 46, rx: 4, class: 'b', style: fill('warn', 60) }); g.add('path', { d: 'M-2 8V36M3 14V40', class: 'b' }); } },
    { name: 'Can 1', of: 'aluminum', x: 130, high: 48, make: can(1) },
    { name: 'Can 2', of: 'steel', iron: true, x: 182, high: 48, make: can(2) },
    { name: 'Wire', of: 'copper', x: 234, high: 34, make: (g) => { for (const r of [16, 11.5, 7]) g.add('circle', { cx: 0, cy: 17, r, class: 'c', style: 'stroke-width:3' }); } },
    { name: 'Clip', of: 'steel', iron: true, x: 284, high: 44, make: (g) => { g.add('path', { d: 'M-4 12V32A5 5 0 0 0 6 32V7A7 7 0 0 0 -9 7V34A10 10 0 0 0 11 34V14', style: 'stroke:var(--text);stroke-width:3' }); } },
    { name: 'Button', of: 'plastic', x: 330, high: 30, make: (g) => { g.add('circle', { cx: 0, cy: 15, r: 15, class: 'a', style: fill('info', 45) }); for (const [x, y] of [[-4, 11], [4, 11], [-4, 19], [4, 19]]) g.add('circle', { cx: x, cy: y, r: 2, style: 'fill:var(--card);stroke:none' }); } },
  ];
  let at, state, last;
  const reset = () => { at = [180, 60]; last = -1; state = THINGS.map(() => ({ tried: false, place: null, t: 0 })); };
  reset();

  const svg = stage.svg(360, 290, 'A magnet over a table with seven things');
  svg.add('path', { d: `M4 ${TABLE}H356`, style: 'stroke:var(--text);stroke-width:3' });
  const labels = THINGS.map((t, i) => svg.add('text', { x: limit(t.x, 24, 334), y: TABLE + (i % 2 ? 42 : 22), class: 'middle strong' }));
  const rope = svg.add('path', { style: 'stroke-width:3' });
  const shapes = THINGS.map((t) => { const g = svg.group(); t.make(g); return g; });
  const magnet = svg.group();
  magnet.add('rect', { x: -HALF - 4, y: -26, width: 2 * HALF + 8, height: 26, rx: 5, class: 'c', style: `${fill('bad', 60)};stroke-width:2.5` });
  magnet.add('rect', { x: -HALF - 4, y: -7, width: 2 * HALF + 8, height: 7, style: 'fill:var(--text);stroke:none' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });

  /** Where it is now: on the table, on its way up, or at the magnet. */
  function spot(i) {
    const t = THINGS[i], s = state[i], down = [t.x, TABLE - t.high - 1];
    if (s.place === null) return down;
    const up = [at[0] + (s.place - 1) * SLOT, at[1]];
    return [0, 1].map((k) => down[k] + (up[k] - down[k]) * s.t * s.t);
  }
  function draw() {
    svg.set(rope, { d: `M180 -8L${at[0]} ${at[1] - 26}` });
    svg.set(magnet.root, { transform: `translate(${at[0]} ${at[1]})` });
    shapes.forEach((g, i) => { const [x, y] = spot(i); svg.set(g.root, { transform: `translate(${x} ${y})` }); });
    labels.forEach((l, i) => svg.set(l, { style: THINGS[i].iron ? 'fill:var(--bad)' : null }, state[i].tried ? THINGS[i].of : ''));
    for (const e of [halo, grip]) svg.set(e, { cx: at[0], cy: at[1] - 26 });
  }
  const motion = stage.motion((s) => {
    let some = false;
    for (const q of state) if (q.place !== null && q.t < 1) { q.t = Math.min(1, q.t + s * 5); some = true; }
    if (some) draw(); else motion.rest();
  }, { held: false });
  /** Moves the magnet. It comes down no farther than to what lies or hangs under it. */
  function move(x, y) {
    x = limit(x, 50, 310);
    const hangs = Math.max(0, ...THINGS.map((t, i) => (state[i].place !== null ? t.high : 0)));
    const lies = Math.max(0, ...THINGS.map((t, i) => (state[i].place === null && Math.abs(t.x - x) < HALF + 14 ? t.high : 0)));
    at = [x, limit(y, 34, TABLE - hangs - lies - 6)];
    for (const [i, t] of THINGS.entries()) {
      const s = state[i];
      // The pull reaches only so far. What hangs at the magnet is a magnet too for that time, so it counts from there.
      if (s.place !== null || Math.abs(t.x - x) > (t.iron ? HALF : 24) || TABLE - t.high - at[1] - hangs > NEAR) continue;
      if (!s.tried || last !== i) { s.tried = true; last = i; }
      if (!t.iron) continue;
      const taken = state.filter((q) => q.place !== null).map((q) => q.place);
      const wish = [0, 1, 2].filter((p) => !taken.includes(p)).sort((a, b) => Math.abs((a - 1) * SLOT + x - t.x) - Math.abs((b - 1) * SLOT + x - t.x))[0];
      Object.assign(s, { place: wish, t: stage.calm ? 1 : 0.02 });
      motion.go();
    }
  }
  stage.drawn(draw);
  stage.numbers(() => (last < 0 ? 'Bring the magnet close to a thing' : `${THINGS[last].name}: ${THINGS[last].of}. **${THINGS[last].iron ? 'It jumps to the magnet' : 'It stays'}**`));
  stage.handle({
    at: () => [at[0], at[1] - 26], to: (x, y) => move(x, y + 26),
    axes: [
      { label: 'The magnet, across', min: 50, max: 310, step: 8, get: () => at[0], set: (v) => move(v, at[1]), say: (v) => say(v, 0) },
      { label: 'The magnet, down', min: 34, max: 186, step: 8, get: () => at[1], set: (v) => move(at[0], v), say: (v) => say(v, 0) },
    ],
  });
  stage.buttons([['Start again', reset]]);
  const visit = (...list) => () => { for (const i of list) { move(THINGS[i].x, 60); move(THINGS[i].x, 186); } move(180, 60); stage.update(); };
  const fly = (...list) => async (film) => { for (const i of list) await film.set(0, limit(THINGS[i].x, 50, 310), 150); await film.set(0, 180, 66); };
  return {
    checks: { nail: () => state[0].place !== null, cans: () => state[3].place !== null && state[2].tried, rest: () => state.every((s) => s.tried) },
    solve: { nail: visit(0), cans: visit(2, 3), rest: visit(1, 2, 3, 4, 5, 6, 0) },
    film: { nail: fly(0), cans: fly(2, 3), rest: fly(1, 5, 4, 6) },
  };
});
