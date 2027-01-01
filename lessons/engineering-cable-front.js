// A battery is switched onto a long coaxial cable. A finger pulls the front of the voltage along it, and changes the inner wire in the cut: the current is fixed by the cable, long before the far end is reached.
visual('engineering-cable-front', (stage) => {
  const LONG = 20, VOLTS = 10, OUTER = 7, FILL = [1.5, 1]; // m, V, mm inside the shield, and how many times slower than in empty space
  let front = 5, wire = 2, fill = 0;
  const ohms = () => 59.96 / FILL[fill] * Math.log(OUTER / wire), speed = () => 0.2998 / FILL[fill], amps = () => (front ? VOLTS / ohms() : 0); // Ω, m/ns, A

  const W = 360, H = 306, svg = stage.svg(W, H, 'A coaxial cable cut across, the current from the battery, and the cable lengthwise with the front of the voltage');
  const CX = 80, CY = 84, MM = 9.4, R = OUTER * MM; // 18.8 units for 1 mm, so MM for each mm of a diameter
  svg.add('circle', { cx: CX, cy: CY, r: R + 5, class: 'f solid plain', style: 'fill-opacity:.5' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'card', style: 'fill:var(--card)' });
  const between = svg.add('circle', { cx: CX, cy: CY, r: R, class: 'd area plain' }), core = svg.add('circle', { cx: CX, cy: CY, class: 'b area bold' });
  const halo = svg.add('circle', { cy: CY, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: CY, r: 8, class: 'b grip' });
  svg.add('text', { x: 176, y: 30 }, 'current from the battery in A');
  const I0 = 178, IW = 420, bar = svg.add('rect', { x: I0, y: 42, height: 26, class: 'c area' });
  svg.add('path', { d: `M${I0} 36V74H${I0 + 0.4 * IW}`, class: 'axis', style: 'fill:none' });
  for (const a of [0, 0.1, 0.2, 0.3, 0.4]) { svg.add('path', { d: `M${I0 + a * IW} 74v5`, class: 'axis' }); svg.add('text', { x: I0 + a * IW, y: 94, class: 'middle' }, a); }
  svg.add('text', { x: I0, y: 126, class: 'strong' }, 'V ÷ I');
  const law = svg.add('text', { x: I0 + 42, y: 126, class: 'strong' });
  // The cable lengthwise, cut open.
  const X0 = 46, PX = 14.6, X1 = X0 + LONG * PX, TOP = 196, MID = 226, LOW = 256;
  for (const y of [TOP, LOW]) svg.add('path', { d: `M${X0} ${y}H${X1}`, class: 'f heavy' });
  svg.add('path', { d: `M${X0} ${MID}H${X1}`, class: 'b bold' });
  const full = [0, 1].map(() => svg.add('rect', { x: X0, height: 24, class: 'a area plain' })), charges = svg.add('path', { class: 'c bold' }), other = svg.add('path', { class: 'a bold' });
  svg.add('path', { d: `M${X0} ${MID}H20V236M10 236H30M14 242H26M20 242V${LOW}H${X0}`, class: 'f bold', style: 'fill:none' });
  svg.add('text', { x: 20, y: 216, class: 'middle' }, '10 V');
  const edge = svg.add('path', { class: 'e bold' }), runs = svg.arrow('e bold'), time = svg.add('text', { class: 'middle strong e', y: 290 });
  const ring = svg.add('circle', { cy: 176, r: 14, class: 'e halo' }), knob = svg.add('circle', { cy: 176, r: 8, class: 'e grip' });
  stage.drawn(() => {
    const r = wire * MM, x = X0 + front * PX;
    svg.set(core, { r });
    svg.set(between, { style: fill ? 'fill-opacity:.04' : null });
    for (const c of [halo, grip]) svg.set(c, { cx: CX + r });
    svg.set(bar, { width: amps() * IW });
    svg.set(law, {}, `≈ ${say(ohms(), 0)} Ω`);
    full.forEach((e, i) => svg.set(e, { y: i ? MID + 3 : TOP + 3, width: x - X0 }));
    // Plus on the inner wire, minus on the shield. The charge for each meter is the current divided by the speed.
    let p = '', m = '';
    const step = 20.3 * speed() / (amps() || 1);
    for (let q = X0 + step / 2; q < x - 5; q += step) { p += `M${round(q - 3.5, 1)} ${MID - 8}h7m-3.5 -3.5v7`; m += `M${round(q - 3.5, 1)} ${TOP + 8}h7M${round(q - 3.5, 1)} ${LOW - 8}h7`; }
    svg.set(charges, { d: p });
    svg.set(other, { d: m });
    svg.set(edge, { d: `M${x} 184V${LOW}` });
    if (front < LONG - 1.5) runs.to(x + 12, 176, x + 34, 176, 9); else runs.show(false);
    svg.set(time, { x: limit(x, 40, 320) }, `${say(front / speed(), 0)} ns`);
    for (const c of [ring, knob]) svg.set(c, { cx: x });
  });
  stage.numbers(() => `[b:inner wire] ${say(wire, 1)} mm | [e:front] ${say(front, 1)} m in ${say(front / speed(), 0)} ns | ${say(speed() * 100, 0)} cm/ns`);
  const thick = (d) => { wire = limit(snap(d, 0.1), 1, 3.6); }, go = (m) => { front = limit(snap(m, 0.5), 0, LONG); };
  stage.handle({ at: () => [CX + wire * MM, CY], to: (x) => thick((x - CX) / MM), way: 'sideways', axes: [{ label: 'Thickness of the inner wire', min: 1, max: 3.6, step: 0.1, get: () => wire, set: thick, say: (v) => `${say(v, 1)} mm` }] });
  stage.handle({ at: () => [X0 + front * PX, 176], to: (x) => go((x - X0) / PX), way: 'sideways', axes: [{ label: 'Front of the voltage', min: 0, max: LONG, step: 0.5, get: () => front, set: go, say: (v) => `${say(v, 1)} m` }] });
  stage.choice({ label: 'Insulation', options: ['Plastic inside', 'Air inside'], get: () => fill, set: (i) => { fill = i; } });
  const solve = (d, f, m) => () => { [wire, fill, front] = [d, f, m]; stage.update(); };
  return {
    checks: { end: () => !stage.held && front > LONG - 0.1, thin: () => !stage.held && !fill && front > 0 && amps() < 0.15, air: () => !stage.held && fill === 1 && ohms() > 45 && ohms() < 55 },
    solve: { end: solve(2, 0, LONG), thin: solve(1.1, 0, LONG), air: solve(3, 1, LONG) },
  };
});
