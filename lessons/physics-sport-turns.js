// A skater's jump. The time in the air is fixed at the take-off, and so is the angular momentum. When the arms close and open decides how many turns fit in.
visual('physics-sport-turns', (stage) => {
  const OPEN = 3, TIGHT = 1, L = 4.8 * TAU, MOVE = 0.1, G = 9.81; // kg·m², kg·m²/s, seconds to close or open the arms, m/s²
  let high = 0.5, close = 0.14, open = 0.4; // m, and when the arms begin to close and to open, in seconds
  const air = () => 2 * Math.sqrt(2 * high / G), inertia = (t) => OPEN - (OPEN - TIGHT) * limit(Math.min((t - close) / MOVE, 1 - (t - open) / MOVE), 0, 1);
  const rate = (t) => L / inertia(t) / TAU; // turns a second
  function turns(until = air()) {
    let n = 0;
    for (let i = 0; i < 240; i++) n += rate((i + 0.5) / 240 * until) * until / 240;
    return n;
  }
  const last = () => air() - MOVE, GAP = 0.26;
  function keep() { open = limit(open, GAP, last()); close = limit(close, 0, open - GAP); }

  const W = 360, H = 330, ICE = 140, UP = 92, COUNT = 7;
  const svg = stage.svg(W, H, 'A skater at seven moments of a jump, and below the speed of turning over the time in the air');
  svg.add('rect', { x: 0, y: ICE, width: W, height: 10, class: 'a area plain', style: 'fill-opacity:.25' });
  const trail = svg.add('path', { class: 'f dashed' });
  const figure = (c) => { const g = svg.group(); return { g, arms: g.add('path', { class: c, style: 'stroke-width:4;stroke-linecap:round;stroke-linejoin:round' }), legs: g.add('path', { class: c, style: 'stroke-width:5;stroke-linecap:round' }), trunk: g.add('path', { class: `${c} solid`, style: 'stroke-width:3;stroke-linejoin:round' }), head: g.add('circle', { cy: -58, r: 6.5, class: `${c} solid` }), nose: g.add('circle', { cy: -58, r: 2.6, style: 'fill:var(--card);stroke:none' }) }; };
  const all = Array.from({ length: COUNT }, (_, i) => figure(i === COUNT - 1 ? 'd' : 'a'));
  const land = svg.add('text', { x: W - 4, y: 15, class: 'strong end' });
  const plot = stage.plot({ svg, x: [0, 0.8], y: [0, 6.2], box: [30, 176, 350, 297], xStep: 0.2, yStep: 2, yName: 'turns a second' });
  svg.add('text', { x: 350, y: H - 1, class: 'end' }, 'seconds in the air');
  const area = plot.inside.add('path', { class: 'd area plain' }), curve = plot.inside.add('path', { class: 'd heavy' }), down = plot.inside.add('path', { class: 'd dashed bold' });
  const count = svg.add('text', { class: 'd strong middle' });
  const grips = ['b', 'b'].map((c) => ({ halo: svg.add('circle', { r: 14, class: `${c} halo` }), dot: svg.add('circle', { r: 8, class: `${c} grip` }) }));
  const tags = ['closed', 'opening'].map((n, i) => svg.add('text', { class: `b${i ? '' : ' end'}` }, n));
  const spot = (i) => [plot.X(i ? open : close + MOVE), plot.Y(rate(close + MOVE))];
  function pose(f, x, y, angle, spread) {
    const c = Math.cos(angle), s = Math.sin(angle), wide = 7 + 19 * spread * Math.abs(c), h = 4 + 3.5 * Math.abs(c), leg = spread * (2 + 9 * Math.abs(c));
    svg.set(f.g.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    svg.set(f.trunk, { d: `M${-h} -48H${h}L${h - 2} -26H${-h + 2}Z` });
    svg.set(f.arms, { d: spread < 0.3 ? `M${-h} -46L${-h - 3} -38L3 -38M${h} -46L${h + 3} -38L-3 -38` : `M${-h} -46L${round(-wide, 1)} ${round(-46 + (1 - spread) * 10, 1)}M${h} -46L${round(wide, 1)} ${round(-46 + (1 - spread) * 10, 1)}` });
    svg.set(f.legs, { d: `M-2 -26L-1.5 -3M2 -26L${round(2 + leg, 1)} ${round(-3 - spread * 6, 1)}` });
    svg.set(f.nose, { cx: round(s * 4.5, 1) });
    svg.show(f.nose, c > -0.25);
  }
  function draw() {
    const T = air(), X = (q) => 28 + q * 304, Yh = (q) => ICE - 4 * high * UP * q * (1 - q);
    let d = '';
    for (let i = 0; i <= 24; i++) d += `${i ? 'L' : 'M'}${round(X(i / 24), 1)} ${round(Yh(i / 24), 1)}`;
    svg.set(trail, { d });
    const n = turns();
    all.forEach((f, i) => { const q = i / (COUNT - 1), t = q * T; pose(f, X(q), Yh(q) - 1, turns(Math.max(t, 1e-6)) * TAU, (inertia(t) - TIGHT) / (OPEN - TIGHT)); });
    const off = Math.abs(n - Math.round(n)) * 360, ok = off < 15;
    svg.set(land, { class: `strong end ${ok ? 'd' : ''}` }, ok ? 'lands straight' : `${say(off, 0)}° askew`);
    let c = '';
    for (let i = 0; i <= 80; i++) { const t = T * i / 80; c += `${i ? 'L' : 'M'}${round(plot.X(t), 1)} ${round(plot.Y(rate(t)), 1)}`; }
    svg.set(curve, { d: c });
    svg.set(down, { d: `M${round(plot.X(T), 1)} ${plot.bottom}V${round(plot.Y(rate(T)), 1)}` });
    svg.set(area, { d: `${c}V${plot.bottom}H${plot.left}Z` });
    svg.set(count, { x: round(plot.X((close + open + MOVE) / 2), 1), y: plot.Y(1.9) }, `${say(n, 1)} turns`);
    grips.forEach((g, i) => { const [x, y] = spot(i); for (const e of [g.halo, g.dot]) svg.set(e, { cx: round(x, 1), cy: round(y, 1) }); });
    tags.forEach((w, i) => { const [x, y] = spot(i); svg.show(w, i || x > 92); svg.set(w, { x: round(x + (i ? 19 : -19), 1), y: round(y + 5, 1) }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `In the air for **${say(air(), 2)} s** | the area under the curve: [d:${turns().toFixed(2)} turns]`);
  const setClose = (v) => { close = limit(snap(v, 0.01), 0, Math.max(0, open - GAP)); }, setOpen = (v) => { open = limit(snap(v, 0.01), close + GAP, last()); };
  stage.handle({ at: () => spot(0), way: 'sideways', to: (x) => setClose(plot.xAt(x) - MOVE), axes: [{ label: 'When the arms begin to close', min: 0, max: 0.5, step: 0.01, get: () => close, set: setClose, say: (v) => `after ${say(v)} s` }] });
  stage.handle({ at: () => spot(1), way: 'sideways', to: (x) => setOpen(plot.xAt(x)), axes: [{ label: 'When the arms begin to open', min: GAP, max: 0.66, step: 0.01, get: () => open, set: setOpen, say: (v) => `after ${say(v)} s` }] });
  stage.slider({ label: 'Height of the jump', min: 0.28, max: 0.7, step: 0.01, get: () => high, set: (v) => { high = v; keep(); }, say: (v) => `${say(v * 100, 0)} cm` });
  const near = (n) => Math.abs(turns() - n) <= 0.04, go = (h, a, b) => () => { high = h; open = b; close = a; keep(); stage.update(); };
  return {
    checks: { two: () => !stage.held && near(2), three: () => !stage.held && near(3), low: () => !stage.held && near(2) && high <= 0.34 },
    solve: { two: go(0.5, 0.1, 0.44), three: go(0.66, 0, 0.61), low: go(0.32, 0, 0.41) },
  };
});
