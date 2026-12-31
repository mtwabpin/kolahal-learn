// Osmosis: a cell in a long dish, with fresh water at the left and salty water at the right. A finger moves the cell, and
// water goes in or out until both sides of its membrane are alike.
visual('biology-osmosis', (stage) => {
  const W = 360, H = 240, L = 6, R = 354, T = 6, B = 212, Y = 109, FROM = 74, TO = 298, SALTIEST = 3, OWN = 0.9, SIZE = 42;
  // A part of a cell is no water and keeps its size. The rest follows the salt. This gives a red blood cell's numbers: it
  // bursts in water with about half of the salt it is used to.
  const SOLID = 0.4, BURSTS = 1.6, FULL = 1.15;
  let plant = 0, salt = OWN, volume = 1, burst = false;
  /** The volume at which no more water goes one way than the other, 1 in water with 0.9% salt. */
  const settles = () => limit(SOLID + (1 - SOLID) * OWN / Math.max(salt, 0.01), 0, plant ? FULL : 1.9);
  const place = (c) => FROM + c / SALTIEST * (TO - FROM);

  const svg = stage.svg(W, H, 'A cell in a dish with water that is saltier towards the right');
  svg.add('rect', { x: L, y: T, width: R - L, height: B - T, rx: 14, class: 'a', style: 'fill:color-mix(in srgb, var(--c) 12%, var(--card));stroke-opacity:.6' });
  // The salt in the water: as many dots in a place as the cell has at the same strength.
  // The places come from a fixed row of numbers, so that the dish always looks the same.
  let seed = 7;
  const next = () => (seed = seed * 16807 % 2147483647) / 2147483647, grains = [];
  for (let i = 0; i < 1300; i++) {
    const x = L + 7 + next() * (R - L - 14), y = T + 7 + next() * (B - T - 14), c = (x - FROM) / (TO - FROM) * SALTIEST;
    if (next() < c / 5.6 && grains.every(([a, b]) => Math.hypot(a - x, b - y) > 7)) grains.push([x, y]);
  }
  const dots = grains.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join('');
  svg.add('path', { d: dots, class: 'b', style: 'stroke-width:4.4' });
  for (const c of [0, 1, 2, 3]) svg.add('text', { x: place(c), y: 232, class: 'middle' }, c === 3 ? '3% salt' : c ? `${c}%` : 'fresh');
  const cell = svg.group();

  /** The edge of the living part in a direction: round for an animal cell, nearly a box for a plant cell that is full. */
  function edge(a) {
    const s = Math.sqrt(volume / (plant ? FULL : 1)), [w, h] = plant ? [56 * s, 45 * s] : [SIZE * s, SIZE * s];
    const p = plant ? 2.6 + 6 * limit((s - 0.85) / 0.15, 0, 1) : 2;
    // An animal cell that lost water gets wrinkles.
    const wrinkle = plant ? 0 : limit((0.92 - volume) * 0.28, 0, 0.09);
    return (Math.abs(Math.cos(a) / w) ** p + Math.abs(Math.sin(a) / h) ** p) ** (-1 / p) * (1 + wrinkle * Math.sin(11 * a));
  }
  function draw() {
    cell.clear();
    const X = place(salt), on = (a, r) => `${(X + r * Math.cos(a)).toFixed(1)} ${(Y + r * Math.sin(a)).toFixed(1)}`;
    const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
    if (plant) cell.add('rect', { x: X - 60, y: Y - 49, width: 120, height: 98, rx: 12, class: 'd', style: 'stroke-width:6;fill:color-mix(in srgb, var(--info) 12%, var(--card))' });
    // How large it is in water with 0.9% salt, to compare with.
    if (!plant) cell.add('circle', { cx: X, cy: Y, r: SIZE, class: 'f dashed' });
    if (burst) {
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * TAU + 0.2, r = SIZE * 1.32 + (i % 2) * 6;
        cell.add('path', { d: `M${on(a, r)}Q${on(a + 0.32, r * (i % 2 ? 1.12 : 0.98))} ${on(a + 0.62, r + 3)}`, class: 'e bold' });
      }
    } else {
      cell.add('path', { d: `${Array.from({ length: 120 }, (_, i) => `${i ? 'L' : 'M'}${on(i / 120 * TAU, edge(i / 120 * TAU))}`).join('')}Z`, class: 'e bold', style: mix(24) });
    }
    // What is dissolved in the cell stays in it: closer together when the water leaves.
    let own = '';
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996 + 0.4, r = burst ? SIZE * 1.6 * Math.sqrt((i + 1) / 16) : (edge(a) - 6) * Math.sqrt((i + 0.7) / 16);
      own += `M${on(a, r)}h.01`;
    }
    cell.add('path', { d: own, class: 'b', style: 'stroke-width:4.4' });
    if (burst) return;
    // Water goes both ways all the time. The arrows show which way more of it goes.
    const more = limit((settles() - volume) * 5, -1, 1);
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.39, into = i % 2 ? 1 : -1, long = 11 * (1 + into * more * 0.95) + (into * more > 0 ? 5 : 0);
      if (long < 4) continue;
      const r = edge(a), [tail, tip] = [r + into * long, r - into * long], head = Math.min(6, long * 0.6);
      const [tx, ty] = [X + tip * Math.cos(a), Y + tip * Math.sin(a)], back = a + (into > 0 ? 0 : Math.PI);
      const wing = (s) => `${(tx + head * Math.cos(back + s * 0.6)).toFixed(1)} ${(ty + head * Math.sin(back + s * 0.6)).toFixed(1)}`;
      const d = `M${on(a, tail)}L${on(a, tip)}M${wing(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${wing(-1)}`;
      cell.add('path', { d, style: 'stroke:var(--card);stroke-width:6' });
      cell.add('path', { d, class: 'a bold' });
    }
  }
  /** After any change of the water: the cell follows, at once where animations are off. */
  function follow() {
    if (stage.calm) { volume = settles(); if (volume > BURSTS) burst = true; } else motion.go();
  }
  function fresh() { [salt, volume, burst] = [OWN, 1, false]; }
  stage.drawn(draw);
  stage.numbers(() => `Salt outside: **${say(salt, 1)}%** | ${burst ? 'the cell has burst' : `volume: **${say(volume * 100, 0)}%**`}`);
  const motion = stage.motion((s) => {
    const to = settles();
    if (!burst) volume += (to - volume) * Math.min(1, s * 1.8);
    if (volume > BURSTS && !plant) burst = true;
    if (burst || Math.abs(to - volume) < 0.002) { if (!burst) volume = to; motion.rest(); }
    stage.update();
  }, { go: false, held: false });
  const put = (c) => { salt = limit(c, 0, SALTIEST); follow(); };
  stage.handle({
    at: () => [place(salt), Y], to: (x) => put((x - FROM) / (TO - FROM) * SALTIEST), way: 'sideways',
    axes: [{ label: 'Salt in the water around the cell', min: 0, max: SALTIEST, step: 0.1, get: () => salt, set: put, say: (v) => `${say(v, 1)}%` }],
  });
  stage.choice({ label: 'Which cell', options: ['Animal cell', 'Plant cell'], get: () => plant, set: (i) => { plant = i; fresh(); } });
  stage.buttons([['New cell', fresh]]);
  const jump = (kind, c) => () => {
    if (plant !== kind) { plant = kind; fresh(); }
    salt = c;
    volume = settles();
    burst = !plant && volume > BURSTS;
    stage.update();
  };
  return {
    checks: { shrink: () => !plant && !burst && volume <= 0.75, burst: () => burst, wall: () => plant === 1 && salt <= 0.2 && volume > FULL - 0.01 },
    solve: { shrink: jump(0, 2), burst: jump(0, 0.2), wall: jump(1, 0.05) },
  };
});
