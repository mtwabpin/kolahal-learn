// A coil between two magnets, seen from the end of its axis: two wires with currents in opposite directions, and the force on each.
// The person reverses the current at the right moment, or a commutator does.
visual('physics-motor-coil', (stage) => {
  const PUSH = 12, DRAG = 1.8, AHEAD = 0.02; // how strongly it is turned, and braked; where it rests a little past upright
  let on = false, way = 1, own = 0, angle = 0.35, speed = 0, turned = 0, rest = false;
  /** The current in the wire with the ring, 1 for toward the eye. The commutator gives it the sign of the side it is on. */
  const current = () => (on ? way * (own ? Math.sign(Math.cos(angle)) || 1 : 1) : 0);
  /** The force is up on a wire with the current toward the eye, and down on the other. It turns best when the coil lies flat. */
  const torque = () => PUSH * current() * Math.cos(angle), rad = (d) => d * TAU / 360;

  const W = 360, H = 284, CX = 180, CY = 142, R = 70, LONG = 44;
  const svg = stage.svg(W, H, 'A coil between the north end of one magnet and the south end of another, seen from the end of its axis');
  for (const [x, c, name] of [[0, 'c', 'N'], [304, 'a', 'S']]) {
    svg.add('rect', { x, y: 62, width: 56, height: 160, rx: 4, class: `${c} area` });
    svg.add('text', { x: x + 28, y: CY + 6, class: `${c} strong middle`, style: 'font-size:22px' }, name);
  }
  for (const y of [78, 110, 142, 174, 206]) svg.add('path', { d: `M62 ${y}H298M292 ${y - 4}l6 4l-6 4`, class: 'f', style: 'stroke-opacity:.45' });
  const bar = svg.add('path', { class: 'b heavy' }), ring = svg.group(), brushes = svg.group();
  const [ex, ey] = [round(19 * Math.cos(rad(76))), round(19 * Math.sin(rad(76)))];
  for (const s of [0, 180]) ring.add('path', { d: `M${ex} ${-ey}A19 19 0 0 1 ${ex} ${ey}`, class: s ? 'f' : 'b', style: 'stroke-width:7', transform: `rotate(${s})` });
  for (const s of [-1, 1]) brushes.add('rect', { x: CX + (s > 0 ? 23 : -37), y: CY - 6, width: 14, height: 12, rx: 2, class: 'f solid plain' });
  svg.add('circle', { cx: CX, cy: CY, r: 4, class: 'f solid' });
  const wires = [1, -1].map((side) => {
    const g = svg.group(), arrow = svg.arrow('d heavy');
    if (side > 0) g.add('circle', { r: 19, class: 'b halo' });
    g.add('circle', { r: 13, class: 'b bold', style: 'fill:var(--card)' });
    return { side, arrow, g, dot: g.add('circle', { r: 4.5, class: 'b solid' }), cross: g.add('path', { d: 'M-6 -6L6 6M6 -6L-6 6', class: 'b bold' }) };
  });

  function draw() {
    const c = current(), [ux, uy] = [Math.cos(angle), -Math.sin(angle)];
    svg.set(bar, { d: `M${CX - R * ux} ${CY - R * uy}L${CX + R * ux} ${CY + R * uy}` });
    svg.set(ring.root, { transform: `translate(${CX} ${CY}) rotate(${round(-angle * 360 / TAU)})` });
    svg.show(ring, own === 1);
    svg.show(brushes, own === 1);
    for (const w of wires) {
      const x = CX + w.side * R * ux, y = CY + w.side * R * uy, i = c * w.side;
      svg.set(w.g.root, { transform: `translate(${round(x)} ${round(y)})` });
      svg.show(w.dot, i > 0);
      svg.show(w.cross, i < 0);
      if (i) w.arrow.to(x, y - i * 15, x, y - i * (15 + LONG), 13); else w.arrow.show(false);
    }
    if (on && !rest && !motion.on && !stage.calm) motion.go();
  }
  const motion = stage.motion((s) => {
    if (!on || rest) { motion.rest(); return; }
    // Small steps, so that it is the same on every phone.
    for (let k = 0; k < 4; k++) {
      speed += (torque() - DRAG * speed) * s / 4;
      angle += speed * s / 4;
      turned += speed * s / 4 / TAU;
    }
    if (!own && Math.abs(speed) < 0.06 && Math.abs(Math.cos(angle)) < 0.05) { settle(); motion.rest(); }
    stage.update();
  }, { go: false });
  /** Upright and still: the forces pull the coil apart and no longer turn it. */
  function settle() { angle = Math.round((angle - TAU / 4) / (TAU / 2)) * TAU / 2 + TAU / 4 + AHEAD; speed = 0; rest = true; }
  /** Nothing moves when animations are off: then it goes at once to where it would come to rest. */
  function jump() {
    const to = angle + 0.1, next = TAU / 4 * (way > 0 ? 1 : 3), goal = next + Math.ceil((to - next) / TAU) * TAU;
    turned += (goal - angle) / TAU;
    angle = goal;
    settle();
  }
  function press() {
    if (!on) on = true; else way = -way;
    if (stage.calm) { if (own) turned = 3; else jump(); return; }
    // From rest it needs a small start, as its own swing gives it when the current is reversed in time.
    if (rest) speed = 0.8;
    rest = false;
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Current] ${on ? 'on' : 'off'} | Turns: ${say(Math.abs(turned), 1)}`);
  const hand = (a) => { [angle, speed, turned, rest] = [a, 0, 0, false]; };
  stage.handle({
    at: () => [CX + R * Math.cos(angle), CY - R * Math.sin(angle)],
    to: (x, y) => { let by = Math.atan2(CY - y, x - CX) - angle; by -= Math.round(by / TAU) * TAU; hand(angle + by); },
    axes: [{ label: 'Coil, turned by hand', min: 0, max: 360, step: 5, get: () => ((angle * 360 / TAU) % 360 + 360) % 360, set: (v) => hand(rad(v)), say: (v) => `${say(v, 0)}°` }],
  });
  stage.buttons([[() => (on ? 'Reverse the current' : 'Switch the current on'), press]]);
  const setOwn = (i) => { if (i === own) return; [own, turned, rest] = [i, 0, false]; if (on && stage.calm) { if (own) turned = 3; else jump(); } };
  stage.choice({ label: 'Who reverses the current', options: ['You reverse it', 'A commutator'], get: () => own, set: setOwn });
  return {
    checks: { stop: () => on && !own && rest, go: () => on && !own && Math.abs(turned) >= 1, run: () => on && own === 1 && Math.abs(turned) >= 3 },
    solve: {
      stop: () => { [on, way, own, angle, turned] = [true, 1, 0, TAU / 4, 0]; settle(); stage.update(); },
      go: () => { [on, way, own, angle, turned] = [true, 1, 0, TAU / 4, 1]; settle(); stage.update(); },
      run: () => { [on, way, own, angle, rest, turned] = [true, 1, 1, 0.6, false, 3]; stage.update(); },
    },
    film: {
      stop: (f) => f.press('Switch the current on', 4),
      go: async (f) => { for (let k = 0; k < 3; k++) await f.press('Reverse the current', 1); },
      run: async (f) => { await f.set(2, 1); await f.wait(5); },
    },
  };
});
