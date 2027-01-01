// A flat from above. Routers are pulled through it, and every spot of the floor is colored by how strong the signal is there, worked out through distance and walls.
visual('computers-wifi-walls', (stage) => {
  // In meters. Walls of concrete are 20 cm thick, light ones are two boards of plaster. A gap in a wall is a door.
  const WIDE = 12, HIGH = 8, M = 28.5, L = 9, TOP = 8;
  const WALLS = [
    { x1: 4.5, y1: 0, x2: 4.5, y2: 2.6, thick: true }, { x1: 4.5, y1: 3.5, x2: 4.5, y2: 8, thick: true },
    { x1: 8.3, y1: 0, x2: 8.3, y2: 4.6, thick: true }, { x1: 8.3, y1: 5.5, x2: 8.3, y2: 8, thick: true },
    { x1: 0, y1: 4.2, x2: 3.2, y2: 4.2 }, { x1: 4.1, y1: 4.2, x2: 4.5, y2: 4.2 },
    { x1: 4.5, y1: 4.9, x2: 5.3, y2: 4.9 }, { x1: 6.2, y1: 4.9, x2: 8.3, y2: 4.9 },
    { x1: 8.3, y1: 3.8, x2: 10.8, y2: 3.8 }, { x1: 11.7, y1: 3.8, x2: 12, y2: 3.8 },
  ];
  // A phone in each room, where one sits or lies with it.
  const PHONES = [[1.1, 1.1], [1.1, 6.9], [6.9, 1.1], [7.2, 7], [11.1, 1.1], [10.9, 7]];
  /**
   * What a wall takes, in dB. Concrete and plasterboard as in ITU-R P.2040 (its table 3, and 1636 · σ / √ε dB for each meter), straight through.
   * At 2.4 GHz that is 66 and 20 dB/m, at 5 GHz 120 and 40 dB/m.
   */
  const LOSS = [{ thick: 13, thin: 0.5, first: 40 }, { thick: 24, thin: 1, first: 47 }], SENT = 20, GOOD = -65, WEAK = -75;
  let band = 0, home = [3, 6.9], second = null;
  const crosses = (p, q, w) => {
    const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), a = [w.x1, w.y1], b = [w.x2, w.y2];
    return side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0;
  };
  /** The signal at q from a router at p, in dBm: what is sent, less the loss of the first meter, of the distance and of the walls on the straight way. */
  const from = (p, q, b) => SENT - LOSS[b].first - 20 * Math.log10(Math.max(0.5, Math.hypot(p[0] - q[0], p[1] - q[1]))) - WALLS.reduce((s, w) => s + (crosses(p, q, w) ? (w.thick ? LOSS[b].thick : LOSS[b].thin) : 0), 0);
  const at = (q, b = band) => Math.max(from(home, q, b), second ? from(second, q, b) : -999);
  const good = () => PHONES.filter((q) => at(q) >= GOOD).length;

  const W = 360, H = 244, X = (x) => L + x * M, Y = (y) => TOP + y * M, CELL = 0.5;
  const svg = stage.svg(W, H, 'A flat with six rooms from above, colored by the strength of the Wi-Fi, with a phone in each room');
  const cells = [];
  for (let y = 0; y < HIGH; y += CELL) for (let x = 0; x < WIDE; x += CELL) cells.push([[x + CELL / 2 + 0.01, y + CELL / 2 + 0.01], svg.add('rect', { x: X(x), y: Y(y), width: CELL * M, height: CELL * M, class: 'plain', 'shape-rendering': 'crispEdges' })]);
  svg.add('rect', { x: X(0), y: Y(0), width: WIDE * M, height: HIGH * M, class: 'heavy', style: 'stroke:var(--text);stroke-width:5' });
  for (const w of WALLS) svg.add('path', { d: `M${X(w.x1)} ${Y(w.y1)}L${X(w.x2)} ${Y(w.y2)}`, style: `stroke:var(--text);stroke-linecap:butt;stroke-width:${w.thick ? 7 : 2}` });
  const phones = PHONES.map(([x, y]) => {
    const g = svg.group({ transform: `translate(${X(x)} ${Y(y)})` });
    g.add('rect', { x: -8, y: -14, width: 16, height: 28, rx: 4, class: 'bold', style: 'fill:var(--card);stroke:var(--text)' });
    return { bars: [0, 1, 2].map((k) => g.add('rect', { x: -5 + k * 3.6, y: 4 - k * 4, width: 2.8, height: 4 + k * 4, class: 'solid plain' })), no: g.add('path', { d: 'M-4 -4l8 8m0 -8l-8 8', class: 'c bold' }) };
  });
  const router = (c) => { const g = svg.group(); g.add('circle', { r: 22, class: `${c} halo` }); g.add('rect', { x: -15, y: -3, width: 30, height: 13, rx: 4, class: `${c} bold`, style: 'fill:var(--card)' }); g.add('path', { d: 'M-9 -3V-15M9 -3V-15M-3 4h6', class: `${c} bold` }); return g; };
  const one = router('e'), two = router('a');
  function draw() {
    for (const [q, e] of cells) {
      const s = at(q), c = s >= GOOD ? 'd' : s >= WEAK ? 'b' : 'c';
      svg.set(e, { class: `${c} solid plain`, style: `fill-opacity:${c === 'd' ? round(limit(0.28 + (s - GOOD) / 90, 0.28, 0.62), 2) : c === 'b' ? 0.3 : 0.2}` });
    }
    PHONES.forEach((q, i) => {
      const s = at(q), n = s >= GOOD ? 3 : s >= WEAK ? 1 : 0;
      phones[i].bars.forEach((b, k) => { svg.show(b, n > 0); svg.set(b, { class: `${n === 3 ? 'd' : 'b'} solid plain`, style: k < n ? '' : 'fill-opacity:.25' }); });
      svg.show(phones[i].no, n === 0);
    });
    svg.set(one.root, { transform: `translate(${X(home[0])} ${Y(home[1])})` });
    svg.show(two, !!second);
    if (second) svg.set(two.root, { transform: `translate(${X(second[0])} ${Y(second[1])})` });
  }
  stage.drawn(draw);
  const AWAY = 2.1; // between two routers, so that a finger can tell them apart
  /** A router stays in the flat, and off the other one. */
  function put(p, x, y) {
    let q = [limit(x, 0.7, WIDE - 0.7), limit(y, 0.7, HIGH - 0.7)];
    const o = p === home ? second : home, d = o ? Math.hypot(q[0] - o[0], q[1] - o[1]) : 99;
    if (d < AWAY) return;
    // Not inside a wall: to the side of it on which it is.
    for (const w of WALLS) if (w.x1 === w.x2 && q[1] > w.y1 && q[1] < w.y2 && Math.abs(q[0] - w.x1) < 0.15) q[0] = w.x1 + (q[0] < w.x1 ? -0.15 : 0.15);
    for (const w of WALLS) if (w.y1 === w.y2 && q[0] > w.x1 && q[0] < w.x2 && Math.abs(q[1] - w.y1) < 0.1) q[1] = w.y1 + (q[1] < w.y1 ? -0.1 : 0.1);
    [p[0], p[1]] = q;
  }
  const handle = (get, words) => stage.handle({ at: () => { const p = get() ?? [6, 4]; return [X(p[0]), Y(p[1])]; }, to: (x, y) => { const p = get(); if (p) put(p, (x - L) / M, (y - TOP) / M); }, axes: [
    { label: `${words}, to the right, in meters`, min: 0.7, max: 11.3, step: 0.1, get: () => (get() ?? [6, 4])[0], set: (v) => { const p = get(); if (p) put(p, v, p[1]); } },
    { label: `${words}, down, in meters`, min: 0.7, max: 7.3, step: 0.1, get: () => (get() ?? [6, 4])[1], set: (v) => { const p = get(); if (p) put(p, p[0], v); } }] });
  handle(() => home, 'Router');
  const other = handle(() => second, 'Second access point');
  other.show(false);
  stage.numbers(() => `strong in **${good()}** of 6 rooms | [b:weak] ${PHONES.filter((q) => at(q) < GOOD && at(q) >= WEAK).length} | [c:hardly any] ${PHONES.filter((q) => at(q) < WEAK).length}`);
  stage.choice({ label: 'Band', options: ['2.4 GHz', '5 GHz'], get: () => band, set: (i) => { band = i; } });
  const more = (on) => { second = on ? (Math.hypot(home[0] - 10.3, home[1] - 5) < AWAY ? [6.4, 2.5] : [10.3, 5]) : null; other.show(on); };
  stage.choice({ label: 'Access points', options: ['Router alone', 'And a second one'], get: () => Number(!!second), set: (i) => { if (!!i !== !!second) more(!!i); } });
  const set = (b, p, q) => () => { band = b; home = [...p]; second = q ? [...q] : null; other.show(!!q); stage.update(); };
  const A = [6.4, 4], B = [2.6, 3.9], C = [9.6, 4.6];
  return {
    checks: { all: () => !stage.held && band === 0 && !second && good() === 6, four: () => !stage.held && band === 1 && !second && good() >= 4, both: () => !stage.held && band === 1 && !!second && good() === 6 },
    solve: { all: set(0, A), four: set(1, A), both: set(1, B, C) },
    test: { at, good, set: (b, p, q) => { band = b; home = p; second = q; } },
  };
});
