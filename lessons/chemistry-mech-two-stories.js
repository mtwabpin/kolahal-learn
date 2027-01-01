// Hydrogen and iodine, and two stories of how they meet. With gases alone both give the same speed. Light makes more single iodine atoms, and then only one
// of the stories is still right.
visual('chemistry-mech-two-stories', (stage) => {
  let hydrogen = 1, iodine = 1, light = 1;
  // As multiples of the speed with 1 part each in the dark. In the dark the square of the atoms follows the I₂; light multiplies the atoms.
  const atoms = () => Math.sqrt(iodine) * light, met = () => hydrogen * iodine, split = () => hydrogen * atoms() ** 2, MOST = 36;
  const W = 360, H = 306, BOX = [14, 30, 246, 158];
  const svg = stage.svg(W, H, 'A box with molecules of hydrogen and iodine and single atoms of iodine, a lamp, and a scale with the measured speed and what two stories say');
  const beam = svg.add('path', { class: 'b area plain' });
  svg.add('rect', { x: BOX[0], y: BOX[1], width: BOX[2] - BOX[0], height: BOX[3] - BOX[1], rx: 8, class: 'f bold', style: 'fill:none' });
  const gas = svg.group();
  // The lamp, whose knob is pulled up for more light.
  const LX = 312, LY = (v) => 148 - (v - 1) * 52;
  svg.add('line', { x1: LX, x2: LX, y1: LY(3), y2: LY(1), class: 'f heavy' });
  for (const [v, t] of [[1, 'dark'], [2, ''], [3, '']]) { svg.add('line', { x1: LX - 7, x2: LX + 7, y1: LY(v), y2: LY(v), class: 'f' }); if (t) svg.add('text', { x: LX, y: LY(v) + 28, class: 'middle' }, t); }
  svg.add('text', { x: LX, y: 20, class: 'b middle strong' }, 'light');
  const halo = svg.add('circle', { cx: LX, r: 15, class: 'b halo' }), grip = svg.add('circle', { cx: LX, r: 8, class: 'b grip' });
  const key = [['a', 'H₂', 22], ['c', 'I₂', 84], ['b', 'I atoms', 146]];
  for (const [c, t, x] of key) { svg.add('circle', { cx: x, cy: 15, r: 5, class: `${c} solid plain` }); svg.add('text', { x: x + 10, y: 20 }, t); }
  // The scale: its square root, so that small speeds have room too.
  const X = (v) => 24 + Math.sqrt(v / MOST) * 312, BASE = 236;
  const bar = svg.add('rect', { x: X(0), y: BASE - 15, height: 30, rx: 4, class: 'e area bold' }), marks = svg.group();
  svg.add('line', { x1: X(0), x2: X(MOST), y1: BASE + 15, y2: BASE + 15, class: 'axis' });
  for (const v of [1, 4, 9, 16, 25, 36]) { svg.add('line', { x1: X(v), x2: X(v), y1: BASE + 15, y2: BASE + 20, class: 'axis' }); svg.add('text', { x: X(v), y: BASE + 34, class: 'middle' }, v); }
  svg.add('text', { x: 24, y: BASE + 56, class: 'e strong' }, 'measured speed');
  /** Places that fill a box evenly, the same each time. */
  const spot = (i, shift) => [BOX[0] + 18 + ((i * 0.7549 + shift) % 1) * (BOX[2] - BOX[0] - 36), BOX[1] + 16 + ((i * 0.5698 + shift * 1.7) % 1) * (BOX[3] - BOX[1] - 32)];
  function draw() {
    gas.clear();
    for (const [c, count, shift, r, d] of [['a', hydrogen * 6, 0.1, 4, 4], ['c', iodine * 6, 0.47, 7, 7]]) {
      for (let i = 0; i < count; i++) { const [x, y] = spot(i, shift), t = i * 2.4; for (const s of [-1, 1]) gas.add('circle', { cx: x + s * d * Math.cos(t), cy: y + s * d * Math.sin(t), r, class: `${c} area` }); }
    }
    for (let i = 0; i < Math.round(atoms() * 3); i++) { const [x, y] = spot(i, 0.83); gas.add('circle', { cx: x, cy: y, r: 6, class: 'b dot' }); }
    const wide = (light - 1) * 32;
    svg.set(beam, { d: wide ? `M${LX - 12} ${LY(light)}L${BOX[2]} ${94 - wide}H${BOX[0]}V${94 + wide}H${BOX[2]}Z` : '', style: 'fill-opacity:.15' });
    svg.set(halo, { cy: LY(light) }); svg.set(grip, { cy: LY(light) });
    svg.set(bar, { width: X(split()) - X(0) });
    marks.clear();
    for (const [v, name, c, up] of [[met(), 'H₂ meets I₂', 'a', true], [split(), 'H₂ meets two I atoms', 'd', false]]) {
      const x = X(v), y = up ? BASE - 18 : BASE + 12;
      if (up) marks.add('path', { d: `M${x} ${y}L${x - 8} ${y - 13}H${x + 8}Z`, class: `${c} solid plain` });
      else marks.add('line', { x1: x, x2: x, y1: BASE - 21, y2: BASE + 21, class: `${c} heavy` });
      const wide = name.length * 3.4;
      if (up) marks.add('text', { x: limit(x, 14 + wide, 350 - wide), y: y - 20, class: `${c} middle strong` }, name);
    }
    marks.add('text', { x: 336, y: BASE + 56, class: 'd strong end' }, '| H₂ meets two I');
  }
  stage.drawn(draw);
  stage.numbers(() => `measured **${say(split(), 1)}** | [a:H₂ meets I₂] **${say(met(), 1)}** | [d:H₂ meets two I] **${say(split(), 1)}**`);
  const shine = (v) => { light = limit(snap(v, 0.25), 1, 3); };
  stage.handle({ at: () => [LX, LY(light)], way: 'upright', to: (x, y) => shine((148 - y) / 52 + 1), axes: [{ label: 'Light', min: 1, max: 3, step: 0.25, get: () => light, set: shine, say: (v) => (v === 1 ? 'dark' : `${say(v)} times as many iodine atoms`) }] });
  stage.stepper({ label: 'H₂', color: 'a', min: 1, max: 2, step: 0.5, get: () => hydrogen, set: (v) => { hydrogen = v; } });
  stage.stepper({ label: 'I₂', color: 'c', min: 1, max: 2, step: 0.5, get: () => iodine, set: (v) => { iodine = v; } });
  const go = (h, i, l) => () => { hydrogen = h; iodine = i; light = l; stage.update(); };
  return {
    checks: { double: () => !stage.held && light === 1 && hydrogen === 2 && iodine === 2, lamp: () => !stage.held && light === 2, apart: () => !stage.held && hydrogen === 1 && iodine === 1 && split() === 9 },
    solve: { double: go(2, 2, 1), lamp: go(2, 2, 2), apart: go(1, 1, 3) },
  };
});
