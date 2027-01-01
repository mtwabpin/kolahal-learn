// A gear train with planets: a sun in the middle, four planets on a carrier, and a ring with its teeth inside. One of the three is held, a finger turns another.
visual('engineering-moving-planets', (stage) => {
  const SUN = 20, PLANET = 20, RING = SUN + 2 * PLANET, COUNT = 4, NAMES = ['ring', 'carrier', 'sun'];
  let held = 0, turns = 0.35;
  /** The turns of sun, carrier and ring. Seen from the carrier it is a plain gear train: (ring − carrier) / (sun − carrier) = −SUN / RING. */
  function all(u = turns) {
    if (held === 0) return { sun: u, carrier: u * SUN / (SUN + RING), ring: 0 };
    if (held === 1) return { sun: u, carrier: 0, ring: -u * SUN / RING };
    return { sun: 0, carrier: u, ring: u * (SUN + RING) / RING };
  }

  const W = 360, H = 290, X = 180, Y = 145, M = 2, RS = SUN * M, RP = PLANET * M, RR = RING * M, MID = RS + RP; // M: half of a tooth's share of the diameter
  const svg = stage.svg(W, H, 'A planetary gear: a sun, four planets on a carrier, and a ring around them');
  /** The outline of a gear with its first tooth to the right. [way] is 1 for teeth outward and −1 for teeth inward. */
  function teeth(n, r, way) {
    let d = '';
    const at = (k, off, h) => { const a = (k + off) * TAU / n, q = r + way * h; d += `${d ? 'L' : 'M'}${round(q * Math.cos(a), 1)} ${round(q * Math.sin(a), 1)}`; };
    for (let k = 0; k < n; k++) { at(k, -0.29, -2.4); at(k, -0.14, 1.9); at(k, 0.14, 1.9); at(k, 0.29, -2.4); }
    return `${d}Z`;
  }
  const disk = (r) => `M${r} 0A${r} ${r} 0 1 0 ${-r} 0A${r} ${r} 0 1 0 ${r} 0Z`;
  const ring = svg.add('path', { d: disk(RR + 16) + teeth(RING, RR, -1), class: 'd area', 'fill-rule': 'evenodd' }), ringMark = svg.add('circle', { r: 5, class: 'd dot' });
  const planets = Array.from({ length: COUNT }, () => svg.add('path', { d: teeth(PLANET, RP, 1), class: 'f area' })), planetMarks = planets.map(() => svg.add('path', { d: `M12 0H${RP - 8}`, class: 'f bold' }));
  const sun = svg.add('path', { d: teeth(SUN, RS, 1), class: 'b area' });
  const carrier = svg.add('path', { class: 'a', style: 'stroke-width:7;stroke-opacity:.85' }), hubs = planets.map(() => svg.add('circle', { r: 5, class: 'a dot' }));
  const crank = svg.add('path', { class: 'b', style: 'stroke-width:7' });
  svg.add('circle', { cx: X, cy: Y, r: 6, class: 'f dot' });
  const grip = [svg.add('circle', { r: 8 }), svg.add('circle', { r: 14 })];
  // The name of each at its own corner, and under it whether it is held.
  const names = [['b', 'sun', 8, 20, ''], ['a', 'carrier', 352, 20, 'end'], ['d', 'ring', 8, 268, '']].map(([c, n, x, y, e]) => ({ n, c, e, name: svg.add('text', { x, y, class: `${c} strong ${e}` }, n), state: svg.add('text', { x, y: y + 17, class: e }) }));
  const PART = { ring: 'd', carrier: 'a', sun: 'b' };

  const place = (r, a) => [X + r * Math.cos(a), Y - r * Math.sin(a)], put = (e, [x, y], a) => svg.set(e, { transform: `translate(${round(x, 2)} ${round(y, 2)}) rotate(${round(-a * 360 / TAU, 2)})` });
  /** Angles are counterclockwise. Where two gears touch, a tooth of one is in a gap of the other: that gives the planets' angle, and with it the ring's. */
  const planetAt = (arm, s) => ((arm - s) * SUN + (arm + Math.PI) * PLANET - Math.PI) / PLANET;
  const driver = () => (held === 2 ? MID : 62), armAngle = () => turns * TAU;
  function draw() {
    const t = all(), s = t.sun * TAU, c = t.carrier * TAU, first = planetAt(c, s), r = c - (c - first) * PLANET / RING;
    put(sun, [X, Y], s);
    planets.forEach((e, k) => { const arm = c + k * TAU / COUNT, p = planetAt(arm, s), at = place(MID, arm); put(e, at, p); put(planetMarks[k], at, p); svg.set(hubs[k], { cx: at[0], cy: at[1] }); });
    // The ring has a gap where a planet has a tooth, and its outline here begins with a tooth: half a step farther.
    put(ring, [X, Y], r + Math.PI / RING);
    const mark = place(RR + 8, t.ring * TAU + TAU / 8);
    svg.set(ringMark, { cx: mark[0], cy: mark[1] });
    const arms = Array.from({ length: COUNT }, (_, k) => place(MID, c + k * TAU / COUNT).map((v) => round(v, 1)).join(' '));
    svg.set(carrier, { d: `M${arms[0]}L${arms[2]}M${arms[1]}L${arms[3]}` });
    svg.show(crank, held !== 2);
    const h = place(driver(), armAngle());
    svg.set(crank, { d: `M${X} ${Y}L${h.map((v) => round(v, 1)).join(' ')}` });
    const color = held === 2 ? 'a' : 'b';
    svg.set(grip[0], { cx: h[0], cy: h[1], class: `${color} grip` });
    svg.set(grip[1], { cx: h[0], cy: h[1], class: `${color} halo` });
    for (const q of names) { const mine = NAMES[held] === q.n; svg.set(q.state, { class: `${mine ? 'c' : ''} ${q.e}` }, mine ? 'held' : q.n === (held === 2 ? 'carrier' : 'sun') ? 'turned' : ''); }
  }
  stage.drawn(draw);
  stage.numbers(() => { const t = all(); return ['sun', 'carrier', 'ring'].map((n) => `[${PART[n]}:${n[0].toUpperCase()}${n.slice(1)}] ${is(t[n], 2).replace('= ', '')}`).join(' | '); });
  const MOST = 2, turn = (v) => { turns = limit(snap(v, 0.05), -MOST, MOST); };
  stage.handle({
    at: () => place(driver(), armAngle()),
    to: (x, y) => { const a = Math.atan2(Y - y, x - X) / TAU; turn(a + Math.round(turns - a)); },
    axes: [{ label: 'Turns', min: -MOST, max: MOST, step: 0.05, get: () => turns, set: turn, say: (v) => `${say(v)} turns` }],
  });
  stage.choice({ label: 'What is held', options: ['Hold ring', 'Hold carrier', 'Hold sun'], get: () => held, set: (i) => { if (i !== held) turns = 0; held = i; } });
  const solve = (i, u) => () => { [held, turns] = [i, u]; stage.update(); };
  return {
    checks: { slow: () => held === 0 && Math.abs(Math.abs(turns) - 2) < 0.03, back: () => held === 1 && Math.abs(Math.abs(turns) - 1) < 0.03, fast: () => held === 2 && Math.abs(Math.abs(turns) - 1) < 0.03 },
    solve: { slow: solve(0, 2), back: solve(1, 1), fast: solve(2, 1) },
  };
});
