// One gram of water under a piston. A finger gives it heat, and it boils and lifts the piston, with a weight on it or without. Values from the steam tables (IAPWS-IF97).
visual('things-steam-boils', (stage) => {
  // For each pressure in bar: where water boils, the heat from 20 °C to there and the heat of boiling in kJ for a gram, and what a gram of steam takes up in cm³.
  const AIR = [{ bar: 1, hot: 100, warm: 0.334, boil: 2.257, room: 1694, kg: 0 }, { bar: 2, hot: 120, warm: 0.421, boil: 2.202, room: 886, kg: 51 }, { bar: 5, hot: 152, warm: 0.556, boil: 2.108, room: 375, kg: 204 }, { bar: 10, hot: 180, warm: 0.679, boil: 2.014, room: 194, kg: 459 }];
  const AREA = 50, CM = 5.6, MOST = 2.7; // the piston in cm², units for 1 cm, and kJ at the end of the bar
  let load = 0, heat = 0;
  const now = () => AIR[load], steam = () => limit((heat - now().warm) / now().boil, 0, 1), degrees = () => (heat >= now().warm ? now().hot : 20 + (now().hot - 20) * heat / now().warm);
  /** How high the piston stands, in cm: nearly all of it is steam, for a gram of water fills 0.02 cm. */
  const high = () => (1 - steam()) * 0.02 + steam() * now().room / AREA;

  const W = 360, H = 326, L = 36, R = 172, FLOOR = 276, BAR = 306, B0 = 24, B1 = 336;
  const svg = stage.svg(W, H, 'A cylinder with a drop of water under a piston, a thermometer, and a bar for the heat that went in');
  const gas = svg.add('rect', { x: L, width: R - L, class: 'a area plain' });
  const dots = Array.from({ length: 90 }, (_, i) => ({ u: Math.abs(Math.sin(i * 12.9898 + 1) * 43758.5453) % 1, v: (i + 0.5) / 90, e: svg.add('circle', { r: 1.9, class: 'a solid plain' }) }));
  const film = svg.add('rect', { x: L, width: R - L, class: 'a solid plain' });
  svg.add('path', { d: `M${L} 62V${FLOOR}H${R}V62`, class: 'f heavy' });
  const bubbles = Array.from({ length: 9 }, (_, i) => svg.add('circle', { cx: L + 10 + i * 14.5, cy: FLOOR - 4, r: 2.6, style: 'fill:var(--card);stroke:none' }));
  const piston = svg.group();
  piston.add('rect', { x: L + 2, y: -11, width: R - L - 4, height: 11, rx: 2, class: 'f solid', style: 'stroke:var(--card)' });
  piston.add('path', { d: `M${(L + R) / 2} -11V-16`, class: 'f heavy' });
  const weights = [1, 2, 3].map((k) => { const g = piston.group(), w = 44 + k * 16, h = 10 + k * 7; g.add('rect', { x: (L + R - w) / 2, y: -16 - h, width: w, height: h, rx: 4, class: 'e solid', style: 'stroke:var(--card)' }); g.add('text', { x: (L + R) / 2, y: -16 - h / 2 + 5, class: 'middle on' }, `${AIR[k].kg} kg`); return g; });
  const scale = svg.add('path', { class: 'f' }), tall = svg.add('text', { x: R + 16, class: 'strong' });
  // The thermometer, and what the steam does to the piston.
  const TX = 322, T0 = 246, T = (d) => T0 - d * 1.02;
  svg.add('rect', { x: TX - 7, y: T(200), width: 14, height: T0 - T(200) + 8, rx: 7, class: 'f' });
  svg.add('circle', { cx: TX, cy: T0 + 10, r: 11, class: 'c solid plain' });
  const red = svg.add('rect', { x: TX - 4, width: 8, class: 'c solid plain' }), degree = svg.add('text', { x: TX - 14, class: 'c strong end' });
  svg.add('path', { d: [0, 50, 100, 150, 200].map((d) => `M${TX + 9} ${T(d)}h6`).join(''), class: 'f' });
  const state = svg.add('text', { x: (L + R) / 2, y: 46, class: 'a middle' });
  // The heat: first to warm the water, then to boil it.
  svg.add('rect', { x: B0, y: BAR - 7, width: B1 - B0, height: 14, rx: 7, class: 'f' });
  const X = (k) => B0 + (B1 - B0) * k / MOST, given = svg.add('rect', { x: B0, y: BAR - 7, height: 14, rx: 7, class: 'b solid plain' }), marks = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  const grip = [svg.add('circle', { cy: BAR, r: 15, class: 'b halo' }), svg.add('circle', { cy: BAR, r: 9, class: 'b grip' })];

  function draw() {
    const s = steam(), h = high() * CM, water = (1 - s) * 7, top = FLOOR - Math.max(h, water);
    svg.set(gas, { y: top, height: FLOOR - top });
    svg.set(film, { y: FLOOR - water, height: water });
    // The same dots share the room, so they are closer together under a weight.
    dots.forEach(({ u, v, e }, i) => { const on = (i * 37) % 90 < s * dots.length && h > 5; svg.show(e, on); if (on) svg.set(e, { cx: L + 5 + u * (R - L - 10), cy: top + 3 + v * Math.max(h - water - 6, 0) }); });
    bubbles.forEach((b) => svg.show(b, s > 0 && water > 3.5));
    svg.set(piston.root, { transform: `translate(0 ${round(top, 1)})` });
    weights.forEach((g, k) => svg.show(g, load === k + 1));
    svg.set(scale, { d: h > 12 ? `M${R + 8} ${FLOOR}V${round(top, 1)}M${R + 4} ${FLOOR}h8M${R + 4} ${round(top, 1)}h8` : '' });
    svg.set(tall, { y: FLOOR - Math.max(h, 20) / 2 + 5 }, h > 12 ? `${say(high(), high() < 10 ? 1 : 0)} cm` : '');
    const d = degrees();
    svg.set(red, { y: T(d), height: T0 - T(d) + 6 });
    svg.set(degree, { y: T(d) + 5 }, `${Math.round(d)} °C`);
    svg.set(state, {}, s === 0 ? 'water' : s > 0.999 ? 'all steam' : 'water boils');
    svg.set(given, { width: Math.max(X(heat) - B0, 1) });
    svg.set(marks, { d: `M${X(now().warm)} ${BAR - 11}v22M${X(now().warm + now().boil)} ${BAR - 11}v22` });
    for (const e of grip) svg.set(e, { cx: X(heat) });
  }
  const warm = (v) => { heat = limit(round(v, 3), 0, now().warm + now().boil); };
  stage.drawn(draw);
  stage.numbers(() => `[b:Heat] ${say(heat, 1)} kJ | Pressure ${now().bar} bar | [a:Steam] ${say(steam() * now().room, 0)} cm³`);
  stage.handle({ at: () => [X(heat), BAR], way: 'sideways', to: (x) => warm((x - B0) / (B1 - B0) * MOST), axes: [{ label: 'Heat for the water', min: 0, max: MOST, step: 0.02, get: () => heat, set: warm, say: (v) => `${say(v, 1)} kilojoules, ${Math.round(degrees())} degrees` }] });
  stage.choice({ label: 'What lies on the piston', options: ['0 kg', '51 kg', '204 kg', '459 kg'], get: () => load, set: (v) => { if (v !== load) { load = v; heat = 0; } } });
  const go = (k, h) => () => { load = k; warm(h ?? 9); stage.update(); };
  return {
    checks: { steam: () => !stage.held && load === 0 && steam() > 0.99, liquid: () => !stage.held && load === 3 && steam() === 0 && degrees() >= 140, lift: () => !stage.held && load === 3 && steam() > 0.99 },
    solve: { steam: go(0), liquid: go(3, 0.56), lift: go(3) },
    film: { liquid: async (f) => { await f.set(1, 3); await f.set(0, 0.56); } },
  };
});
