// A jet of water runs along a curved vane. A finger turns the way it leaves, and the arrows show the momentum that comes, that goes, and the push that is left for the vane.
visual('engineering-flow-vane', (stage) => {
  const RHO = 1000, AREA = 5e-4; // kg/m³, m²
  let turn = 40, v = 10;
  const mass = () => RHO * AREA * v, flux = () => mass() * v; // kg/s, and the momentum it brings each second, N
  /** The push of the water on the vane: what comes in minus what goes out. x to the right, y up. */
  const push = (deg = turn) => { const t = deg * Math.PI / 180; return [flux() * (1 - Math.cos(t)), -flux() * Math.sin(t)]; };

  const W = 360, H = 282, CX = 126, CY = 158, R = 46, OUT = 62, SCALE = 0.8;
  const svg = stage.svg(W, H, 'A jet of water comes from the left, runs along a curved vane and leaves it in another direction');
  svg.add('path', { d: `M4 ${CY + R - 17}H34L46 ${CY + R - 9}V${CY + R + 9}L34 ${CY + R + 17}H4Z`, class: 'f area' });
  const box = svg.add('path', { class: 'f dashed' }), vane = svg.add('path', { class: 'f', style: 'stroke-width:6' });
  const water = svg.add('path', { class: 'a', style: 'stroke-width:14;stroke-opacity:.35;stroke-linecap:butt' });
  const dots = Array.from({ length: 26 }, () => svg.add('circle', { r: 2.6, class: 'a solid plain' }));
  const force = svg.arrow('c heavy'), name = svg.add('text', { class: 'c strong' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  // The same three as arrows from one point: each is newtons, the momentum of one second.
  const OX = 290, OY = 118;
  svg.add('text', { x: 356, y: 20, class: 'end' }, 'momentum each second');
  svg.add('text', { x: 296, y: 38, class: 'a end' }, 'comes in');
  svg.add('text', { x: 356, y: 38, class: 'b end' }, 'goes out');
  const inward = svg.arrow('a bold'), outward = svg.arrow('b bold'), rest = svg.arrow('c bold');
  svg.add('circle', { cx: OX, cy: OY, r: 3, class: 'f dot' });
  const left = svg.add('text', { x: OX, y: OY + 20, class: 'c middle' }, 'left for the vane');

  /** A place on the way of the water: s units from the nozzle, and its distance to the middle of the jet. */
  const BEFORE = CX - 46;
  function spot(s) {
    const t = turn * Math.PI / 180, arc = R * t;
    if (s < BEFORE) return [46 + s, CY + R];
    if (s < BEFORE + arc) { const q = (s - BEFORE) / R; return [CX + R * Math.sin(q), CY + R * Math.cos(q)]; }
    const l = s - BEFORE - arc;
    return [CX + R * Math.sin(t) + l * Math.cos(t), CY + R * Math.cos(t) - l * Math.sin(t)];
  }
  const whole = () => BEFORE + R * turn * Math.PI / 180 + OUT, end = () => spot(whole());
  let phase = 0;
  function draw() {
    const t = turn * Math.PI / 180, l = whole(), line = Array.from({ length: 61 }, (_, k) => spot((l + 26) * k / 60).map((q) => round(q, 1)).join(' '));
    svg.set(water, { d: `M${line.join('L')}` });
    dots.forEach((dot, k) => { const s = (k + phase) * 13; svg.show(dot, s < l + 26); if (s < l + 26) { const [x, y] = spot(s); svg.set(dot, { cx: x, cy: y }); } });
    const wall = (q, r) => `${round(CX + r * Math.sin(q), 1)} ${round(CY + r * Math.cos(q), 1)}`;
    svg.set(vane, { d: `M${Array.from({ length: 31 }, (_, k) => wall(t * k / 30, R + 11)).join('L')}` });
    svg.set(box, { d: `M${CX - 34} ${CY - R - 30}H${CX + R + 22}V${CY + R + 24}H${CX - 34}Z` });
    // The push goes straight out from the middle of the arc.
    const [fx, fy] = push(), f = Math.hypot(fx, fy), k = SCALE, [mx, my] = [CX + (R + 14) * Math.sin(t / 2), CY + (R + 14) * Math.cos(t / 2)];
    if (f > 1) force.to(mx, my, mx + fx * k, my - fy * k, 14); else force.show(false);
    svg.show(name, f > 1);
    svg.set(name, { x: limit(mx + fx * k + 8, 0, 300), y: limit(my - fy * k + 8, 0, H - 4) }, `${say(f, 0)} N`);
    const p = flux();
    inward.to(OX, OY, OX + p, OY, 9);
    outward.to(OX, OY, OX + p * Math.cos(t), OY - p * Math.sin(t), 9);
    const aside = turn > 165 ? 7 : 0; // beside the other two, where all lie on one line
    rest.to(OX + p * Math.cos(t), OY - p * Math.sin(t) - aside, OX + p, OY - aside, 9);
    svg.show(left, f > 8);
    for (const e of [halo, grip]) svg.set(e, { cx: end()[0], cy: end()[1] });
  }
  stage.motion((s) => { phase = (phase + s * v * 0.55) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => { const [x, y] = push(); return `Turned by ${turn}° | along the jet [c:${say(x, 0)} N] | across it [c:${say(y, 0)} N]`; });
  const lead = Math.atan2(R, OUT), set = (d) => { turn = limit(Math.round(d / 5) * 5, 0, 180); };
  stage.handle({
    at: end,
    to: (x, y) => { let q = (lead - Math.atan2(y - CY, x - CX)) * 180 / Math.PI; if (q < -90) q += 360; set(q); },
    axes: [{ label: 'The angle by which the vane turns the jet', min: 0, max: 180, step: 5, get: () => turn, set, say: (d) => `${d} degrees` }],
  });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Speed of the jet', letter: 'v', color: 'a', min: 4, max: 10, step: 0.5, get: () => v, set: (q) => { v = q; }, say: (q) => `${say(q)} m/s` });
  const go = (d, q) => () => { turn = d; v = q; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      right: () => free() && turn === 90 && v === 10,
      back: () => free() && turn === 180 && v === 10,
      equal: () => free() && turn === 60 && v === 10,
      slow: () => free() && v === 5 && turn === 60,
    },
    solve: { right: go(90, 10), back: go(180, 10), equal: go(60, 10), slow: go(60, 5) },
  };
});
