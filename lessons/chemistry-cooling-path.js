// Glass: a liquid that stopped. A finger draws how a melt is cooled, temperature against time, and the network of atoms
// above shows what becomes of it: crystals if it has time where they can grow, else glass.
visual('chemistry-cooling-path', (stage) => {
  const L = [54, 196, 346, 312], LONG = 10, COLD = 0.14;
  const X = (t) => L[0] + t / LONG * (L[2] - L[0]), Y = (h) => L[3] - h * (L[3] - L[1]);
  /** How fast crystals grow at a temperature from 0 to 1: too hot and nothing holds, too cold and nothing moves. */
  const rate = (h) => (h > 0.42 && h < 0.78 ? Math.sin((h - 0.42) / 0.36 * Math.PI) / 2.2 : 0);
  // Each point of the path: time, temperature, how much is in order, and whether it has been glass on the way.
  let path = [[0, 1, 0, false]];
  const now = () => path.at(-1);
  function go(t, h) {
    [t, h] = [limit(t, 0, LONG), limit(h, 0, 1)];
    // Back in time takes the path back.
    while (path.length > 1 && now()[0] > t) path.pop();
    const [t0, h0, q0, g0] = now(), n = Math.max(1, Math.ceil(Math.max((t - t0) * 6, Math.abs(h - h0) * 12)));
    for (let i = 1; i <= n; i++) {
      const u = h0 + (h - h0) * i / n, q = u > 0.84 ? 0 : Math.min(1, now()[2] + rate(u) * (t - t0) / n);
      path.push([t0 + (t - t0) * i / n, u, q, u > 0.84 ? false : now()[3] || (u < 0.3 && q < 0.15)]);
    }
    if (g0 && now()[1] <= 0.84) now()[3] = true;
  }

  // The network. In order it is a honeycomb. Turning a bond by a quarter makes rings of 5 and 7 out of rings of 6.
  const atoms = [], bonds = [], B = 21;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 20; c++) atoms.push([6 + c * B * 0.866, 11 + r * B * 1.5 + ((r + c) % 2 ? B * 0.5 : 0)]);
  const id = (r, c) => r * 20 + c;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 20; c++) {
    if (c < 19) bonds.push([id(r, c), id(r, c + 1)]);
    if (r < 5 && (r + c) % 2) bonds.push([id(r, c), id(r + 1, c)]);
  }
  const border = (i) => i % 20 < 1 || i % 20 > 18 || i < 20 || i >= 100;
  /** Lets each bond get back to its length, and atoms with a neighbor in common keep apart. The edge stays. */
  function relax(places, list) {
    const p = places.map((a) => [...a]), near = p.map(() => []);
    for (const [a, b] of list) { near[a].push(b); near[b].push(a); }
    const pairs = list.map(([a, b]) => [a, b, B]);
    for (const n of near) for (let i = 0; i < n.length; i++) for (let j = 0; j < i; j++) pairs.push([n[i], n[j], B * 1.73]);
    for (let k = 0; k < 120; k++) for (const [a, b, long] of pairs) {
      const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1], l = Math.hypot(dx, dy) || 1, by = (l - long) / l * (long === B ? 0.25 : 0.1);
      if (!border(a)) { p[a][0] += dx * by; p[a][1] += dy * by; }
      if (!border(b)) { p[b][0] -= dx * by; p[b][1] -= dy * by; }
    }
    return p;
  }
  // levels[k]: places and bonds with k bonds turned, from order to disorder.
  const levels = [{ places: atoms, bonds }];
  // These six give rings of 5, 6 and 7 only.
  for (const [r, c] of [[2, 4], [3, 14], [1, 11], [3, 8], [2, 16], [1, 6]]) {
    const { places, bonds: old } = levels.at(-1), a = id(r, c), b = id(r, c + 1), list = old.map((x) => [...x]);
    const other = (i, not) => list.filter((x) => x.includes(i)).map((x) => x.find((y) => y !== i)).filter((y) => y !== not);
    // One neighbor of each end, on opposite sides of the bond, changes over.
    const side = (i) => (places[b][0] - places[a][0]) * (places[i][1] - places[a][1]) - (places[b][1] - places[a][1]) * (places[i][0] - places[a][0]);
    const p = other(a, b).sort((x, y) => side(x) - side(y))[0], q = other(b, a).sort((x, y) => side(y) - side(x))[0], swap = (from, i, to) => { const x = list.find((y) => y.includes(from) && y.includes(i)); x[x.indexOf(from)] = to; };
    if (p === undefined || q === undefined || p === q) continue;
    swap(a, p, b);
    swap(b, q, a);
    levels.push({ places: relax(places, list), bonds: list });
  }
  const level = () => levels[Math.round((1 - now()[2]) * (levels.length - 1))];
  const seen = level().places.map((a) => [...a]);

  const svg = stage.svg(360, 330, 'A network of atoms, and under it a graph of temperature against time in which a line can be drawn');
  const lines = svg.add('path', { class: 'f heavy' }), balls = atoms.map(() => svg.add('circle', { r: 5, class: 'a solid plain' }));
  svg.add('rect', { x: L[0], y: Y(0.78), width: L[2] - L[0], height: Y(0.42) - Y(0.78), class: 'd area plain' });
  svg.add('text', { x: L[2] - 2, y: Y(0.78) - 5, class: 'd end' }, 'crystals can grow');
  svg.add('path', { d: `M${L[0]} ${L[1] - 6}V${L[3]}H${L[2]}`, class: 'axis' });
  svg.add('text', { x: L[0] - 20, y: L[1] + 6, class: 'end' }, 'hot');
  svg.add('text', { x: L[0] - 20, y: L[3] + 2, class: 'end' }, 'cold');
  svg.add('text', { x: L[2], y: L[3] + 15, class: 'end' }, 'time');
  const trace = svg.add('path', { class: 'c bold' }), halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  let clock = 0;
  function draw() {
    const { places, bonds: list } = level(), h = now()[1], melt = limit((h - 0.7) / 0.3, 0, 1), wild = 0.4 + h * 1.4 + melt * 4;
    if (stage.calm) places.forEach((p, i) => { seen[i] = [...p]; });
    // Warm atoms tremble, and in the melt they are out of place.
    const at = seen.map(([x, y], i) => [x + Math.sin(i * 2.7 + clock * 7) * wild, y + Math.cos(i * 4.1 + clock * 6) * wild]);
    balls.forEach((e, i) => svg.set(e, { cx: at[i][0], cy: at[i][1] }));
    // In the melt bonds come and go, so some are missing at any moment.
    svg.set(lines, { d: list.filter((_, i) => Math.sin(i * 7.3 + Math.floor(clock * 3) * 1.7) * 0.5 + 0.5 >= melt * 0.45).map(([a, b]) => `M${at[a].map((v) => round(v, 1)).join(' ')}L${at[b].map((v) => round(v, 1)).join(' ')}`).join('') });
    svg.set(trace, { d: `M${path.map(([t, u]) => `${round(X(t), 1)} ${round(Y(u), 1)}`).join('L')}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(now()[0]), cy: Y(h) });
  }
  stage.drawn(draw);
  stage.motion((s) => {
    clock += s;
    level().places.forEach((p, i) => { for (const k of [0, 1]) seen[i][k] += (p[k] - seen[i][k]) * Math.min(1, s * 6); });
    draw();
  }, { held: false });
  stage.handle({
    at: () => [X(now()[0]), Y(now()[1])], to: (x, y) => go((x - L[0]) / (L[2] - L[0]) * LONG, (L[3] - y) / (L[3] - L[1])),
    axes: [
      { label: 'Time', min: 0, max: LONG, step: 0.5, get: () => now()[0], set: (t) => go(t, now()[1]) },
      { label: 'Temperature', min: 0, max: 100, step: 5, get: () => now()[1] * 100, set: (h) => go(now()[0], h / 100), say: (v) => `${say(v, 0)}% of the melt's` },
    ],
  });
  stage.numbers(() => {
    const [, h, q] = now(), part = Math.round(q * 100);
    return h > 0.84 ? '**Liquid**: no order, all in motion' : h > 0.42 ? (q > 0.85 ? '**Crystals** have grown' : part ? `Crystals grow | in order: ${part}%` : 'Thick liquid, no order') : q > 0.85 ? '**Crystal**: solid, in order' : q < 0.15 ? '**Glass**: solid, without order' : `Solid, in order: ${part}%`;
  });
  stage.buttons([['Melt it again', () => { path = [[0, 1, 0, false]]; }]]);
  const cold = () => !stage.held && now()[1] <= COLD, ways = { glass: [[0.8, 0.1]], crystal: [[0.8, 0.6], [6.4, 0.6], [7, 0.08]], again: [[0.8, 0.1], [2.4, 0.1], [3, 0.6]] };
  ways.again.push([8.8, 0.6]);
  const along = (k) => () => { path = [[0, 1, 0, false]]; for (const p of ways[k]) go(...p); stage.update(); };
  const film = (k) => async (f) => {
    if (k !== 'glass') await f.press('Melt it again', 0.2);
    let from = [X(0), Y(1)];
    for (const [t, h] of ways[k].filter((_, i) => !(k === 'again' && i === 1))) { const to = [X(t), Y(h)]; await f.move(from, to, 0.3 + Math.hypot(to[0] - from[0], to[1] - from[1]) / 220); from = to; }
    await f.wait(0.7);
  };
  return {
    checks: { glass: () => cold() && now()[2] < 0.15, crystal: () => cold() && now()[2] > 0.85, again: () => !stage.held && now()[3] && now()[2] > 0.85 },
    solve: Object.fromEntries(Object.keys(ways).map((k) => [k, along(k)])), film: Object.fromEntries(Object.keys(ways).map((k) => [k, film(k)])),
  };
});
