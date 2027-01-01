// A steam power plant as one loop: boiler, turbine, condenser, pump. A finger opens the cooling water, and the steam under the turbine turns to water the colder, the emptier.
// Every value comes from the steam tables (IAPWS-IF97) for steam of 100 bar and 500 °C and a turbine that gets 88% of what is possible.
visual('things-steam-condenser', (stage) => {
  // Temperature in the condenser, pressure there in bar, work and heat given off in kJ for 1 kg of steam.
  const TABLE = [[20, 0.0234, 1258, 2021], [25, 0.0317, 1231, 2028], [30, 0.0425, 1204, 2034], [35, 0.0563, 1177, 2040], [40, 0.0738, 1150, 2046], [45, 0.0959, 1124, 2051], [50, 0.1235, 1097, 2056], [60, 0.1995, 1046, 2066], [70, 0.312, 996, 2074], [80, 0.4741, 947, 2082], [90, 0.7018, 898, 2088], [100, 1.0142, 851, 2093]];
  const RIVER = 15, GAP = 4, WARMS = 4.19, LEAST = 6, MOST = 60; // the river in °C, how much warmer the steam stays than the water that leaves, kJ for 1 kg and 1 °C
  let water = 10; // kg of cooling water for each kg of steam
  const row = (hot) => { const k = limit(TABLE.findIndex((r) => r[0] >= hot), 1, TABLE.length - 1), [a, b] = [TABLE[k - 1], TABLE[k]], u = limit((hot - a[0]) / (b[0] - a[0]), 0, 1); return { bar: Math.exp(Math.log(a[1]) * (1 - u) + Math.log(b[1]) * u), work: a[2] + (b[2] - a[2]) * u, off: a[3] + (b[3] - a[3]) * u }; };
  /** The condenser gets as hot as it has to be for the water to carry the heat away. At 100 °C the steam would blow out into the open. */
  function state() { let hot = 60; for (let i = 0; i < 20; i++) hot = Math.min(100, RIVER + GAP + row(hot).off / (WARMS * water)); return { hot, out: Math.min(hot - GAP, RIVER + row(hot).off / (WARMS * water)), ...row(hot) }; }
  const share = (s) => s.work / (s.work + s.off) * 100;

  const W = 360, H = 322, svg = stage.svg(W, H, 'A loop of boiler, turbine, condenser and pump, with cooling water from a river, and a bar that shows how much of the heat becomes electricity');
  const CX = 130, CY = 120, CW = 128, CH = 92;
  // Steam and water in their pipes.
  svg.add('path', { d: 'M36 50V24H136V44', class: 'c', style: 'stroke-width:7;stroke-opacity:.7;stroke-linejoin:round' });
  svg.add('path', { d: `M${CX + 64} ${CY + CH}V236H36V180`, class: 'a', style: 'stroke-width:6;stroke-opacity:.7;stroke-linejoin:round' });
  // The boiler with its flame.
  svg.add('rect', { x: 8, y: 50, width: 56, height: 130, rx: 10, class: 'f area bold' });
  svg.add('rect', { x: 14, y: 92, width: 44, height: 44, rx: 4, class: 'a area plain' });
  svg.add('path', { d: 'M36 138c12 12 15 22 9 31c-3 5 -15 5 -18 0c-6 -9 -1 -15 2 -18c1 4 3 5 4 5c0 -7 0 -12 3 -18Z', class: 'b solid plain' });
  svg.add('text', { x: 36, y: 82, class: 'middle' }, 'boiler');
  for (let i = 0; i < 7; i++) svg.add('circle', { cx: 19 + i * 5.7, cy: 126 - (i * 13) % 30, r: 2.4, class: 'a' });
  // The turbine, the generator on its shaft, and the pump.
  svg.add('path', { d: 'M232 62H292', class: 'f heavy' });
  svg.add('path', { d: `M124 48L232 24V100L124 76Z`, class: 'e area bold' });
  svg.add('path', { d: Array.from({ length: 6 }, (_, i) => { const x = 140 + i * 15, h = 8 + i * 4.2; return `M${x} ${62 - h}V${62 + h}`; }).join(''), class: 'e bold' });
  svg.add('text', { x: 176, y: 14, class: 'e middle' }, 'turbine');
  svg.add('rect', { x: 284, y: 38, width: 62, height: 48, rx: 8, class: 'b area bold' });
  const made = svg.add('text', { x: 315, y: 67, class: 'b strong middle' });
  svg.add('text', { x: 315, y: 30, class: 'middle' }, 'generator');
  svg.add('circle', { cx: 112, cy: 236, r: 12, style: 'fill:var(--card);stroke:var(--muted);stroke-width:2' });
  svg.add('path', { d: 'M118 229L104 236L118 243Z', class: 'f solid plain' });
  svg.add('text', { x: 112, y: 219, class: 'middle' }, 'pump');
  // The condenser: steam from above, cold pipes across it, drops and water below.
  svg.add('path', { d: `M196 92V${CY}H${CX}V${CY + CH}H${CX + CW}V${CY}H230V99Z`, class: 'f bold', style: 'fill:var(--tile)' });
  const steam = Array.from({ length: 70 }, (_, i) => ({ x: CX + 6 + (Math.abs(Math.sin(i * 12.9898 + 1) * 43758.5453) % 1) * (CW - 12), y: CY + 5 + ((i * 37) % 70 + 0.5) / 70 * 46, e: svg.add('circle', { r: 1.9, class: 'c solid plain' }) }));
  svg.add('rect', { x: CX + 2, y: CY + CH - 13, width: CW - 4, height: 12, class: 'a solid plain', style: 'fill-opacity:.6' });
  for (let i = 0; i < 12; i++) svg.add('circle', { cx: CX + 12 + i * 9.6, cy: CY + 66 + (i * 7) % 13, r: 2.2, class: 'a solid plain' });
  const tube = svg.add('path', { class: 'd', style: 'stroke-linejoin:round' });
  const warm = svg.arrow('d bold'), out = svg.add('text', { x: 354, y: 116, class: 'd strong end' }), press = svg.add('text', { x: CX - 6, y: CY + 18, class: 'strong end' }), cold = svg.add('text', { x: CX - 6, y: CY + 38, class: 'end' });
  svg.add('text', { x: 354, y: 232, class: 'end' }, 'river, 15 °C');
  // The valve: its point goes along a line beside the pipe.
  const V0 = 190, V1 = 346, VY = 262, VX = (v) => V0 + (V1 - V0) * (v - LEAST) / (MOST - LEAST);
  svg.add('path', { d: `M${V0} ${VY}H${V1}`, class: 'axis' });
  const flow = svg.add('path', { class: 'd heavy' }), grip = [svg.add('circle', { cy: VY, r: 14, class: 'd halo' }), svg.add('circle', { cy: VY, r: 8, class: 'd grip' })];
  svg.add('text', { x: V0 - 22, y: VY + 5, class: 'd end' }, 'cooling water');
  const B0 = 10, B1 = 350, BY = 288, parts = ['b', 'd'].map((c) => svg.add('rect', { y: BY, height: 30, class: `${c} area bold` })), labels = [0, 1].map(() => svg.add('text', { y: BY + 20, class: 'middle' }));

  function draw() {
    const s = state(), e = share(s), wide = 2.5 + 6 * (water - LEAST) / (MOST - LEAST);
    svg.set(made, {}, `${Math.round(e)}%`);
    svg.set(press, {}, `${say(s.bar, s.bar > 0.95 ? 1 : 2)} bar`);
    svg.set(cold, {}, `${Math.round(s.hot)} °C`);
    svg.set(tube, { d: `M300 ${CY + 84}H${CX + CW + 14}V${CY + 52}H${CX + 14}V${CY + 30}H312`, style: `stroke-width:${round(wide, 1)};stroke-linejoin:round;stroke-opacity:.8` });
    warm.to(312, CY + 30, 340, CY + 30);
    svg.set(out, {}, `${Math.round(s.out)} °C`);
    // As many dots as there is steam: full at 1 bar, a few at the lowest pressure.
    const n = Math.round(4 + 66 * Math.sqrt(s.bar));
    steam.forEach(({ x, y, e: dot }, i) => { svg.show(dot, i < n); svg.set(dot, { cx: x, cy: y }); });
    svg.set(flow, { d: `M${V0} ${VY}H${VX(water)}` });
    for (const g of grip) svg.set(g, { cx: VX(water) });
    const mid = B0 + (B1 - B0) * e / 100;
    svg.set(parts[0], { x: B0, width: mid - B0 });
    svg.set(parts[1], { x: mid, width: B1 - mid });
    svg.set(labels[0], { x: (B0 + mid) / 2 }, `power ${Math.round(e)}%`);
    svg.set(labels[1], { x: (mid + B1) / 2 }, `to the river ${100 - Math.round(e)}%`);
  }
  const open = (v) => { water = limit(Math.round(v), LEAST, MOST); };
  stage.drawn(draw);
  stage.numbers(() => `[d:Cooling water] ${water} kg for 1 kg of steam`);
  stage.handle({ at: () => [VX(water), VY], way: 'sideways', to: (x) => open(LEAST + (x - V0) / (V1 - V0) * (MOST - LEAST)), axes: [{ label: 'Cooling water', min: LEAST, max: MOST, step: 1, get: () => water, set: open, say: (v) => `${v} kilograms for each kilogram of steam` }] });
  const go = (v) => () => { water = v; stage.update(); };
  return {
    checks: { empty: () => !stage.held && state().bar <= 0.1, full: () => !stage.held && water === MOST, shut: () => !stage.held && state().bar >= 0.99 },
    solve: { empty: go(24), full: go(MOST), shut: go(LEAST) },
  };
});
