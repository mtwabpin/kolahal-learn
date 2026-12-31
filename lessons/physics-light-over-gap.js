// Light from a crystal, and a crystal from light: on the left an electron falls over the gap of an LED and light comes out, on the right
// this light lifts an electron over the gap of another crystal. The finger pulls the upper ledges, and so chooses the crystals.
visual('physics-light-over-gap', (stage) => {
  // The gap in eV, which crystal it is, and the light it gives. The colors are those of the light, so they aren't from the theme.
  const LEFT = [
    { gap: 1.4, name: 'infrared', color: '#a8505a' }, { gap: 1.9, name: 'red', color: '#f0383e' }, { gap: 2.3, name: 'green', color: '#1fae4b' }, { gap: 2.7, name: 'blue', color: '#3f7bff' },
  ];
  const RIGHT = [{ gap: 1.1, name: 'silicon' }, { gap: 1.9, name: 'of a red LED' }, { gap: 2.3, name: 'of a green LED' }, { gap: 2.7, name: 'of a blue LED' }];
  let left = 1, right = 2, volts = 1, time = 0.45;
  const shines = () => volts >= LEFT[left].gap - 0.001, lifts = () => LEFT[left].gap >= RIGHT[right].gap - 0.001, lost = () => LEFT[left].gap - RIGHT[right].gap;
  const nm = () => Math.round(1240 / LEFT[left].gap / 10) * 10;

  const W = 360, H = 292, FLOOR = 226, EV = 62, A = [16, 118], B = [242, 344], AX = 67, BX = 293;
  const svg = stage.svg(W, H, 'Two crystals, each with a lower and an upper ledge for electrons and a gap between, and light on its way from the left one to the right one');
  const up = (gap) => FLOOR - gap * EV;
  const lower = [A, B].map(([x, z]) => svg.add('rect', { x, y: FLOOR, width: z - x, height: 24, rx: 4, class: 'a area' }));
  for (const [x] of [A, B]) for (let k = 0; k < 6; k++) svg.add('circle', { cx: x + 11 + k * 16, cy: FLOOR + 12, r: 5, class: 'a solid plain' });
  const upper = [A, B].map(([x, z], i) => svg.add('rect', { x, width: z - x, height: 14, rx: 4, class: i ? 'd area bold' : 'b area bold' }));
  svg.add('text', { x: AX, y: H - 24, class: 'middle strong' }, 'LED');
  const names = [svg.add('text', { x: AX, y: H - 6, class: 'middle' }), svg.add('text', { x: BX, y: H - 6, class: 'middle' })];
  svg.add('text', { x: BX, y: H - 24, class: 'middle strong' }, 'in its light');
  const spans = [svg.add('path', { class: 'b' }), svg.add('path', { class: 'd' })], sizes = [svg.add('text', { x: A[0] + 10, class: 'b strong' }), svg.add('text', { x: B[1] - 8, class: 'd strong end' })];
  const wave = svg.add('path', { style: 'stroke-width:3' }), after = svg.add('path', { style: 'stroke-width:3' }), light = svg.add('text', { x: 180, class: 'middle strong' });
  const falls = svg.arrow('f bold'), rises = svg.arrow('f bold'), hole = [svg.add('circle', { cx: AX + 12, r: 6, class: 'c bold', style: 'fill:var(--card)' }), svg.add('circle', { cx: BX - 22, r: 6, class: 'c bold', style: 'fill:var(--card)' })];
  const balls = [0, 1].map(() => svg.add('circle', { r: 7, class: 'a dot' })), heat = svg.add('text', { x: B[1] - 2, class: 'end' });
  const grips = [0, 1].map((i) => [svg.add('circle', { r: 14, class: i ? 'd halo' : 'b halo' }), svg.add('circle', { r: 8, class: i ? 'd grip' : 'b grip' })]);
  const GX = [A[1] - 4, B[0] + 4];

  /** A piece of a wave from x to z, high in the middle. */
  function ripple(x, z, y, long) {
    let d = `M${x} ${y}`;
    for (let k = 0, p = x; p + long / 2 <= z + 1; k++, p += long / 2) d += `q${long / 4} ${(k % 2 ? 1 : -1) * 18} ${long / 2} 0`;
    return d;
  }
  function draw() {
    const l = LEFT[left], r = RIGHT[right], ya = up(l.gap), yb = up(r.gap), on = shines(), hit = on && lifts(), t = time % 1;
    [ya, yb].forEach((y, i) => {
      const x = i ? B[1] - 4 : A[0] + 4;
      svg.set(upper[i], { y: y - 14 });
      svg.set(spans[i], { d: `M${x - 4} ${y}h8M${x} ${y}V${FLOOR}M${x - 4} ${FLOOR}h8` });
      svg.set(sizes[i], { y: (i ? yb + FLOOR : ya + FLOOR) / 2 + (i ? 5 : 5) }, `${say([l, r][i].gap)} eV`);
      for (const e of grips[i]) svg.set(e, { cx: GX[i], cy: y - 7 });
    });
    svg.set(names[0], {}, l.name);
    svg.set(names[1], {}, r.name);
    // On the left: first the electron is up, then it falls into the hole, and the light leaves.
    const fell = limit((t - 0.1) / 0.25, 0, 1), rose = hit ? limit((t - 0.65) / 0.2, 0, 1) : 0, ax = AX + 12, bx = BX - 22;
    svg.set(balls[0], { cx: ax, cy: on ? ya - 7 + (FLOOR + 12 - ya + 7) * fell * fell : FLOOR + 12 });
    svg.set(balls[1], { cx: bx, cy: FLOOR + 12 + (yb - 7 - FLOOR - 12) * rose });
    svg.set(hole[0], { cy: FLOOR + 12 });
    svg.set(hole[1], { cy: FLOOR + 12 });
    svg.show(hole[0], on);
    svg.show(hole[1], hit);
    if (on) falls.to(ax, ya + 10, ax, FLOOR - 6); else falls.show(false);
    if (hit) rises.to(bx, FLOOR - 6, bx, yb + 10); else rises.show(false);
    const y = (Math.max(ya, yb) + FLOOR) / 2 + 4, long = nm() / 32, style = `stroke:${l.color};stroke-width:3${left ? '' : ';stroke-dasharray:2 5'}`;
    svg.set(wave, { d: on ? ripple(124, 236, y, long) : '', style });
    svg.set(after, { d: on && !hit ? ripple(236, 346, y, long) : '', style: `${style};stroke-opacity:.45` });
    svg.set(light, { y: y - 20 }, on ? `${nm()} nm` : 'no light');
    svg.show(sizes[1], hit || !on);
    svg.set(heat, { y: yb - 22 }, hit && lost() > 0.05 ? `${say(lost(), 1)} eV to heat` : on && !hit ? 'goes through' : '');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const l = LEFT[left];
    if (!shines()) return `${say(volts, 1)} V is too little for ${l.name} light`;
    return `[b:Light:] ${say(l.gap)} eV each | ${lifts() ? `**lifts electrons** on the right${lost() > 0.05 ? `, ${say(lost(), 1)} eV is lost` : ', nothing is lost'}` : `too little for ${say(RIGHT[right].gap)} eV: no voltage on the right`}`;
  });
  stage.motion((s) => { if (shines()) { time += s * 0.4; draw(); } });
  const pick = (list, y) => { const e = (FLOOR - 7 - y) / EV; let best = 0; list.forEach((o, i) => { if (Math.abs(o.gap - e) < Math.abs(list[best].gap - e)) best = i; }); return best; };
  stage.handle({
    at: () => [GX[0], up(LEFT[left].gap) - 7], way: 'upright', to: (x, y) => { left = pick(LEFT, y); },
    axes: [{ label: 'Gap of the crystal on the left', min: 0, max: 3, step: 1, get: () => left, set: (v) => { left = Math.round(v); }, say: () => `${LEFT[left].gap} electronvolts, ${LEFT[left].name}` }],
  });
  stage.handle({
    at: () => [GX[1], up(RIGHT[right].gap) - 7], way: 'upright', to: (x, y) => { right = pick(RIGHT, y); },
    axes: [{ label: 'Gap of the crystal on the right', min: 0, max: 3, step: 1, get: () => right, set: (v) => { right = Math.round(v); }, say: () => `${RIGHT[right].gap} electronvolts, ${RIGHT[right].name}` }],
  });
  stage.slider({ label: 'Voltage on the LED', color: 'b', min: 0, max: 3.2, step: 0.1, get: () => volts, set: (v) => { volts = snap(v, 0.1); }, say: (v) => `${say(v, 1)} V` });
  const set = (l, r, v) => () => { [left, right, volts] = [l, r, v]; stage.update(); };
  return {
    checks: {
      red: () => left === 1 && shines(), lift: () => left === 1 && shines() && lifts(), blue: () => left === 3 && shines(),
      silicon: () => right === 0 && shines() && lost() < 0.35,
    },
    solve: { red: set(1, 2, 2), lift: set(1, 1, 2), blue: set(3, 1, 3), silicon: set(0, 0, 3) },
  };
});
