// In from behind: hydroxide is led around bromomethane. Only on the line behind the bromine does it get to the carbon; there the three hydrogens turn over.
visual('chemistry-arrow-behind', (stage) => {
  const C = [178, 118], FAR = 128, BOND = 62, ARM = 56, X = 72;
  let o = [80, 32], was = false;
  const polar = ([x, y]) => [Math.hypot(x - C[0], y - C[1]), Math.abs(Math.atan2(y - C[1], C[0] - x)) * 180 / Math.PI];
  const soft = (v) => { const t = limit(v, 0, 1); return t * t * (3 - 2 * t); };
  /** How near it can get from a side: [a] is the angle from the line behind, 0 to 180. In front is the bromine, beside it are the hydrogens. */
  const wall = (a) => (a < 40 ? BOND + (FAR - BOND) * soft((a - 14) / 24) : a < 70 ? FAR - 36 * soft((a - 46) / 24) : 92 + 36 * soft((a - 100) / 40));
  /** How far the reaction is, 0 to 1. */
  const along = () => { const [d, a] = polar(o); return a < 38 ? limit((FAR - d) / (FAR - BOND), 0, 1) : 0; };
  const place = (d, a, up = -1) => { const t = a * Math.PI / 180; return [C[0] - d * Math.cos(t), C[1] + up * d * Math.sin(t)]; };
  function to(x, y) {
    // A finger that goes on past the carbon pushes the O in, and doesn't carry it through to the other side.
    if (along() > 0.3 && x > C[0] - BOND && Math.abs(y - C[1]) < 60) { o = [C[0] - BOND, C[1]]; return; }
    const next = [limit(x, 40, 320), limit(y, 32, 182)], [d, a] = polar(next), w = wall(a), up = next[1] < C[1] ? -1 : 1;
    o = d < w ? place(w, a, up) : next;
  }

  const svg = stage.svg(360, 312, 'A bromomethane molecule, a hydroxide ion to move around it, and the energy on its way');
  const picture = svg.group();
  const AXIS = [58, 344, 292, 226];
  svg.add('path', { d: `M${AXIS[0]} ${AXIS[3]}V${AXIS[2]}H${AXIS[1]}`, class: 'axis', style: 'fill:none' });
  svg.add('text', { x: 50, y: 240, class: 'end' }, 'energy');
  svg.add('text', { x: AXIS[1], y: 308, class: 'end' }, 'closer →');
  const curve = svg.add('path', { class: 'e bold', style: 'fill:none' }), ball = svg.add('circle', { r: 7, class: 'e dot' });
  const near = (d) => limit((158 - d) / (158 - BOND), 0, 1), dist = (u) => 158 - u * (158 - BOND);
  /** A model: a hill on the way from behind, and a wall everywhere else. 0 to 1.2. */
  const energy = (d, a) => {
    const s = (FAR - d) / (FAR - BOND);
    return wall(a) < BOND + 8 ? 0.42 + 0.5 * Math.exp(-(((s - 0.5) / 0.2) ** 2)) - 0.3 * soft(s) : 0.42 + 0.6 * Math.exp((wall(a) - d) / 9);
  };
  const EX = (u) => AXIS[0] + 8 + u * 262, EY = (e) => AXIS[2] - 4 - Math.min(e, 1.14) * 54;
  const badge = (x, y, text) => picture.add('text', { x, y, class: 'a strong middle', style: 'font-size:19px' }, text);
  const atom = (x, y, r, c, text) => { picture.add('circle', { cx: x, cy: y, r, class: `${c} dot` }); picture.add('text', { x, y: y + 5, class: 'middle on' }, text); };
  function draw() {
    if (stage.held) was = true;
    else if (was) {
      was = false;
      const s = along();
      if (s > 0) o = s > 0.66 ? [C[0] - BOND, C[1]] : s > 0.34 ? [C[0] - (FAR + BOND) / 2, C[1]] : [C[0] - FAR - 4, C[1]];
    }
    picture.clear();
    const [d, a] = polar(o), s = along(), behind = a < 38, out = Math.cos(Math.PI * soft(s)), bx = C[0] + X + 66 * soft((s - 0.1) / 0.9) ** 1.2;
    // The way that is open, until it is found.
    if (!s) picture.add('path', { d: `M${C[0] - 34} ${C[1] - 9}L26 ${C[1] - 42}V${C[1] + 42}L${C[0] - 34} ${C[1] + 9}Z`, class: 'd area plain', style: `fill-opacity:${behind ? 0.22 : 0.1}` });
    const bond = (x1, y1, x2, y2, part, c = 'f') => picture.add('line', { x1, y1, x2, y2, class: `${c} ${part ? 'bold dashed' : 'heavy'}` });
    if (s < 0.97) bond(C[0], C[1], bx, C[1], s > 0.12);
    if (s > 0.12) bond(o[0], o[1], C[0], C[1], s < 0.97, 'b');
    // Three hydrogens around the line, like the ribs of an umbrella: away from the bromine first, then to where it was.
    const ribs = [[-90, 1], [28, 1.06], [152, 0.9]].map(([t, size]) => { const r = ARM * Math.sqrt(1 - (out * 0.36) ** 2), k = t * Math.PI / 180; return { x: C[0] - out * 0.36 * ARM + Math.cos(k) * r * 0.42, y: C[1] + Math.sin(k) * r * (t < 0 ? 1 : 1.5), size, back: size < 1 }; });
    for (const h of ribs.filter((r) => r.back)) { bond(C[0], C[1], h.x, h.y, false); atom(h.x, h.y, 11, 'f', 'H'); }
    atom(C[0], C[1], 17, 'f', 'C');
    for (const h of ribs.filter((r) => !r.back)) { bond(C[0] + (h.x - C[0]) * 0.34, C[1] + (h.y - C[1]) * 0.34, h.x, h.y, false); atom(h.x, h.y, 12 * h.size, 'f', 'H'); }
    atom(bx, C[1], 23, 'c', 'Br');
    const away = Math.atan2(o[1] - C[1], o[0] - C[0]), turn = away + (0.5 + 1.1 * limit((52 - o[1]) / 16, 0, 1)) * (1 - s), hx = o[0] + 27 * Math.cos(turn), hy = o[1] + 27 * Math.sin(turn);
    bond(o[0], o[1], hx, hy, false); atom(hx, hy, 11, 'f', 'H');
    picture.add('circle', { cx: o[0], cy: o[1], r: 23, class: 'b halo' });
    atom(o[0], o[1], 17, 'b', 'O');
    // The minus is on the other side of the O than its H.
    if (s < 0.12) badge(o[0] + 30 * Math.cos(away - 1), Math.max(o[1] + 30 * Math.sin(away - 1) + 6, 16), '−'); else if (s < 0.97) badge(o[0] + 2, o[1] - 27, 'δ−');
    if (s > 0.12) badge(bx, C[1] - 30, s < 0.97 ? 'δ−' : '−');
    let path = '';
    for (let k = 0; k <= 100; k++) { const u = k / 100; if (energy(dist(u), a) > 1.14) break; path += `${k ? 'L' : 'M'}${EX(u).toFixed(1)} ${EY(energy(dist(u), a)).toFixed(1)}`; }
    svg.set(curve, { d: path });
    svg.set(ball, { cx: EX(near(d)), cy: EY(energy(dist(near(d)), a)) });
  }
  stage.drawn(draw);
  const angle = () => polar(o)[1], far = () => polar(o)[0], up = () => (o[1] <= C[1] ? -1 : 1);
  stage.handle({
    at: () => o, to,
    axes: [
      { label: 'Side it comes from, 0 is behind the bromine', min: 0, max: 180, step: 15, get: angle, set: (v) => to(...place(Math.max(far(), wall(v)), v, up())), say: (v) => `${Math.round(v)}° from behind` },
      { label: 'Distance to the carbon', min: 62, max: 139, step: 11, get: far, set: (v) => to(...place(v, angle(), up())), say: (v) => (v < 66 ? 'bound' : v > 90 && v < 100 ? 'half way' : 'apart') },
    ],
  });
  const put = (x, y) => () => { to(x, y); stage.update(); };
  const go = (x, y) => async (film) => { const mid = [C[0] - 132, C[1]]; if (x < C[0] && angle() > 20) await film.move([...o], mid, 1); await film.move([...o], [x, y], 1.3); };
  return {
    checks: {
      front: () => !stage.held && angle() > 140 && far() < 138,
      half: () => !stage.held && Math.abs(along() - 0.5) < 0.1,
      through: () => !stage.held && along() > 0.97,
    },
    solve: { front: put(C[0] + FAR, C[1]), half: put(C[0] - 95, C[1]), through: put(C[0] - BOND, C[1]) },
    film: {
      front: async (film) => { await film.move([...o], [C[0] + 40, 24], 0.9); await film.move([...o], [C[0] + FAR, C[1]], 0.9); },
      half: async (film) => { await film.move([...o], [C[0] + 60, 24], 0.7); await film.move([...o], [60, 50], 0.7); await go(C[0] - 95, C[1])(film); },
      through: go(C[0] - BOND, C[1]),
    },
  };
});
