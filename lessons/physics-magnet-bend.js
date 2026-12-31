// A particle flies into a magnetic field, which bends its way into a circle, back to the wall it came from. A finger pulls its speed. The
// force is always across the way, so it never makes the particle faster or slower.
visual('physics-magnet-bend', (stage) => {
  const W = 360, H = 300, WALL = 46, SLOT = 150, CM = 5, PULL = 60, GOAL = 21, ROOM = 1;
  const KINDS = [{ name: '¹H⁺', mass: 1, sign: 1 }, { name: '²H⁺', mass: 2, sign: 1 }, { name: '¹H⁻', mass: 1, sign: -1 }];
  let speed = 2, field = 1, kind = 0, along = 1 / 3, left = 0; // million m/s, tenths of a tesla (plus is into the picture), part of the half circle
  /** The radius in cm: m·v / (q·B) for a proton of 1.67 · 10⁻²⁷ kg and 1.6 · 10⁻¹⁹ C. */
  const radius = () => 10.44 * KINDS[kind].mass * speed / Math.abs(field);
  const half = () => Math.PI * radius() / 100 / speed; // microseconds
  const up = () => Math.sign(field) * KINDS[kind].sign; // which way it is bent
  const lands = () => (field ? up() * 2 * radius() : Infinity);

  const svg = stage.svg(W, H, 'A particle that flies out of a wall into a magnetic field and is bent back to the wall');
  const cut = svg.add('clipPath', { id: 'magnet-bend' });
  cut.append(svg.add('rect', { x: WALL, y: 0, width: W - WALL, height: H }));
  const signs = svg.add('path', { class: 'f', style: 'stroke-opacity:.6' }), inside = svg.group({ 'clip-path': 'url(#magnet-bend)' });
  svg.add('path', { d: `M${WALL} 2V${SLOT - 8}M${WALL} ${SLOT + 8}V${H - 2}`, class: 'f heavy' });
  for (const s of [-1, 1]) {
    svg.add('path', { d: `M${WALL} ${SLOT + s * (GOAL - ROOM) * CM}V${SLOT + s * (GOAL + ROOM) * CM}`, class: 'd', style: 'stroke-width:11;stroke-linecap:butt' });
    for (const cm of [10, 20]) svg.add('text', { x: WALL - 11, y: SLOT + s * cm * CM + 4, class: 'end' }, cm);
  }
  svg.add('text', { x: WALL - 11, y: SLOT + 4, class: 'end' }, '0 cm');
  const way = inside.add('path', { class: 'b bold' }), hit = svg.add('circle', { r: 6, cx: WALL, class: 'b dot' });
  const force = svg.arrow('c heavy'), ball = svg.add('circle', { r: 11, class: 'b dot' }), charge = svg.add('path', { style: 'stroke:var(--card);stroke-width:2' });
  const arrow = svg.arrow('a heavy'), halo = svg.add('circle', { cy: SLOT, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: SLOT, r: 8, class: 'a grip' });

  function draw() {
    let d = '';
    const s = 2 + Math.abs(field) * 1.2;
    for (let x = WALL + 24; x < W; x += 40) for (let y = 30; y < H; y += 40) {
      if (field > 0) d += `M${x - s} ${y - s}l${2 * s} ${2 * s}M${x - s} ${y + s}l${2 * s} ${-2 * s}`;
      if (field < 0) d += `M${x - s} ${y}a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0M${x} ${y}h.1`;
    }
    svg.set(signs, { d });
    const r = field ? radius() * CM : 0, u = up(), end = SLOT - u * 2 * r;
    svg.set(way, { d: field ? `M${WALL} ${SLOT}A${r} ${r} 0 0 ${u > 0 ? 0 : 1} ${WALL} ${end}` : `M${WALL} ${SLOT}H${W}` });
    svg.show(hit, field && end > 0 && end < H);
    svg.set(hit, { cy: end });
    // Where the particle is: at a part of the half circle, and near its start on a large one, so that it can be seen.
    const turn = field ? along * Math.min(Math.PI, 330 / r) : 0, x = field ? WALL + r * Math.sin(turn) : WALL + along * 300, y = SLOT - u * r * (1 - Math.cos(turn));
    const seen = x < W - 8 && y > 8 && y < H - 8;
    for (const e of [ball, charge]) svg.show(e, seen);
    svg.set(ball, { cx: x, cy: y, r: KINDS[kind].mass > 1 ? 13 : 10 });
    svg.set(charge, { d: `M${x - 4} ${y}h8${KINDS[kind].sign > 0 ? `M${x} ${y - 4}v8` : ''}` });
    const l = field && seen ? Math.min(26 + speed * Math.abs(field) * 8, 74) : 0;
    force.to(x, y, x - Math.sin(turn) * l, y - u * Math.cos(turn) * l);
    arrow.to(WALL, SLOT, WALL + speed * PULL - 8, SLOT);
    for (const e of [halo, grip]) svg.set(e, { cx: WALL + speed * PULL });
  }
  // It flies its way twice after each change, then waits where the force can be seen.
  const fly = stage.motion((s) => {
    const before = along;
    along += s / limit((field ? half() : 0.2) * 5, 0.5, 4);
    if (along >= 1) { along %= 1; left--; }
    if (left <= 0 && before < 1 / 3 && along >= 1 / 3) { along = 1 / 3; fly.rest(); }
    draw();
  }, { go: false });
  const changed = () => { if (!stage.calm) { left = 2; fly.go(); } };
  stage.drawn(draw);
  stage.numbers(() => `[a:Speed] ${say(speed)} million m/s | ${field ? `Radius ≈ ${radius().toFixed(1)} cm | half a turn ≈ ${half().toFixed(2)} µs` : 'No field: it flies straight on'}`);
  const pull = (v) => { speed = limit(snap(v, 0.05), 0.5, 3); changed(); };
  stage.handle({ at: () => [WALL + speed * PULL, SLOT], way: 'sideways', to: (x) => pull((x - WALL) / PULL), axes: [{ label: 'The speed', min: 0.5, max: 3, step: 0.05, get: () => speed, set: pull, say: (v) => `${say(v)} million meters a second` }] });
  stage.stepper({ label: 'Field', min: -3, max: 3, get: () => field, set: (n) => { field = n; changed(); }, say: (n) => (n ? `${n > 0 ? '×' : '⊙'} ${Math.abs(n) / 10} T` : '0 T') });
  stage.choice({ label: 'The particle', options: KINDS.map((k) => k.name), get: () => kind, set: (k) => { kind = k; changed(); } });
  const set = (v, b, k) => () => { [speed, field, kind] = [v, b, k]; stage.update(); }, hits = (cm) => !stage.held && Math.abs(lands() - cm) <= ROOM;
  return {
    checks: { upper: () => hits(GOAL), lower: () => hits(-GOAL), heavy: () => kind === 1 && speed >= 0.9 && hits(GOAL) },
    solve: { upper: set(1, 1, 0), lower: set(1, -1, 0), heavy: set(1, 2, 1) },
  };
});
