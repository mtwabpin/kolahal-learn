// A ring of detectors around a body. Somewhere in it positrons meet electrons, and each pair becomes two gamma rays that fly off in opposite directions. A finger looks for the place from the lines.
visual('physics-particles-pair', (stage) => {
  const W = 360, H = 306, CX = 180, CY = 153, R = 136, N = 32;
  const PLACES = [[226, 124], [140, 190]]; // where the positrons are set free, hidden
  const TURNS = [[0.35, 1.5, 2.55, 0.95, 2.05, 2.95, 0.05, 1.2], [2.3, 0.75, 1.75, 0.2, 2.8, 1.25, 0.5, 2.05]]; // directions of the pairs, chosen beforehand
  let place = 0, shots = 0, mark = [180, 236], clock = null; // mark: the circle of the finger; clock: how far the last pair has flown, 0 to 1
  const source = () => PLACES[place];
  /** Where the line of shot i meets the ring, at both ends. */
  function ends(i) {
    const [x, y] = source(), t = TURNS[place][i % TURNS[place].length] + Math.floor(i / TURNS[place].length) * 0.11, u = [Math.cos(t), -Math.sin(t)];
    const px = x - CX, py = y - CY, along = px * u[0] + py * u[1], root = Math.sqrt(along * along - (px * px + py * py - R * R));
    return [-along - root, -along + root].map((k) => [x + u[0] * k, y + u[1] * k]);
  }
  /** How far ray i of the last pair goes before it leaves the body: until then it isn't shown, as the place is to be found. */
  function hidden(i) {
    const [x, y] = source(), [ex, ey] = ends(shots - 1)[i], l = Math.hypot(ex - x, ey - y);
    let k = 0;
    while (k < l && ((x + (ex - x) * k / l - CX) / 104) ** 2 + ((y + (ey - y) * k / l - CY) / 82) ** 2 < 1) k += 2;
    return k;
  }
  const off = () => Math.hypot(mark[0] - source()[0], mark[1] - source()[1]);

  const svg = stage.svg(W, H, 'A body seen from the head, in a ring of detectors, with lines that cross where pairs of gamma rays began');
  svg.add('ellipse', { cx: CX, cy: CY, rx: 104, ry: 82, class: 'f area', style: 'fill-opacity:.14' });
  const arc = 2 * Math.PI / N, at = (t, r) => `${round(CX + r * Math.cos(t), 1)} ${round(CY + r * Math.sin(t), 1)}`;
  const cells = Array.from({ length: N }, (_, i) => svg.add('path', { d: `M${at((i + 0.08) * arc, R)}A${R} ${R} 0 0 1 ${at((i + 0.92) * arc, R)}L${at((i + 0.92) * arc, R + 13)}A${R + 13} ${R + 13} 0 0 0 ${at((i + 0.08) * arc, R + 13)}Z` }));
  const cell = ([x, y]) => Math.floor(((Math.atan2(y - CY, x - CX) + TAU) % TAU) / arc) % N;
  const lines = Array.from({ length: 24 }, () => svg.add('path', { class: 'b', style: 'stroke-width:1.6;stroke-opacity:.8' }));
  const rays = [svg.arrow('b heavy'), svg.arrow('b heavy')];
  const tags = [0, 1].map(() => svg.add('text', { class: 'middle b strong' }));
  const halo = svg.add('circle', { r: 15, class: 'd halo' }), ring = svg.add('circle', { r: 9, class: 'd bold' }), dot = svg.add('circle', { r: 2.5, class: 'd solid plain' });

  function draw() {
    const flying = clock !== null, full = flying ? shots - 1 : shots, last = shots ? ends(shots - 1) : null, lit = last && !flying ? last.map(cell) : [];
    lines.forEach((l, i) => { const on = i < full; svg.show(l, on); if (on) { const [p, q] = ends(i); svg.set(l, { d: `M${p.map((v) => round(v, 1)).join(' ')}L${q.map((v) => round(v, 1)).join(' ')}` }); } });
    cells.forEach((c, i) => svg.set(c, { class: lit.includes(i) ? 'b solid' : 'f area', style: lit.includes(i) ? null : 'fill-opacity:.2;stroke-opacity:.5' }));
    const longest = last ? Math.max(...last.map(([x, y]) => Math.hypot(x - source()[0], y - source()[1]))) : 1;
    rays.forEach((r, i) => {
      if (!flying) return r.show(false);
      const [x, y] = source(), [ex, ey] = last[i], l = Math.hypot(ex - x, ey - y), head = Math.min(l, clock * longest), tail = Math.max(hidden(i), head - 34), at = (k) => [x + (ex - x) * k / l, y + (ey - y) * k / l];
      if (head > tail) r.to(...at(tail), ...at(head)); else r.show(false);
    });
    // The place where the pair was isn't marked: it is to be found from the lines.
    tags.forEach((t, i) => {
      const on = !!last && !flying;
      svg.show(t, on);
      if (on) { const [x, y] = last[i], k = (R - 30) / R; svg.set(t, { x: limit(CX + (x - CX) * k, 62, W - 62), y: limit(CY + (y - CY) * k + 5, 30, H - 16) }, '511 keV'); }
    });
    for (const e of [halo, ring, dot]) svg.set(e, { cx: mark[0], cy: mark[1] });
  }
  const run = stage.motion((s) => { clock += s * 1.1; if (clock >= 1) { clock = null; run.rest(); stage.update(); } else draw(); }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => `[a:electron] −1, [c:positron] +1, together **0** | pairs: **${shots}**`);
  const fire = () => { if (shots >= 24) return; shots++; if (!stage.calm) { clock = 0; run.go(); } };
  const pull = (x, y) => { const d = Math.hypot(x - CX, y - CY), k = Math.min(1, 118 / (d || 1)); mark = [CX + (x - CX) * k, CY + (y - CY) * k]; };
  stage.handle({
    at: () => mark, to: pull,
    axes: [{ label: 'The circle, from left to right', min: 62, max: 298, step: 2, get: () => mark[0], set: (x) => pull(x, mark[1]) }, { label: 'The circle, from top to bottom', min: 36, max: 270, step: 2, get: () => mark[1], set: (y) => pull(mark[0], y) }],
  });
  const body = (i) => { place = i; shots = 0; mark = [180, 236]; clock = null; run.rest(); };
  stage.choice({ label: 'What is looked at', options: ['Place 1', 'Place 2'], get: () => place, set: body });
  stage.buttons([['One pair', fire], ['Clear', () => body(place)]]);
  const put = (i, n, found) => () => { body(i); shots = n; if (found) mark = [...source()]; stage.update(); };
  const settled = () => !stage.held && clock === null;
  return {
    checks: { line: () => settled() && shots >= 1, find: () => settled() && place === 0 && shots >= 2 && off() < 9, again: () => settled() && place === 1 && shots >= 2 && off() < 9 },
    solve: { line: put(0, 1), find: put(0, 4, true), again: put(1, 3, true) },
    film: {
      line: async (film) => { await film.press('One pair', 1.2); },
      find: async (film) => { for (let i = shots; i < 4; i++) await film.press('One pair', 1.1); await film.set(0, ...PLACES[0]); },
      again: async (film) => { await film.press('Place 2', 0.3); for (let i = 0; i < 3; i++) await film.press('One pair', 1.1); await film.set(0, ...PLACES[1]); },
    },
  };
});
