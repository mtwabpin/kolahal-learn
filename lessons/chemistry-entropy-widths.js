// Why ice melts in a warm room and not in a cold one: the same heat leaves the room and goes into the ice. Drawn as an area
// with the temperature as its height, its width is the entropy. A finger pulls the room's temperature up and down.
visual('chemistry-entropy-widths', (stage) => {
  // For one mole of water: the heat in J, the temperature of the change in K, and how wide a J/K is drawn.
  const KINDS = [
    { q: 6010, at: 273.15, unit: 5.9, gets: ['ice', 'melts'], back: 'water freezes', first: 293 },
    { q: 40700, at: 373.15, unit: 1.15, gets: ['water', 'boils'], back: 'steam condenses', first: 440 },
  ];
  const COLD = 210, HOT = 450, W = 360, H = 306, X0 = 44, BASE = 264, TALL = 0.52;
  let kind = 0, room = KINDS[0].first;
  const k = () => KINDS[kind], gain = () => k().q / k().at, loss = () => k().q / room, both = () => gain() - loss();
  const level = () => Math.abs(room - k().at) < 0.8;
  const Y = (t) => BASE - t * TALL;

  const svg = stage.svg(W, H, 'Two rectangles of the same area, one for the heat that leaves the room, one for the heat that the water takes up');
  svg.add('line', { x1: X0, x2: X0, y1: BASE, y2: 18, class: 'axis' });
  for (const t of [100, 200, 300, 400]) { svg.add('line', { x1: X0 - 5, x2: X0, y1: Y(t), y2: Y(t), class: 'axis' }); svg.add('text', { x: X0 - 8, y: Y(t) + 4, class: 'end' }, t); }
  svg.add('text', { x: X0 - 8, y: BASE + 4, class: 'end' }, '0 K');
  const taken = svg.add('rect', { x: X0, rx: 2, class: 'a area bold' }), given = svg.add('rect', { x: X0, rx: 2, class: 'c area bold' });
  const extra = svg.add('rect', { y: BASE + 6, height: 9, rx: 3 }), sum = svg.add('text', { y: BASE + 32, class: 'strong' });
  const inTaken = svg.add('text', { x: X0 + 10, y: BASE - 14, class: 'a' }, '');
  svg.add('line', { x1: X0, x2: 350, y1: BASE, y2: BASE, class: 'axis' });
  const PX = 238, PY = 34, box = svg.add('rect', { x: PX, y: PY, width: 112, height: 88, rx: 8, class: 'f' }), dots = svg.group();
  const words = svg.add('text', { x: PX + 56, y: PY - 10, class: 'strong middle' });
  const lines = [0, 1, 2, 3].map((i) => svg.add('text', { x: PX, y: PY + 114 + i * 19, class: i < 2 ? 'a' : 'c' }));
  const grip = svg.add('circle', { r: 9, class: 'c grip' }), halo = svg.add('circle', { r: 15, class: 'c halo' });
  /** The molecules: in rows, close but in any order, or far apart. how: 0, 1, 2. A half is given when both are there. */
  function molecules(how, from, to) {
    const n = 7, rows = 5;
    if (how === 2) {
      for (const [x, y] of [[0.12, 0.2], [0.34, 0.75], [0.6, 0.3], [0.88, 0.65], [0.8, 0.12], [0.1, 0.62]]) if (x >= from && x < to) dots.add('circle', { cx: PX + x * 112, cy: PY + y * 88, r: 5, class: 'a solid plain' });
      return;
    }
    for (let i = 0; i < n * rows; i++) {
      const c = i % n, r = Math.floor(i / n), a = i * 2.4, off = how ? 4 : 0;
      if ((c + 0.5) / n < from || (c + 0.5) / n >= to) continue;
      dots.add('circle', { cx: PX + 11 + c * 15 + Math.cos(a) * off, cy: PY + 88 - 11 - r * (how ? 13 : 15) + Math.sin(a) * off - (how ? 3 : 0), r: 5, class: 'a solid plain' });
    }
  }
  const handX = () => X0 + Math.min(loss() * k().unit, 170) * 0.5;
  function draw() {
    const { at, unit, gets, back } = k(), a = gain() * unit, c = loss() * unit, t = both();
    svg.set(taken, { y: Y(at), height: at * TALL, width: a });
    svg.set(given, { y: Y(room), height: room * TALL, width: c });
    svg.set(extra, { x: X0 + Math.min(a, c), width: Math.abs(a - c), class: `${t > 0 ? 'd' : 'c'} solid plain` });
    svg.set(sum, { x: X0, class: `${level() ? '' : t > 0 ? 'd' : 'c'} strong` }, level() ? 'together 0' : `together ${t > 0 ? '+' : '−'}${say(Math.abs(t), 1)} J/K`);
    svg.set(inTaken, {}, 'area: the heat');
    dots.clear();
    const [before, after] = kind ? [1, 2] : [0, 1];
    if (level()) { molecules(before, 0, 0.5); molecules(after, 0.5, 1); } else molecules(t > 0 ? after : before, 0, 1);
    svg.set(words, {}, level() ? 'both side by side' : t > 0 ? `${gets[0]} ${gets[1]}` : back);
    [`${gets[0]} at ${say(at, 0)} K:`, `gains ${say(gain(), 1)} J/K`, `room at ${say(room, 0)} K:`, `loses ${say(loss(), 1)} J/K`].forEach((s, i) => svg.set(lines[i], { class: `${i < 2 ? 'a' : 'c'}${i % 2 ? ' strong' : ''}` }, s));
    for (const e of [grip, halo]) svg.set(e, { cx: handX(), cy: Y(room) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:room] ${say(room, 0)} K, or ${say(room - 273.15, 0)} °C`);
  const warm = (t) => { room = limit(t, COLD, HOT); if (Math.abs(room - k().at) < 1.6) room = k().at; };
  stage.handle({
    at: () => [handX(), Y(room)], way: 'upright', to: (x, y) => warm((BASE - y) / TALL),
    axes: [{ label: 'Temperature of the room', min: COLD, max: HOT, step: 1, get: () => room, set: warm, say: (v) => `${say(v, 0)} kelvin` }],
  });
  const choose = (i) => { if (i !== kind) { kind = i; room = k().first; } };
  stage.choice({ label: 'What changes', options: ['Ice to water', 'Water to steam'], get: () => kind, set: choose });
  const go = (i, t) => () => { choose(i); warm(t); stage.update(); };
  return {
    checks: { cold: () => kind === 0 && !stage.held && room < 268, level: () => kind === 0 && !stage.held && level(), steam: () => kind === 1 && !stage.held && level() },
    solve: { cold: go(0, 250), level: go(0, 273.15), steam: go(1, 373.15) },
  };
});
