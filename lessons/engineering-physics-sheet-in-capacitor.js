// A sheet of glass goes into a capacitor. Its molecules are stretched by the field, and the charges on its surface hide most of the charge on
// the plates. With the battery connected more charge flows in; without it the charge stays, and the voltage falls.
visual('engineering-physics-sheet-in-capacitor', (stage) => {
  const W = 360, H = 262, LEFT = 96, LONG = 180, TOP = 50, LOW = 150, MID = (TOP + LOW) / 2, OUT = LEFT + LONG + 8;
  const AIR = 100, GLASS = 5, BATTERY = 12, SIGN = 0.4; // pF without the sheet, permittivity, volts, and nC for each sign that is drawn
  let inside = 0, on = true, charge = AIR * BATTERY / 1000; // the part of the plates that is covered, and nC
  const size = () => AIR * (1 + (GLASS - 1) * inside), volts = () => charge / size() * 1000; // pF and V
  const settle = () => { if (on) charge = size() * BATTERY / 1000; };
  const sheet = () => OUT - (OUT - LEFT) * inside;

  const svg = stage.svg(W, H, 'Two metal plates with a battery, and a sheet of glass that can be pushed between them');
  const clip = svg.add('clipPath', { id: 'sheet-edge' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W - 4, height: H }));
  svg.add('path', { d: `M30 ${MID - 8}V${TOP - 4}H46M76 ${TOP - 4}H${LEFT}M30 ${MID + 8}V${LOW + 4}H${LEFT}`, class: 'f bold' });
  svg.add('path', { d: `M14 ${MID - 8}H46`, class: 'b bold' });
  svg.add('path', { d: `M22 ${MID + 8}H38`, class: 'b heavy' });
  svg.add('text', { x: 50, y: MID - 4, class: 'b strong' }, '+');
  svg.add('text', { x: 50, y: MID + 18, class: 'b' }, '12 V');
  const lever = svg.add('path', { class: 'e heavy' });
  for (const x of [46, 76]) svg.add('circle', { cx: x, cy: TOP - 4, r: 4, class: 'e dot' });
  const glass = svg.group({ 'clip-path': 'url(#sheet-edge)' });
  const slab = glass.add('rect', { y: TOP + 3, width: LONG, height: LOW - TOP - 6, class: 'f area', style: 'fill-opacity:.16' });
  const arrows = Array.from({ length: 5 }, () => svg.arrow('d bold'));
  const minus = glass.add('path', { class: 'a bold' }), plus = glass.add('path', { class: 'c bold' });
  for (const y of [TOP - 3, LOW + 3]) svg.add('path', { d: `M${LEFT} ${y}H${LEFT + LONG}`, class: 'f heavy' });
  const upper = svg.add('path', { class: 'c bold' }), lower = svg.add('path', { class: 'a bold' });
  const halo = svg.add('circle', { cy: MID, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: MID, r: 8, class: 'e grip' });
  const row = (y, name, color) => { svg.add('text', { x: LEFT - 10, y: y + 12, class: `${color} end` }, name); return [svg.add('rect', { x: LEFT, y, height: 15, rx: 3, class: `${color} area` }), svg.add('text', { y: y + 12, class: `${color} strong` })]; };
  const bars = [row(192, 'Charge', 'c'), row(222, 'Voltage', 'b')];
  /** [n] places, evenly from x1 to x2. */
  const spread = (n, x1, x2) => Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => x1 + (i + 0.5) * (x2 - x1) / Math.round(n));
  const dash = (x, y) => `M${round(x - 3.5, 1)} ${y}h7`, cross = (x, y) => `${dash(x, y)}M${round(x, 1)} ${y - 3.5}v7`;

  function draw() {
    const v = volts(), x = sheet(), full = LEFT + LONG, edge = full - LONG * inside, each = v / BATTERY;
    svg.set(lever, { d: on ? `M46 ${TOP - 4}H76` : `M46 ${TOP - 4}L70 ${TOP - 24}` });
    svg.set(slab, { x });
    // On the plates, where there is air and where there is glass.
    const free = [...spread(3 * (1 - inside) * each, LEFT, edge), ...spread(3 * GLASS * inside * each, edge, full)], bound = spread(3 * (GLASS - 1) * inside * each, edge, full);
    svg.set(upper, { d: free.map((p) => cross(p, TOP - 12)).join('') || 'M0 0' });
    svg.set(lower, { d: free.map((p) => dash(p, LOW + 13)).join('') || 'M0 0' });
    // The molecules: stretched between the plates, as they are outside.
    let a = bound.map((p) => dash(p, TOP + 9)).join(''), c = bound.map((p) => cross(p, LOW - 9)).join('');
    for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) {
      const px = x + 9 + i * 18, py = TOP + 29 + k * 21, s = px < full ? limit(v * 0.32, 0, 7) : 0;
      a += `M${round(px - 1, 1)} ${round(py - s, 1)}h2`;
      c += `M${round(px - 1, 1)} ${round(py + s + 0.8, 1)}h2`;
    }
    svg.set(minus, { d: a });
    svg.set(plus, { d: c });
    const half = limit(v * 0.72, 2, 43), tip = Math.min(9, half * 1.2); // as long as the field is strong
    arrows.forEach((arrow, i) => { const px = LEFT + 18 + i * 36; arrow.to(px, MID - half, px, MID + half, tip); });
    for (const e of [halo, grip]) svg.set(e, { cx: x + 27 });
    [[charge, 30, 'nC'], [v, 3, 'V']].forEach(([n, k, unit], i) => {
      svg.set(bars[i][0], { width: Math.max(2, n * k) });
      svg.set(bars[i][1], { x: LEFT + n * k + 8 }, `${say(n, 1)} ${unit}`);
    });
  }
  const move = (part) => { inside = limit(snap(part, 0.05), 0, 1); settle(); };
  stage.drawn(draw);
  stage.handle({
    at: () => [sheet() + 27, MID], way: 'sideways', to: (x) => move((OUT + 27 - x) / (OUT - LEFT)),
    axes: [{ label: 'How much of the plates the sheet covers', min: 0, max: 1, step: 0.05, get: () => inside, set: move, say: (v) => `${say(v * 100)}%` }],
  });
  stage.numbers(() => `Capacitance **${say(size(), 0)} pF** | ${on ? 'battery connected' : 'the charge can\'t leave'}`);
  stage.choice({ label: 'The battery', options: ['Connected', 'Taken off'], get: () => (on ? 0 : 1), set: (i) => { on = i === 0; settle(); } });
  const put = (...moves) => () => { for (const m of moves) m(); stage.update(); };
  const battery = (o) => () => { on = o; settle(); };
  return {
    checks: { more: () => on && inside > 0.97, apart: () => !on && volts() > 59, half: () => on && Math.abs(size() - 300) < 1 },
    solve: { more: put(battery(true), () => move(1)), apart: put(battery(true), () => move(1), battery(false), () => move(0)), half: put(battery(true), () => move(0.5)) },
    film: { apart: async (f) => { await f.set(0, 1); await f.set(1, 1); await f.set(0, 0); } },
  };
});
