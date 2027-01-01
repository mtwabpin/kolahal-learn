// A direct current motor winds up a weight. A finger pulls the weight larger or smaller, and the voltage of the source is shared out anew between
// the resistance of the winding and the back voltage of the turning motor.
visual('engineering-motor-dc-line', (stage) => {
  const R = 1, K = 0.1, VOLTS = [12, 24]; // ohms; volts for each radian a second, and newton meters for each ampere
  let source = 1, torque = 0.5, turned = 0.4;
  const volts = () => VOLTS[source], amps = () => torque / K, back = () => volts() - R * amps(), speed = () => back() / K; // in rad/s
  const perMinute = (w) => w * 60 / TAU, stall = (v = volts()) => K * v / R, power = () => torque * speed();

  const W = 360, H = 316, svg = stage.svg(W, H, 'A winch with a weight, the circuit of its motor, and a line of speed against torque');
  const [CX, CY, DRUM] = [62, 36, 24], ROPE = CX + DRUM;
  svg.add('path', { d: 'M20 12V214', class: 'f' });
  const marks = Array.from({ length: 9 }, () => svg.add('path', { class: 'f' }));
  const rope = svg.add('path', { class: 'f bold' });
  svg.add('circle', { cx: CX, cy: CY, r: DRUM, class: 'f bold', style: 'fill:var(--card)' });
  const spokes = svg.add('path', { class: 'f bold' });
  const TOP = 104, size = () => (torque ? 16 + torque * 32 : 0), box = svg.add('rect', { rx: 5, class: 'b area' });
  const knob = [svg.add('circle', { cx: ROPE, r: 14, class: 'b halo' }), svg.add('circle', { cx: ROPE, r: 8, class: 'b grip' })], foot = () => TOP + Math.max(size(), 10);

  // The circuit, and beside it the voltage that lies on each part, as heights.
  svg.add('path', { d: 'M158 91V16H230V200H158V125', class: 'f bold' });
  svg.add('circle', { cx: 158, cy: 108, r: 17, class: 'f bold', style: 'fill:var(--card)' });
  svg.add('path', { d: 'M153 101H163M158 96V106M153 116H163', class: 'f bold' });
  const given = svg.add('text', { x: 178, y: 113, class: '' });
  svg.add('rect', { x: 221, y: 36, width: 18, height: 42, rx: 2, class: 'c bold', style: 'fill:var(--card)' });
  svg.add('circle', { cx: 230, cy: 146, r: 20, class: 'd bold', style: 'fill:var(--card)' });
  svg.add('text', { x: 230, y: 151, class: 'd strong middle' }, 'M');
  const flow = svg.arrow('e heavy'), LOW = 200, UNIT = 184 / 24;
  const lost = svg.add('rect', { x: 262, width: 18, class: 'c area' }), kept = svg.add('rect', { x: 262, width: 18, class: 'd area' });
  const tl = svg.add('text', { x: 288, class: 'c strong' }), tk = svg.add('text', { x: 288, class: 'd strong' });
  const plot = stage.plot({ svg, x: [0, 2.4], y: [0, 2500], box: [44, 228, 346, 294], xStep: 0.4, yStep: 1000 });
  svg.add('text', { x: 352, y: 223, class: 'end' }, 'torque in N·m');
  svg.add('text', { x: 8, y: 223 }, 'turns per minute');
  const area = svg.add('rect', { class: 'b area plain' }), lineOf = plot.curve((t) => perMinute((volts() - R * t / K) / K), 'e bold');
  const dot = svg.add('circle', { r: 7, class: 'e dot' });

  function move() {
    let d = '';
    for (let k = 0; k < 3; k++) { const a = turned + k * TAU / 6; d += `M${round(CX - 20 * Math.cos(a), 1)} ${round(CY - 20 * Math.sin(a), 1)}L${round(CX + 20 * Math.cos(a), 1)} ${round(CY + 20 * Math.sin(a), 1)}`; }
    svg.set(spokes, { d });
    // The picture goes up with the weight, so the marks on the wall go down.
    marks.forEach((m, i) => { const y = 14 + (i * 22 + turned * DRUM * 0.5) % 198; svg.set(m, { d: `M14 ${round(y, 1)}H26` }); });
  }
  stage.drawn(() => {
    const s = size(), i = amps(), e = back();
    svg.set(rope, { d: `M${ROPE} ${CY}V${TOP}` });
    svg.set(box, { x: ROPE - 10 - s * 0.24, y: TOP, width: s ? 20 + s * 0.48 : 0, height: s });
    for (const k of knob) svg.set(k, { cy: foot() });
    svg.set(given, {}, `${volts()} V`);
    flow.to(194 - i * 0.9 - 4, 16, 194 + i * 0.9 + 4, 16);
    const top = LOW - volts() * UNIT, mid = LOW - e * UNIT;
    svg.set(lost, { y: top, height: mid - top });
    svg.set(kept, { y: mid, height: LOW - mid });
    svg.set(tl, { y: limit((top + mid) / 2 + 5, 21, 178) }, i ? `${say(R * i, 1)} V` : '');
    svg.set(tk, { y: limit((mid + LOW) / 2 + 5, 40, LOW) }, e > 0.01 ? `${say(e, 1)} V` : '');
    lineOf.redo();
    const [x, y] = [plot.X(torque), plot.Y(perMinute(speed()))];
    svg.set(area, { x: plot.left, y, width: x - plot.left, height: plot.bottom - y });
    svg.set(dot, { cx: x, cy: y });
    move();
  });
  stage.motion((s) => { if (speed() > 0.1) { turned = (turned + s * speed() / 60) % (TAU * 88); move(); } });
  stage.numbers(() => `[e:${say(amps(), 0)} A] | ${Math.round(perMinute(speed()) / 10) * 10} turns/min | [b:power] ${say(power(), 0)} W`);
  const set = (v) => { torque = limit(snap(v, 0.1), 0, stall()); };
  stage.handle({ at: () => [ROPE, foot()], to: (x, y) => set((y - TOP - 16) / 32), way: 'upright', axes: [{ label: 'Torque of the weight', min: 0, max: 2.4, step: 0.1, get: () => torque, set, say: (v) => `${say(v)} N·m` }] });
  stage.choice({ label: 'Voltage of the source', options: ['12 V', '24 V'], get: () => source, set: (i) => { source = i; set(torque); } });
  const solve = (t) => () => { source = 1; set(t); stage.update(); }, is24 = (t) => source === 1 && Math.abs(torque - t) < 0.01;
  return {
    checks: { free: () => is24(0), stall: () => is24(2.4), power: () => !stage.held && is24(1.2) },
    solve: { free: solve(0), stall: solve(2.4), power: solve(1.2) },
  };
});
