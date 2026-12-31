// Why a metal bends and conducts: a block of copper, silicon or diamond. A finger pushes its upper half sideways, and a
// battery pulls on its electrons.
visual('chemistry-metal-slip', (stage) => {
  // free: how many electrons are drawn that belong to no atom.
  const KINDS = [
    { name: 'Copper', symbol: '+', free: 20, current: 'strong' }, { name: 'Silicon', symbol: 'Si', free: 2, current: 'very weak' }, { name: 'Diamond', symbol: 'C', free: 0, current: 'none' },
  ];
  const STEP = 46, X = (c) => 74 + c * STEP, Y = (r) => 40 + r * 44, COLUMNS = 5, SNAP = 0.35, LEFT = 54, RIGHT = 278;
  let kind = 0, shift = 0, broken = false, battery = false;
  const metal = () => kind === 0, upper = (y) => y < Y(1.5);
  // Spread evenly without being in order. Each stays in its own half of the block.
  const between = (half) => (half ? [Y(2) - 18, Y(3) + 16] : [Y(0) - 16, Y(1) + 18]);
  const electrons = Array.from({ length: 20 }, (_, i) => { const [top, bottom] = between(i % 2); return { x: LEFT + (i * 0.56984 + 0.3) % 1 * (RIGHT - LEFT), y: top + (i * 0.75488 + 0.2) % 1 * (bottom - top), a: i * 2.4 }; });
  // The first two are the loose ones of silicon: they start between four atoms, where they can be seen.
  [[1.5, 0.5], [3.5, 2.5]].forEach(([c, r], i) => Object.assign(electrons[i], { x: X(c), y: Y(r) }));
  const reset = () => { [shift, broken] = [0, false]; };
  const push = (s) => { shift = limit(s, -1, 1); if (!metal() && Math.abs(shift) > SNAP) broken = true; };
  /** A metal comes to rest where its layers fit again. */
  const settle = () => { if (!stage.held) shift = metal() || broken ? Math.round(shift) : 0; };
  const lift = () => (broken ? -14 : 0);

  const svg = stage.svg(360, 262, 'A block of atoms with its electrons, a battery with a wire to both of its sides, and a point to push the upper half');
  const wire = svg.add('path', { d: `M${X(0) - 15} ${Y(3)}H30V236H${330}V${Y(3)}H${X(4) + 15}`, class: 'bold' });
  const bonds = svg.group(), atoms = svg.group(), sea = svg.group(), push2 = svg.arrow('e bold');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  svg.add('rect', { x: 66, y: 220, width: 72, height: 32, rx: 8, style: 'fill:var(--card);stroke:var(--muted)' });
  const poles = svg.add('text', { x: 102, y: 241, class: 'middle', style: 'fill:var(--text)' });
  svg.add('rect', { x: 170, y: 220, width: 136, height: 32, rx: 16, style: 'fill:var(--card);stroke:var(--muted)' });
  const meter = svg.add('text', { x: 238, y: 241, class: 'middle' });
  const place = (c, r) => [X(c) + (r < 2 ? shift * STEP : 0), Y(r) + (r < 2 ? lift() : 0)];
  function draw() {
    settle();
    for (const g of [bonds, atoms, sea]) g.clear();
    const { symbol, free, current } = KINDS[kind];
    if (!metal()) {
      const pair = (p, q) => {
        bonds.add('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: 'grid', style: 'stroke-width:8' });
        const m = [0, 1].map((k) => (p[k] + q[k]) / 2), along = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]);
        for (const by of [-4.5, 4.5]) bonds.add('circle', { cx: m[0] + (along ? 0 : by), cy: m[1] + (along ? by : 0), r: 4, class: 'a solid plain' });
      };
      for (let r = 0; r < 4; r++) for (let c = 0; c < COLUMNS; c++) {
        if (c < COLUMNS - 1) pair(place(c, r), place(c + 1, r));
        if (r < 3 && !(r === 1 && broken)) pair(place(c, r), place(c, r + 1));
      }
    }
    for (let r = 0; r < 4; r++) for (let c = 0; c < COLUMNS; c++) {
      const [x, y] = place(c, r);
      atoms.add('circle', { cx: x, cy: y, r: 14, class: metal() ? 'c solid plain' : 'f solid plain' });
      atoms.add('text', { x, y: y + 5, class: 'middle on' }, symbol);
    }
    for (const e of electrons.slice(0, free)) {
      const x = e.x + (upper(e.y) ? shift * STEP : 0), y = e.y + (upper(e.y) ? lift() : 0);
      // With the battery on, a tail shows which way they drift, also where nothing moves.
      if (battery) sea.add('line', { x1: x - 14, x2: x, y1: y, y2: y, class: 'a bold' });
      sea.add('circle', { cx: x, cy: y, r: metal() ? 5.5 : 7, class: 'a dot' });
    }
    const [x, y] = [X(4) + 42 + shift * STEP, Y(0.5) + lift()];
    push2.to(x - 24, y, x - 9, y, 8);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(wire, { class: battery ? 'a bold' : 'grid bold' });
    svg.set(poles, {}, battery ? '−  on  +' : '−  off  +');
    svg.set(meter, { class: battery && free ? 'a middle' : 'middle' }, `current: ${battery ? current : 'off'}`);
  }
  stage.drawn(draw);
  stage.motion((s) => {
    const free = KINDS[kind].free;
    if (!free) return;
    for (const e of electrons.slice(0, free)) {
      e.a += (Math.random() - 0.5) * 9 * s;
      const [top, bottom] = between(upper(e.y) ? 0 : 1);
      e.x += (Math.cos(e.a) * 34 + (battery ? 42 : 0)) * s;
      e.y += Math.sin(e.a) * 34 * s;
      if (e.y < top || e.y > bottom) { e.y = limit(e.y, top, bottom); e.a = -e.a; }
      // Out at one side and in at the other: the wire takes and gives as many.
      if (e.x > RIGHT) e.x = LEFT; else if (e.x < LEFT) e.x = RIGHT;
    }
    draw();
  }, { held: false });
  stage.handle({
    at: () => [X(4) + 42 + shift * STEP, Y(0.5) + lift()], way: 'sideways', to: (x) => push((x - X(4) - 42) / STEP),
    axes: [{ label: 'Push the upper half', min: -1, max: 1, step: 1, get: () => shift, set: push, say: (v) => `${say(v)} places` }],
  });
  stage.numbers(() => `**${KINDS[kind].name}** | ${metal() ? (shift ? 'slipped by one place, still whole' : 'electrons belong to all atoms') : broken ? 'broken: the pairs in between are torn' : 'each pair belongs to two atoms'}`);
  stage.choice({ label: 'What the block is made of', options: KINDS.map((k) => k.name), get: () => kind, set: (v) => { kind = v; reset(); } });
  stage.buttons([[() => (battery ? 'Battery off' : 'Battery on'), () => { battery = !battery; }], ['Whole block', reset]]);
  const go = (k, s, on) => () => { if (k !== kind) { kind = k; reset(); } if (s) push(s); battery = on; stage.update(); };
  return {
    checks: { slip: () => metal() && !stage.held && Math.abs(shift) === 1, snap: () => kind === 2 && broken, weak: () => kind === 1 && battery },
    solve: { slip: go(0, 1, false), snap: go(2, 1, false), weak: go(1, 0, true) },
  };
});
