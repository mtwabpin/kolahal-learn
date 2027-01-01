// A house with a heat pump. The larger the warm surface in the room, the less warm its water has to be, and the less work the heat pump needs for the same heat.
visual('engineering-steam-warm-floor', (stage) => {
  const ROOM = 20, LOSS = 150, GIVES = 10, GOOD = 0.5, STEP = 5, K = 273.15; // W for each degree outside, W for a degree and m², the part of the best possible, degrees lost at each heat exchanger
  let area = 10, out = 0;
  function house(a = area, o = out) {
    const need = LOSS * (ROOM - o), water = ROOM + need / (GIVES * a), hot = water + STEP, cold = o - STEP;
    const gain = GOOD * (hot + K) / (hot - cold), power = need / gain;
    return { need, water, gain, power };
  }
  const W = 360, H = 318, GROUND = 206, svg = stage.svg(W, H, 'A house cut open, with a heat pump beside it, a warm surface along its floor that can be made longer, and a thermometer outside');
  svg.add('path', { d: `M0 ${GROUND + 12}H360V${GROUND + 26}H0Z`, class: 'f area plain' });
  svg.add('path', { d: 'M108 74L230 14L352 74', class: 'f heavy', style: 'stroke-linejoin:round' });
  svg.add('path', { d: `M120 72V${GROUND + 12}H342V72`, class: 'f heavy' });
  svg.add('rect', { x: 123, y: 74, width: 216, height: GROUND - 74, class: 'c area plain', style: 'fill-opacity:.08' });
  const F0 = 130, FULL = 198, X = (a) => F0 + a / 60 * FULL, TEMP = (t) => 113 - t * 2.9;
  // The machine outside, with its fan.
  svg.add('rect', { x: 58, y: 166, width: 46, height: 46, rx: 5, class: 'e bold', style: 'fill:var(--card)' });
  svg.add('circle', { cx: 81, cy: 189, r: 16, class: 'e' });
  svg.add('path', { d: 'M81 189C76 180 80 175 84 175C86 181 84 185 81 189C90 186 94 191 93 195C87 196 83 193 81 189C82 198 77 202 73 200C73 194 77 190 81 189Z', class: 'e solid plain' });
  svg.add('path', { d: `M104 203H${F0}`, class: 'c bold' });
  const ray = Array.from({ length: 11 }, () => svg.arrow('c bold'));
  const strip = svg.add('rect', { x: F0, y: GROUND - 9, height: 18, rx: 5, class: 'c solid plain' });
  const says = svg.add('text', { x: 232, y: 64, class: 'strong middle' }, 'room: 20 °C'), water = svg.add('text', { x: 232, y: 98, class: 'c strong middle' }), size = svg.add('text', { x: 232, y: 117, class: 'middle' });
  const grip = [svg.add('circle', { cy: GROUND, r: 14, class: 'e halo' }), svg.add('circle', { cy: GROUND, r: 8, class: 'e grip' })];
  // The thermometer outside.
  svg.add('path', { d: `M28 ${TEMP(16)}V${TEMP(-16)}`, class: 'f', style: 'stroke-width:3' });
  for (const t of [-15, 0, 15]) svg.add('path', { d: `M22 ${TEMP(t)}h12`, class: 'f' });
  const red = svg.add('path', { class: 'a', style: 'stroke-width:5;stroke-linecap:round' }), knob = [svg.add('circle', { cx: 28, r: 14, class: 'a halo' }), svg.add('circle', { cx: 28, r: 8, class: 'a grip' })], air = svg.add('text', { class: 'a strong' });
  svg.add('text', { x: 8, y: 48 }, 'outside');
  // Where the heat comes from, in kW.
  const B0 = 12, PER = 62, BY = 266, part = ['b', 'a'].map((c) => [svg.add('rect', { y: BY, height: 24, class: `${c} area bold` }), svg.add('text', { y: BY + 17, class: 'middle' })]);
  const need = svg.add('text', { x: B0, y: 256 });
  svg.add('text', { x: B0, y: 308, class: 'b' }, 'electricity'); svg.add('text', { x: 348, y: 308, class: 'a end' }, 'heat from the air outside');

  function draw() {
    const s = house(), end = X(area), warm = limit((s.water - ROOM) / 50, 0.05, 1);
    svg.set(strip, { width: end - F0, style: `fill-opacity:${round(0.3 + 0.7 * warm, 2)}` });
    const n = Math.max(2, Math.round(area / 6));
    ray.forEach((r, i) => { const x = F0 + (i + 0.5) / n * (end - F0); if (i < n) r.to(x, GROUND - 13, x, GROUND - 13 - 10 - 44 * warm, 8); else r.show(false); });
    for (const e of grip) svg.set(e, { cx: end });
    svg.set(water, {}, `water: ${Math.round(s.water)} °C`);
    svg.set(size, {}, `warm surface: ${Math.round(area)} m²`);
    svg.set(red, { d: `M28 ${TEMP(-16)}V${TEMP(out)}` });
    for (const e of knob) svg.set(e, { cy: TEMP(out) });
    svg.set(air, { x: 47, y: TEMP(out) + 5 }, `${say(out)} °C`);
    svg.set(need, {}, `The house loses ${say(s.need / 1000, 1)} kW, and gets as much:`);
    const e = s.power / 1000, all = s.need / 1000;
    [[0, e], [e, all]].forEach(([a, b], i) => { svg.set(part[i][0], { x: B0 + a * PER, width: (b - a) * PER }); svg.show(part[i][1], (b - a) * PER > 30); svg.set(part[i][1], { x: B0 + (a + b) / 2 * PER }, say(b - a, 1)); });
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = house(); return `1 kWh of electricity gives **${say(s.gain, 1)} kWh** of heat`; });
  const setArea = (a) => { area = limit(Math.round(a), 10, 60); }, setOut = (o) => { out = limit(Math.round(o), -15, 15); };
  stage.handle({ at: () => [X(area), GROUND], to: (x) => setArea((x - F0) / FULL * 60), way: 'sideways', axes: [{ label: 'Warm surface', min: 10, max: 60, step: 1, get: () => area, set: setArea, say: (a) => `${a} square meters` }] });
  stage.handle({ at: () => [28, TEMP(out)], to: (x, y) => setOut((113 - y) / 2.9), way: 'upright', axes: [{ label: 'Temperature outside', min: -15, max: 15, step: 1, get: () => out, set: setOut, say: (o) => `${say(o)} degrees` }] });
  const free = (f) => () => !stage.held && f();
  const go = (a, o) => () => { [area, out] = [a, o]; stage.update(); };
  return {
    checks: { four: free(() => out <= 0 && house().gain >= 3.95), frost: free(() => out <= -10 && house().power <= 1500), mild: free(() => area <= 12 && house().gain >= 3.95) },
    solve: { four: go(50, 0), frost: go(56, -10), mild: go(10, 10) },
  };
});
