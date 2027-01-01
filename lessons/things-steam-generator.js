// A generator: a magnet turns between two coils. A finger turns it and the voltage is drawn over time, with lamps on the wires or without.
visual('things-steam-generator', (stage) => {
  // The iron of a coil gets as much of the field as the cosine of the angle says, and the voltage is how fast that changes: at 50 turns a second 325 V at most, 230 V in effect.
  const PEAK = 230 * Math.SQRT2, FULL = 50, SPAN = 0.04, LAMP = 100; // the line of time is 40 ms long; a lamp takes 100 W at 230 V
  let angle = 0, turns = 25, lamps = 0;
  const top = () => PEAK * turns / FULL, volts = (a = angle) => top() * Math.sin(a / 360 * TAU), most = () => SPAN * turns * 360;
  /** What the lamps take at this moment, in watts, and how hard the magnet has to be pushed for it, in newton meters. */
  const taken = (a = angle) => lamps * LAMP * (volts(a) / 230) ** 2, torque = (a = angle) => taken(a) / (TAU * turns);

  const W = 360, H = 318, CX = 112, CY = 88, R = 44;
  const svg = stage.svg(W, H, 'A magnet that turns between two coils with iron inside, lamps on the wires, and the voltage drawn over time');
  // The iron ring with two teeth, each with a coil.
  svg.add('path', { d: `M${CX - 92} ${CY}V${CY - 82}H${CX + 92}V${CY + 82}H${CX - 92}Z`, class: 'f', style: 'stroke-width:11;stroke-opacity:.35;stroke-linejoin:round' });
  for (const s of [-1, 1]) {
    svg.add('path', { d: `M${CX + s * 88} ${CY}H${CX + s * 50}`, class: 'f', style: 'stroke-width:30;stroke-opacity:.35;stroke-linecap:butt' });
    svg.add('path', { d: [58, 66, 74, 82].map((d) => `M${CX + s * d - 2} ${CY - 20}l4 40`).join(''), class: 'b heavy' });
  }
  const rotor = svg.group();
  rotor.add('path', { d: `M0 -17H${R - 8}A${R} ${R} 0 0 1 ${R - 8} 17H0Z`, class: 'c solid', style: 'stroke:var(--card)' });
  rotor.add('path', { d: `M0 -17H${-R + 8}A${R} ${R} 0 0 0 ${-R + 8} 17H0Z`, class: 'a solid', style: 'stroke:var(--card)' });
  const letters = ['N', 'S'].map((t) => svg.add('text', { class: 'strong middle on' }, t));
  svg.add('circle', { cx: CX, cy: CY, r: 6, class: 'f dot' });
  const REACH = 66, handle = svg.add('path', { class: 'e bold' }), grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const back = svg.arrow('d heavy');
  // Wires and lamps.
  const wires = svg.add('path', { class: 'b' });
  const bulbs = [0, 1, 2, 3].map((k) => { const x = 278, y = 26 + k * 37; return { y, glow: svg.add('circle', { cx: x, cy: y, r: 18, class: 'b solid plain' }), glass: svg.add('circle', { cx: x, cy: y, r: 11, class: 'b bold' }), cross: svg.add('path', { d: `M${x - 7.5} ${y - 7.5}l15 15m0 -15l-15 15`, class: 'b' }) }; });
  const open = svg.add('text', { x: 278, y: 92, class: 'middle' }, 'no lamp');
  const plot = stage.plot({ svg, x: [0, 40], y: [-350, 350], box: [44, 188, 346, 296], yName: 'V', numbers: false });
  for (const v of [0, 10, 20, 30, 40]) svg.add('text', { x: plot.X(v), y: 312, class: 'middle' }, v === 40 ? '40 ms' : v);
  for (const v of [-200, 200]) svg.add('text', { x: 38, y: plot.Y(v) + 4, class: 'end' }, say(v));
  const wave = svg.add('path', { class: 'b bold' }), rest = svg.add('path', { class: 'b', style: 'stroke-opacity:.35;stroke-dasharray:3 5' }), dot = svg.add('circle', { r: 5, class: 'b dot' });

  function draw() {
    const a = angle / 360 * TAU, c = Math.cos(a), s = Math.sin(a);
    svg.set(rotor.root, { transform: `translate(${CX} ${CY}) rotate(${round(angle % 360, 1)})` });
    letters.forEach((e, k) => svg.set(e, { x: CX + (k ? -1 : 1) * 24 * c, y: CY + (k ? -1 : 1) * 24 * s + 5 }));
    // The crank stands across the magnet, or its point would lie on a coil at the start.
    const gx = CX + REACH * s, gy = CY - REACH * c;
    svg.set(handle, { d: `M${CX} ${CY}L${gx} ${gy}` });
    for (const e of grip) svg.set(e, { cx: gx, cy: gy });
    const t = torque() * 24;
    if (t > 2) back.to(gx - c * 14, gy - s * 14, gx - c * (14 + t), gy - s * (14 + t), 12); else back.show(false);
    bulbs.forEach(({ glow, glass, cross }, k) => { const on = k < lamps; for (const e of [glow, glass, cross]) svg.show(e, on); svg.set(glow, { style: `fill-opacity:${round(0.08 + 0.5 * (volts() / PEAK) ** 2, 2)}` }); });
    svg.show(open, !lamps);
    svg.set(wires, { d: lamps ? `M${CX + 78} ${CY - 22}H238M238 ${Math.min(bulbs[0].y, CY - 22)}V${Math.max(bulbs[lamps - 1].y, CY - 22)}M318 ${bulbs[0].y}V166H222V${CY + 22}H${CX + 78}${bulbs.slice(0, lamps).map(({ y }) => `M238 ${y}H267M289 ${y}H318`).join('')}` : '' });
    const ms = (v) => v / 360 / turns * 1000, line = (from, to) => `M${Array.from({ length: 61 }, (_, k) => { const v = from + (to - from) * k / 60; return `${round(plot.X(ms(v)), 1)} ${round(plot.Y(volts(v)), 1)}`; }).join('L')}`;
    svg.set(wave, { d: angle ? line(0, angle) : '' });
    svg.set(rest, { d: line(angle, most()) });
    svg.set(dot, { cx: plot.X(ms(angle)), cy: plot.Y(volts()) });
  }
  const turn = (v) => { angle = limit(snap(v, 5), 0, most()); };
  stage.drawn(draw);
  stage.numbers(() => `[b:Voltage] ${say(volts(), 0)} V | The lamps take ${Math.round(taken())} W | [d:Push back] ${say(torque(), 1)} N m`);
  stage.handle({
    at: () => [CX + REACH * Math.sin(angle / 360 * TAU), CY - REACH * Math.cos(angle / 360 * TAU)],
    to: (x, y) => { const a = Math.atan2(x - CX, CY - y) / TAU * 360; turn(angle + ((a - angle) % 360 + 540) % 360 - 180); },
    axes: [{ label: 'Turn the magnet', min: 0, max: 720, step: 5, get: () => angle, set: turn, say: (v) => `${Math.round(v)} degrees` }],
  });
  stage.choice({ label: 'How fast it turns', options: ['25 turns/s', '50 turns/s'], get: () => (turns === 50 ? 1 : 0), set: (v) => { turns = v ? 50 : 25; angle = Math.min(angle, most()); } });
  stage.stepper({ label: 'Lamps', color: 'b', min: 0, max: 4, get: () => lamps, set: (v) => { lamps = v; } });
  const go = (a, n, l) => () => { turns = n ?? turns; angle = a; lamps = l ?? lamps; stage.update(); };
  const high = () => Math.abs(Math.sin(angle / 360 * TAU)) >= 0.98;
  return {
    checks: { high: () => !stage.held && high(), round: () => !stage.held && turns === 50 && angle >= 360, load: () => !stage.held && lamps === 4 && turns === 50 && high() },
    solve: { high: go(90), round: go(360, 50), load: go(450, 50, 4) },
    film: { round: async (f) => { await f.set(1, 1); await f.set(0, 360); }, load: async (f) => { await f.set(2, 4); await f.set(0, 450); } },
  };
});
