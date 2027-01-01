// A mountain cut open, with a lake above and a lake below, and a machine between them that pumps or gives power. A finger pulls the water up and lets it down, and moves the upper lake.
visual('things-power-lake', (stage) => {
  // 4.13 million m³ of water: mass · g · height. A tenth is lost on the way up, a ninth on the way down, so 4/5 come back.
  const V = 4.1284e6, UP = 0.9, BACK = 8 / 9, gwh = (m) => V * 1000 * 9.81 * m / 3.6e12;
  let high = 200, full = 0, taken = 0, given = 0, angle = 0, way = 0, done = 0;
  function water(v) {
    const next = limit(snap(v, 0.1), 0, 1), d = next - full;
    if (!d) return;
    if (d > 0 && full === 0) { taken = 0; given = 0; }
    if (d > 0) taken += gwh(high) * d / UP; else given -= gwh(high) * d * BACK;
    full = next;
    way = Math.sign(d);
    angle += d * 900;
    if (full === 0) done = high;
  }
  function lift(v) {
    const next = limit(snap(v, 50), 100, 400);
    if (next !== high) { high = next; full = 0; taken = 0; given = 0; way = 0; done = 0; }
  }

  const W = 360, H = 312, SEA = 256, PX = 0.44, DEEP = 46, svg = stage.svg(W, H, 'A mountain cut open: a lake on top, a lake at its foot, and a pipe through the rock with a pump that is also a turbine');
  const base = () => SEA - high * PX, L = 62, E = 158; // the floor of the upper lake, and its two sides
  const rock = svg.add('path', { class: 'f area' }), upper = svg.add('path', { class: 'a area plain' }), line = svg.add('path', { class: 'a bold' });
  const lower = svg.add('path', { class: 'a area plain' }), lowLine = svg.add('path', { class: 'a bold' });
  const pipe = svg.add('path', { class: 'a', style: 'stroke-width:11;stroke-opacity:.55;stroke-linejoin:round' });
  const arrows = [0, 1].map(() => svg.arrow('bold'));
  // The machine in the rock: a wheel in a round casing, and on the same shaft the motor that is also a generator.
  const MX = 166, MY = 274;
  svg.add('rect', { x: MX - 24, y: MY - 62, width: 48, height: 84, rx: 6, style: 'fill:var(--card);stroke:var(--muted)' });
  svg.add('path', { d: `M${MX} ${MY - 30}V${MY}`, class: 'e heavy' });
  svg.add('rect', { x: MX - 16, y: MY - 56, width: 32, height: 26, rx: 4, class: 'b area' });
  svg.add('circle', { cx: MX, cy: MY, r: 17, class: 'a area' });
  const wheel = svg.add('path', { class: 'e bold' });
  svg.add('path', { d: `M${MX + 16} ${MY - 44}H${MX + 50}V120M${MX + 42} 128H${MX + 58}M${MX + 44} 120H${MX + 56}`, class: 'b' });
  // What was taken and what came back, in GWh.
  const BX = 232, UNIT = 23, bars = [['c', 'taken', 30], ['b', 'given back', 76]].map(([c, label, y]) => ({
    y, name: svg.add('text', { x: BX, y: y - 6, class: c }, label), frame: svg.add('rect', { x: BX, y, width: 5 * UNIT, height: 14, rx: 4, class: 'f', style: 'stroke-opacity:.5' }), bar: svg.add('rect', { x: BX, y, height: 14, rx: 4, class: `${c} solid plain` }),
  }));
  const scale = svg.add('path', { class: 'e' }), tall = svg.add('text', { class: 'e strong middle' });
  const grips = [['e', () => [26, base()]], ['a', () => [(L + E) / 2, base() - full * DEEP]]].map(([c, at]) => ({ at, halo: svg.add('circle', { r: 14, class: `${c} halo` }), dot: svg.add('circle', { r: 8, class: `${c} grip` }) }));

  function draw() {
    const b = base(), y = b - full * DEEP, l = SEA + 6 - (1 - full) * 16 + 14;
    svg.set(rock, { d: `M0 ${H}V${b - 20}Q24 ${b - 30} 46 ${b - DEEP - 8}L${L} ${b - DEEP - 6}L${L + 8} ${b}H${E - 8}L${E} ${b - DEEP - 6}L${E + 12} ${b - DEEP - 4}Q${E + 46} ${round((b + SEA) / 2 - 20)} 214 ${SEA - 8}L226 ${SEA + 32}H${W}V${H}Z` });
    const slant = (full * DEEP) / (DEEP + 6) * 8;
    svg.set(upper, { d: full ? `M${L + 8} ${b}L${round(L + 8 - slant, 1)} ${y}H${round(E - 8 + slant, 1)}L${E - 8} ${b}Z` : '' });
    svg.set(line, { d: full ? `M${round(L + 8 - slant, 1)} ${y}H${round(E - 8 + slant, 1)}` : '' });
    const edge = (v) => 214 + (v - (SEA - 8)) / 40 * 12;
    svg.set(lower, { d: `M${round(edge(l), 1)} ${l}H${W}V${SEA + 32}H226Z` });
    svg.set(lowLine, { d: `M${round(edge(l), 1)} ${l}H${W}` });
    svg.set(pipe, { d: `M138 ${b + 2}V${b + 14}L138 ${MY}H${MX - 14}M${MX + 15} ${MY}H232` });
    const c = way > 0 ? 'c' : 'b';
    for (const a of arrows) { a.show(false); svg.set(a.line, { class: `${c} bold` }); svg.set(a.head, { class: `${c} bold solid` }); }
    if (way) { const m = (b + SEA) / 2 + 12; arrows[0].to(118, m + way * 18, 118, m - way * 18); arrows[1].to(way > 0 ? 258 : 222, 300, way > 0 ? 222 : 258, 300); }
    svg.set(wheel, { d: Array.from({ length: 6 }, (_, k) => { const t = (angle + k * 60) * TAU / 360, q = t + 0.7; return `M${round(MX + 3 * Math.cos(t), 1)} ${round(MY + 3 * Math.sin(t), 1)}Q${round(MX + 9 * Math.cos(t), 1)} ${round(MY + 9 * Math.sin(t), 1)} ${round(MX + 14 * Math.cos(q), 1)} ${round(MY + 14 * Math.sin(q), 1)}`; }).join('') });
    [taken, given].forEach((v, k) => svg.set(bars[k].bar, { width: Math.min(v, 5) * UNIT }));
    svg.set(scale, { d: `M26 ${SEA}V${round(b)}M20 ${SEA}H32` });
    svg.set(tall, { x: 30, y: SEA + 20 }, `${high} m`);
    for (const g of grips) { const [x, h] = g.at(); for (const e of [g.halo, g.dot]) svg.set(e, { cx: x, cy: h }); }
  }
  stage.drawn(draw);
  stage.numbers(() => `taken [c:${say(taken, 1)} GWh] | given back [b:${say(given, 1)} GWh]`);
  stage.handle({ at: grips[0].at, way: 'upright', to: (_, y) => lift((SEA - y) / PX), axes: [{ label: 'How high the upper lake is', min: 100, max: 400, step: 50, get: () => high, set: lift, say: (v) => `${v} meters` }] });
  stage.handle({ at: grips[1].at, way: 'upright', to: (_, y) => water((base() - y) / DEEP), axes: [{ label: 'Water in the upper lake', min: 0, max: 1, step: 0.1, get: () => full, set: water, say: (v) => `${Math.round(v * 100)}% full` }] });
  const fill = (m) => { if (high !== m) lift(m); water(0); water(1); };
  return {
    checks: { up: () => !stage.held && full === 1, down: () => !stage.held && full === 0 && given > 0 && done === high, double: () => !stage.held && high === 400 && full === 0 && given > 3.9 },
    solve: { up: () => { fill(high); stage.update(); }, down: () => { fill(high); water(0); stage.update(); }, double: () => { fill(400); water(0); stage.update(); } },
    film: { double: async (film) => { await film.set(0, 400); await film.set(1, 1); await film.set(1, 0); } },
  };
});
