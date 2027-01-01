// Why a membrane has two layers: the finger turns the lower row of molecules until no tail touches water. Then it takes an oxygen
// molecule, a sugar or an ion to the other side, and only some get through the tails.
visual('chemistry-turn-the-lower-row', (stage) => {
  const UP = 102, MID = 172, ARM = 22, TAIL = 40, ZONE = [86, 212], GATE = 278.75, SPACE = 22.5;
  const KINDS = [{ name: 'O₂' }, { name: 'Glucose' }, { name: 'Na⁺' }];
  // turned: 0 with the lower heads up, 1 with them down. p: the thing that wants in.
  let turned = 0, kind = 0, p = [160, 40];
  const ROW = Array.from({ length: 16 }, (_, i) => 20 + i * SPACE).filter((x) => Math.abs(x - GATE) > 30 && x < 350);

  function turn(y) { turned = limit((y - MID + ARM) / (2 * ARM), 0, 1); if (turned > 0.94) turned = 1; if (turned < 0.04) turned = 0; }
  /** The thing goes to (x, y), if what is in the way lets it. */
  function take(x, y) {
    x = limit(x, 60, 336);
    y = limit(y, 24, 274);
    const inside = p[1] > (ZONE[0] + ZONE[1]) / 2, gate = kind === 2 && Math.abs(x - GATE) < 15, through = p[1] > ZONE[0] + 14 && p[1] < ZONE[1] - 14;
    if (kind === 2 && through) { p = [GATE, y]; return; } // in the channel
    if (kind && !gate) {
      // Against the heads it gives a little, and then no more.
      if (!inside && y > ZONE[0] - 14) y = Math.min(ZONE[0] - 4, ZONE[0] - 14 + (y - ZONE[0] + 14) * 0.15);
      if (inside && y < ZONE[1] + 14) y = Math.max(ZONE[1] + 4, ZONE[1] + 14 - (ZONE[1] + 14 - y) * 0.15);
    }
    if (gate && y > ZONE[0] && y < ZONE[1]) x = GATE;
    p = [x, y];
  }
  const start = () => { p = [160, 40]; };

  const svg = stage.svg(360, 300, 'Two rows of molecules between the water outside a cell and the water inside');
  svg.add('rect', { x: 0, y: 0, width: 360, height: 104, rx: 12, class: 'a plain', style: 'fill:var(--info);fill-opacity:.13' });
  const below = svg.add('rect', { x: 0, width: 360, rx: 12, class: 'a plain', style: 'fill:var(--info);fill-opacity:.13' });
  svg.add('text', { x: 8, y: 20, class: 'a' }, 'water outside');
  svg.add('text', { x: 8, y: 290, class: 'a' }, 'water in the cell');
  const rows = svg.group();
  // The channel: a protein with a way through it.
  for (const s of [-1, 1]) svg.add('path', { d: `M${GATE + s * 11} ${ZONE[0] + 4}q${s * 15} -8 ${s * 14} 26v68q${s * 1} 34 ${s * -14} 26q${s * 7} -60 0 -120Z`, class: 'd area bold' });
  svg.add('text', { x: GATE, y: 78, class: 'd middle' }, 'channel');
  const handle = svg.group(), thing = svg.group();
  /** A molecule of the membrane: its head at (x, y), its two tails toward the angle w. */
  function lipid(x, y, w) {
    const q = (d, s) => `${round(x + Math.cos(w) * d - Math.sin(w) * s, 1)} ${round(y + Math.sin(w) * d + Math.cos(w) * s, 1)}`;
    for (const s of [-4, 4]) rows.add('path', { d: `M${q(6, s)}Q${q(14, s + 3)} ${q(22, s)}T${q(TAIL, s)}`, class: 'b bold' });
    rows.add('circle', { cx: x, cy: y, r: 8.5, class: 'c dot' });
  }
  const head = () => [ROW[0], MID - ARM * Math.cos(Math.PI * turned)];
  function draw() {
    if (!stage.held && kind && p[1] > ZONE[0] - 14 && p[1] < ZONE[1] + 14 && Math.abs(p[0] - GATE) > 1) p = [p[0], p[1] < MID - 20 ? ZONE[0] - 18 : ZONE[1] + 18];
    rows.clear();
    const w = Math.PI * turned;
    for (const x of ROW) lipid(x, UP, Math.PI / 2);
    for (const x of ROW) lipid(x, MID - ARM * Math.cos(w), Math.PI / 2 + w);
    svg.set(below, { y: 158 + 34 * turned, height: 140 - 34 * turned });
    handle.clear();
    const [hx, hy] = head();
    handle.add('circle', { cx: hx, cy: hy, r: 15, class: 'e halo' });
    handle.add('circle', { cx: hx, cy: hy, r: 9, class: 'e grip' });
    thing.clear();
    const [x, y] = p, ball = (dx, dy, r, c) => thing.add('circle', { cx: x + dx, cy: y + dy, r, class: `${c} dot` });
    thing.add('circle', { cx: x, cy: y, r: 22, class: 'e halo' });
    if (kind === 0) { ball(-6, 0, 8.5, 'a'); ball(6, 0, 8.5, 'a'); }
    if (kind === 1) {
      thing.add('path', { d: `M${[0, 1, 2, 3, 4, 5].map((k) => `${x + 13 * Math.cos(k * Math.PI / 3)} ${y + 13 * Math.sin(k * Math.PI / 3)}`).join('L')}Z`, class: 'd dot' });
      for (const k of [0, 1, 2, 3, 4]) ball(17 * Math.cos(k * 1.26), 17 * Math.sin(k * 1.26), 4, 'a');
    }
    if (kind === 2) {
      // Water molecules turn their oxygen to it. In the channel the protein takes their place.
      if (y < ZONE[0] + 6 || y > ZONE[1] - 6) for (const k of [0, 1, 2, 3, 4]) ball(16 * Math.cos(k * 1.26 - 1.57), 16 * Math.sin(k * 1.26 - 1.57), 5.5, 'a');
      ball(0, 0, 9, 'f');
      thing.add('text', { x, y: y + 5, class: 'on middle' }, '+');
    }
  }
  stage.drawn(draw);
  stage.handle({ at: head, to: (x, y) => turn(y), way: 'upright', axes: [{ label: 'Turn the lower row', min: 0, max: 1, step: 0.1, get: () => turned, set: (v) => turn(MID - ARM + v * 2 * ARM), say: (v) => `${say(v * 180, 0)} degrees` }] });
  stage.handle({
    at: () => p, to: take,
    axes: [
      { label: 'Sideways', min: 60, max: 336, step: 12, get: () => p[0], set: (v) => take(v, p[1]) },
      { label: 'Into the cell', min: 24, max: 274, step: 25, get: () => p[1], set: (v) => take(p[0], v), say: () => (p[1] > ZONE[1] ? 'inside' : p[1] < ZONE[0] ? 'outside' : 'in the membrane') },
    ],
  });
  stage.numbers(() => {
    const wet = Math.round(ROW.length * (1 - turned)), where = p[1] > ZONE[1] ? 'inside' : p[1] < ZONE[0] ? 'outside' : 'in the membrane';
    return `${wet ? `Molecules with wet [b:tails]: **${wet}**` : 'All [b:tails] are dry'} | ${KINDS[kind].name}: ${where}`;
  });
  stage.choice({ label: 'What wants in', options: KINDS.map((k) => k.name), get: () => kind, set: (v) => { kind = v; start(); } });
  const go = (k, x) => () => { turned = 1; kind = k; p = [x, 244]; stage.update(); };
  return {
    checks: { turn: () => turned === 1 && !stage.held, gas: () => turned === 1 && kind === 0 && p[1] > ZONE[1] + 8 && !stage.held, ion: () => turned === 1 && kind === 2 && p[1] > ZONE[1] + 8 && !stage.held },
    solve: { turn: () => { turned = 1; stage.update(); }, gas: go(0, 160), ion: go(2, GATE) },
    film: {
      turn: async (film) => { await film.move(head(), [ROW[0], MID + ARM], 1.4); await film.wait(0.4); },
      gas: async (film) => { await film.move(p, [160, 246], 1.5); },
      ion: async (film) => { await film.set(2, 2); await film.move(p, [160, 190], 0.9); await film.move(p, [GATE, 52], 0.7); await film.move(p, [GATE, 250], 1.3); },
    },
  };
});
