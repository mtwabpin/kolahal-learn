// A well beside a river: the cut through the ground above, the same place from above below it. The finger moves the well, the slider pumps.
// Steady flow in a layer of sand with a free surface (Dupuit), with a river of constant height. The well has a mirror image behind the river, which keeps the river's height.
visual('earth-rocks-well', (stage) => {
  const W = 360, H = 328, K = 10, NATURAL = 2, RIVER = 15, HOLE = 0.3, LOWEST = 3, X0 = 34, M = 0.9, BASE = 177, UP = 6.2, MID = 260, HALF = 54; // m/day, m²/day, m, m, m; a unit is 1/0.9 m sideways
  let far = 120, want = 200; // the well's distance from the river in m, and what the pump shall take, in m³ a day

  // ---- The numbers ----
  const can = (d = far) => (RIVER ** 2 + 2 * NATURAL * d / K - LOWEST ** 2) * Math.PI * K / Math.log(2 * d / HOLE), taken = () => Math.min(want, can());
  const limitOf = (d = far) => Math.PI * NATURAL * d; // from here on the river loses water
  const height = (x, y = 0) => { const a = Math.max(HOLE, Math.hypot(x - far, y)), b = Math.hypot(x + far, y); return Math.sqrt(Math.max(1, RIVER ** 2 + 2 * NATURAL * x / K + taken() / (Math.PI * K) * Math.log(a / b))); };
  const reach = () => Math.sqrt(Math.max(0, taken() * far / (Math.PI * NATURAL) - far * far)); // so far up and down the river it loses water
  const lost = () => { const y = reach(); return 2 * (taken() / Math.PI * Math.atan(y / far) - NATURAL * y); };
  /** The flow at a place from above, in m² a day: [away from the river, along it]. */
  const flow = (x, y) => { const q = taken() / TAU, a = (x - far) ** 2 + y * y + 1, b = (x + far) ** 2 + y * y + 1; return [-NATURAL - q * ((x - far) / a - (x + far) / b), -q * (y / a - y / b)]; };

  const svg = stage.svg(W, H, 'A cut through sand with a river, a well and the surface of the water in the ground, and the same place from above with arrows for the flow');
  const X = (m) => X0 + m * M, Y = (m) => BASE - m * UP, land = (x) => 18.5 + x * 0.014, END = (W - 6 - X0) / M;
  const clip = svg.add('clipPath', { id: 'rocks-well' });
  clip.append(svg.add('path', { d: `M4 ${Y(16.5)}H${X0 - 10}L${X0} ${Y(18.5)}L${W - 6} ${Y(land(END))}V${BASE}H4Z` }));
  const ground = svg.group({ 'clip-path': 'url(#rocks-well)' });
  ground.add('rect', { x: 0, y: 0, width: W, height: BASE, class: 'b area plain', style: 'fill-opacity:.28' });
  const wet = ground.add('path', { class: 'a area', style: 'fill-opacity:.5;stroke-width:3' });
  svg.add('path', { d: `M4 ${Y(RIVER)}H${X0 - 4}L${X0 - 14} ${Y(11)}H4Z`, class: 'a solid plain' });
  svg.add('path', { d: `M4 ${BASE + 2}H${W - 6}`, class: 'f heavy' });
  svg.add('path', { d: `M${X0} ${Y(18.5)}L${W - 6} ${Y(land(END))}`, class: 'd heavy' });
  const old = svg.add('path', { class: 'a dashed' });
  const pipe = svg.add('path', { style: 'stroke:var(--text);stroke-width:2;fill:var(--card)' }), inside = svg.add('rect', { class: 'a solid plain' });
  const house = svg.add('path', { class: 'e area', style: 'fill-opacity:.5' }), halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  svg.add('text', { x: 8, y: 56, style: 'fill:var(--text)' }, 'river');
  // From above.
  const view = svg.add('clipPath', { id: 'rocks-view' });
  view.append(svg.add('rect', { x: 4, y: MID - HALF, width: W - 10, height: 2 * HALF, rx: 10 }));
  const plan = svg.group({ 'clip-path': 'url(#rocks-view)' });
  plan.add('rect', { x: 0, y: MID - HALF, width: W, height: 2 * HALF, class: 'b area plain', style: 'fill-opacity:.28' });
  plan.add('rect', { x: 0, y: MID - HALF, width: X0, height: 2 * HALF, class: 'a solid plain' });
  const bank = plan.add('path', { class: 'c', style: 'stroke-width:7;stroke-linecap:butt' }), arrows = plan.add('path', { class: 'a', style: 'stroke-width:1.8' }), own = plan.add('path', { class: 'c', style: 'stroke-width:2.2' });
  const well = svg.add('circle', { cy: MID, r: 7, class: 'e dot' });
  svg.add('path', { d: `M${X(200)} ${H - 2}v-6m0 3h90m0 -3v6`, style: 'stroke:var(--text)' });
  svg.add('text', { x: X(300) + 6, y: H - 1, style: 'fill:var(--text)' }, '100 m');


  /** Arrows for the flow seen from above, and those whose water came out of the river. */
  function paths() {
    let d = '', c = '';
    for (let j = -3; j <= 3; j++) for (let i = 0; i < 9; i++) {
      const x = 16 + i * 42, y = j * 17, [u, v] = flow(x, y), s = Math.hypot(u, v);
      if (Math.hypot(x - far, y) < 20 || s < 0.15) continue;
      const long = limit(7 + s * 2.4, 7, 20), ux = u / s, uy = v / s, px = X(x), py = MID + y, a = [px - ux * long / 2, py - uy * long / 2], b = [px + ux * long / 2, py + uy * long / 2];
      const piece = `M${round(a[0], 1)} ${round(a[1], 1)}L${round(b[0], 1)} ${round(b[1], 1)}M${round(b[0] - ux * 5 - uy * 3.5, 1)} ${round(b[1] - uy * 5 + ux * 3.5, 1)}L${round(b[0], 1)} ${round(b[1], 1)}L${round(b[0] - ux * 5 + uy * 3.5, 1)} ${round(b[1] - uy * 5 - ux * 3.5, 1)}`;
      // Water that comes from the river: followed back against the flow, it ends at the bank.
      let [bx, by] = [x, y];
      for (let k = 0; k < 160 && bx > 0 && bx < 420; k++) { const [p, q] = flow(bx, by), l = Math.hypot(p, q) || 1; bx -= p / l * 3; by -= q / l * 3; }
      if (bx <= 0) c += piece; else d += piece;
    }
    return [d, c];
  }
  let before = '';
  function draw() {
    const key = `${far} ${Math.round(taken())}`, x = X(far), top = Y(land(far));
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: top - 30 });
    svg.set(house, { d: `M${x - 13} ${top - 2}v-14h26v14Z` });
    if (key === before) return;
    before = key;
    const xs = [], add = (v) => { if (v >= 0 && v <= END + 2) xs.push(v); };
    for (let v = 0; v <= END + 2; v += 5) add(v);
    for (const o of [0.3, 1, 2, 3.5, 6]) { add(far - o); add(far + o); }
    xs.sort((a, b) => a - b);
    svg.set(wet, { d: `M-4 ${BASE + 4}V${Y(RIVER)}H${X0}${xs.map((v) => `L${round(X(v), 1)} ${round(Y(height(v)), 1)}`).join('')}V${BASE + 4}Z` });
    svg.set(old, { d: xs.filter((v) => v % 20 === 0).map((v, i) => `${i ? 'L' : 'M'}${round(X(v), 1)} ${round(Y(Math.sqrt(RIVER ** 2 + 2 * NATURAL * v / K)), 1)}`).join('') });
    const level = Y(height(far));
    svg.set(pipe, { d: `M${x - 5} ${top}V${BASE - 2}H${x + 5}V${top}` });
    svg.set(inside, { x: x - 4, width: 8, y: level, height: BASE - 3 - level });
    svg.set(well, { cx: x });
    const r = reach();
    svg.set(bank, { d: r > 1 ? `M${X0} ${MID - Math.min(r * M, HALF)}V${MID + Math.min(r * M, HALF)}` : '' });
    const [d, c] = paths();
    svg.set(arrows, { d });
    svg.set(own, { d: c });
  }
  stage.drawn(draw);
  const part = () => lost() / taken();
  stage.numbers(() => `The well takes **${Math.round(taken() / 10) * 10}** m³ a day${want > can() + 1 ? ', no more comes' : ''} | From the [c:river]: **${taken() > limitOf() + 1 ? (part() < 0.01 ? 'under 1' : Math.round(part() * 100)) : 0}%**`);
  const move = (m) => { far = limit(Math.round(m / 5) * 5, 30, 320); };
  stage.handle({
    at: () => [X(far), Y(land(far)) - 30], way: 'sideways', to: (x) => move((x - X0) / M),
    axes: [{ label: 'How far the well is from the river', min: 30, max: 320, step: 5, get: () => far, set: move, say: (v) => `${v} meters` }],
  });
  stage.slider({ label: 'What the pump is set to', color: 'a', min: 0, max: 1300, step: 50, get: () => want, set: (v) => { want = v; }, say: (v) => `${v} m³ a day` });
  const solve = (d, q) => () => { [far, want] = [d, q]; stage.update(); };
  return {
    checks: { turns: () => !stage.held && taken() > limitOf() + 1 && part() >= 0.02, spares: () => !stage.held && taken() >= 795 && taken() <= limitOf(), quarter: () => !stage.held && part() >= 0.25 },
    solve: { turns: solve(120, 1000), spares: solve(250, 800), quarter: solve(50, 1000) },
  };
});
