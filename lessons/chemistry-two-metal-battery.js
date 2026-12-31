// A battery: a plate of metal in each of two beakers, a wire with a lamp, and a salt bridge. On the ladder at the side
// a finger chooses the two metals. The distance between them is the voltage.
visual('chemistry-two-metal-battery', (stage) => {
  // Standard potentials in volts, at 25 °C.
  const METALS = [
    { symbol: 'Mg', name: 'Magnesium', volts: -2.37, color: 'e' }, { symbol: 'Zn', name: 'Zinc', volts: -0.76, color: 'd' }, { symbol: 'Fe', name: 'Iron', volts: -0.45, color: 'c' },
    { symbol: 'Cu', name: 'Copper', volts: 0.34, color: 'b' }, { symbol: 'Ag', name: 'Silver', volts: 0.8, color: 'f' },
  ];
  const chosen = [2, 3];
  let bridge = true, flow = 0;
  const voltage = () => round(Math.abs(METALS[chosen[0]].volts - METALS[chosen[1]].volts), 2);
  const runs = () => bridge && voltage() > 0;
  /** Which side gives electrons: 0 the left, 1 the right. */
  const giver = () => (METALS[chosen[0]].volts <= METALS[chosen[1]].volts ? 0 : 1);

  const Y = (v) => 40 + (v + 2.37) * 76, RUNG = [222, 278], PLATE = [48, 150], LAMP = [99, 56];
  const svg = stage.svg(360, 306, 'A battery of two beakers with a lamp, and a ladder of five metals');
  const wire = `M${PLATE[0]} 122V${LAMP[1]}H${PLATE[1]}V122`;
  svg.add('path', { d: wire, class: 'f bold' });
  // How long the wire is, and the place on it after a part of the way.
  const LONG = [122 - LAMP[1], PLATE[1] - PLATE[0], 122 - LAMP[1]], ALL = LONG.reduce((a, b) => a + b);
  const along = (s) => (s < LONG[0] ? [PLATE[0], 122 - s] : s < LONG[0] + LONG[1] ? [PLATE[0] + s - LONG[0], LAMP[1]] : [PLATE[1], LAMP[1] + s - LONG[0] - LONG[1]]);
  const electrons = svg.group();
  const glow = svg.add('circle', { cx: LAMP[0], cy: LAMP[1], class: 'b solid plain' });
  svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 15, class: 'b bold', style: 'fill:var(--card)' });
  const bulb = svg.add('circle', { cx: LAMP[0], cy: LAMP[1], r: 14, class: 'b solid plain' });
  svg.add('path', { d: `M${LAMP[0] - 10} ${LAMP[1] - 10}l20 20m0 -20l-20 20`, class: 'b' });
  for (const x of PLATE) svg.add('rect', { x: x - 40, y: 190, width: 80, height: 94, rx: 6, class: 'plain', style: 'fill:var(--info);fill-opacity:.13' });
  const cell = svg.group();
  for (const x of PLATE) svg.add('path', { d: `M${x - 40} 172V278q0 6 6 6h68q6 0 6 -6V172`, class: 'f bold' });
  const tube = svg.group();
  tube.add('path', { d: 'M75 232V160H123V232', style: 'stroke:var(--muted);stroke-width:13;stroke-linecap:butt' });
  tube.add('path', { d: 'M75 232V160H123V232', style: 'stroke:var(--card);stroke-width:10;stroke-linecap:butt' });
  tube.add('path', { d: 'M75 232V160H123V232', style: 'stroke:var(--info);stroke-opacity:.3;stroke-width:10;stroke-linecap:butt' });
  // The ladder.
  svg.add('line', { x1: RUNG[1] + 18, x2: RUNG[1] + 18, y1: Y(-2.37) - 8, y2: Y(0.8) + 8, class: 'axis' });
  for (const m of METALS) {
    svg.add('line', { x1: RUNG[0], x2: RUNG[1] + 18, y1: Y(m.volts), y2: Y(m.volts), class: m.color });
    svg.add('text', { x: RUNG[1] + 24, y: Y(m.volts) + 4.5, class: `${m.color} strong` }, m.symbol);
    svg.add('text', { x: 360, y: Y(m.volts) + 4.5, class: 'end' }, m.volts.toFixed(2).replace('-', '−'));
  }
  svg.add('text', { x: 360, y: 18, class: 'end' }, 'volts');
  const fall = svg.arrow('a heavy'), grips = svg.group();
  function draw() {
    const v = voltage(), on = runs(), from = giver();
    for (const g of [electrons, cell, grips]) g.clear();
    svg.show(tube, bridge);
    svg.set(glow, { r: 15 + v * 7, style: `fill-opacity:${on ? 0.25 : 0}` });
    svg.set(bulb, { style: `fill-opacity:${on ? round(0.25 + v / 4, 2) : 0}` });
    if (v) for (let k = 0; k < 9; k++) {
      const s = (k + flow) % 9 / 9 * ALL, [cx, cy] = along(from ? ALL - s : s);
      if (Math.hypot(cx - LAMP[0], cy - LAMP[1]) > 17) electrons.add('circle', { cx, cy, r: 4.5, class: 'a dot', style: 'stroke-width:1' });
    }
    chosen.forEach((m, side) => {
      const metal = METALS[m], x = PLATE[side], gives = side === from, thin = on && gives ? 4 : 0;
      cell.add('path', { d: `M${x - 13} 122h26V${thin ? 205 : 262}q${-thin} 8 ${-thin} 16V262h${2 * thin - 26}V221q0 -8 ${-thin} -16Z`, class: `${metal.color} solid plain` });
      cell.add('text', { x, y: 146, class: 'middle on' }, metal.symbol);
      if (!v) return;
      cell.add('text', { x: x + (side ? 24 : -24), y: 142, class: 'strong middle', style: 'font-size:20px' }, gives ? '−' : '+');
      if (!on) return;
      // Ions of the giver go into the water, and at the other plate ions settle as metal.
      const out = side ? 1 : -1;
      for (let k = 0; k < 4; k++) cell.add('circle', { cx: x + out * (gives ? 22 + k % 2 * 9 : 14), cy: 208 + k * 15, r: 5, class: `${metal.color} dot`, style: 'stroke-width:1' });
    });
    if (v) fall.to(RUNG[0] + 28, Y(METALS[chosen[from]].volts), RUNG[0] + 28, Y(METALS[chosen[1 - from]].volts), 9); else fall.show(false);
    chosen.forEach((m, side) => {
      const [cx, cy] = [RUNG[side], Y(METALS[m].volts)];
      grips.add('circle', { cx, cy, r: 16, class: 'halo' });
      grips.add('circle', { cx, cy, r: 12, class: 'grip' });
      grips.add('text', { x: cx, y: cy + 4.5, class: 'middle on' }, 'LR'[side]);
    });
  }
  stage.drawn(draw);
  stage.motion((s) => { if (runs()) { flow = (flow + s * (0.5 + voltage() * 1.2)) % 9; draw(); } });
  const pick = (side, y) => { chosen[side] = METALS.reduce((best, m, i) => (Math.abs(Y(m.volts) - y) < Math.abs(Y(METALS[best].volts) - y) ? i : best), 0); };
  [0, 1].forEach((side) => stage.handle({
    at: () => [RUNG[side], Y(METALS[chosen[side]].volts)], way: 'upright', to: (x, y) => pick(side, y),
    axes: [{ label: `The metal on the ${side ? 'right' : 'left'}`, min: 0, max: 4, step: 1, get: () => chosen[side], set: (v) => { chosen[side] = Math.round(v); }, say: (v) => METALS[Math.round(v)].name }],
  }));
  stage.numbers(() => {
    const v = voltage(), [g, t] = [METALS[chosen[giver()]], METALS[chosen[1 - giver()]]];
    if (!v) return '**0 V** | the same metal twice: no current';
    return `**${v.toFixed(2)} V** | ${bridge ? `${g.symbol} gives electrons, at ${t.symbol} they are taken` : 'no current without the bridge'}`;
  });
  stage.buttons([[() => (bridge ? 'Take the salt bridge out' : 'Put the salt bridge in'), () => { bridge = !bridge; }]]);
  const pair = (p, q) => chosen.includes(p) && chosen.includes(q);
  const set = (l, r, on = true) => () => { [chosen[0], chosen[1], bridge] = [l, r, on]; stage.update(); };
  return {
    checks: { daniell: () => pair(1, 3) && bridge && !stage.held, most: () => pair(0, 4) && bridge && !stage.held, copper: () => pair(3, 4) && bridge && !stage.held, open: () => !bridge && voltage() > 0 },
    solve: { daniell: set(1, 3), most: set(0, 4), copper: set(3, 4), open: set(3, 4, false) },
  };
});
