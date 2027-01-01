// What is in blood: a finger winds a centrifuge, and the blood in the tube comes apart in layers. A lens on the tube shows what each layer is made of.
visual('biology-blood-layers', (stage) => {
  const W = 360, H = 326, TURNS = 5, TOP = 30, BOTTOM = 306, PLASMA = 0.54, THIN = 0.03, TUBE = 52, LENS = [226, 98, 88], WHEEL = [214, 278, 30];
  let turns = 0, angle = -Math.PI / 2, at = 250;

  // ---- Where what is ----

  const spun = () => turns / TURNS, done = () => turns >= TURNS, all = BOTTOM - TOP;
  /** The red cells sink, so the clear part grows from the top. */
  const clear = () => TOP + all * PLASMA * spun(), THINNEST = TOP + all * (PLASMA + THIN / 2);
  const zone = () => (at < clear() ? 'plasma' : done() && Math.abs(at - THINNEST) < 8 ? 'thin' : done() ? 'red' : 'mixed');

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A tube of blood, a lens that shows what is in it, and a wheel that spins it');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const inTube = svg.add('clipPath', { id: 'blood-layers-tube' });
  inTube.append(svg.add('path', { d: `M26 ${TOP}H78V${BOTTOM - 26}A26 26 0 0 1 26 ${BOTTOM - 26}Z` }));
  const fill = svg.group({ 'clip-path': 'url(#blood-layers-tube)' });
  const plasma = fill.add('rect', { x: 20, y: TOP, width: 64, class: 'b plain', style: mix(40) });
  const red = fill.add('rect', { x: 20, width: 64, class: 'c plain' });
  const thin = fill.add('rect', { x: 20, y: TOP + all * PLASMA, width: 64, height: all * THIN, class: 'a plain', style: mix(70) });
  svg.add('path', { d: `M26 12V${BOTTOM - 26}A26 26 0 0 0 78 ${BOTTOM - 26}V12M20 12H84`, class: 'f', style: 'stroke-width:2.5' });

  const [lx, ly, lr] = LENS, rays = svg.add('path', { class: 'e', style: 'stroke-opacity:.7' });
  const inLens = svg.add('clipPath', { id: 'blood-layers-lens' });
  inLens.append(svg.add('circle', { cx: lx, cy: ly, r: lr }));
  svg.add('circle', { cx: lx, cy: ly, r: lr, class: 'b plain', style: mix(16) });
  const view = svg.group({ 'clip-path': 'url(#blood-layers-lens)' });
  svg.add('circle', { cx: lx, cy: ly, r: lr, class: 'e', style: 'stroke-width:3' });
  const name = svg.add('text', { x: lx, y: 208, class: 'middle strong' }), more = svg.add('text', { x: lx, y: 226, class: 'middle' });
  const halo = svg.add('circle', { cx: TUBE, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: TUBE, r: 8, class: 'e grip' });

  const [wx, wy, wr] = WHEEL;
  svg.add('circle', { cx: wx, cy: wy, r: wr, class: 'f', style: `${mix(12)};stroke-width:3` });
  const spoke = svg.add('path', { class: 'f', style: 'stroke-width:3' });
  const knobHalo = svg.add('circle', { r: 14, class: 'e halo' }), knob = svg.add('circle', { r: 8, class: 'e grip' });
  svg.add('text', { x: wx + 50, y: wy - 4 }, 'centrifuge');
  const count = svg.add('text', { x: wx + 50, y: wy + 14 });

  // Places for 37 cells side by side, each a little off, and the order in which they are left out.
  const spots = [];
  for (let r = -3; r <= 3; r++) for (let q = -3; q <= 3; q++) spots.push([lx + (q + (r % 2 ? 0.5 : 0)) * 31, ly + r * 27]);
  const order = spots.map((_, i) => (i * 19) % spots.length);
  const redCell = ([x, y], i) => {
    view.add('circle', { cx: x, cy: y, r: 14.5, class: 'c', style: mix(60) });
    view.add('circle', { cx: x + (i % 3) - 1, cy: y + 1, r: 6.5, class: 'c plain', style: mix(36) });
  };
  const whiteCell = (x, y) => {
    view.add('circle', { cx: x, cy: y, r: 23, class: 'a', style: mix(28) });
    view.add('path', { d: `M${x - 11} ${y + 3}a7 7 0 1 1 9 -8a7 7 0 1 1 12 4a7 7 0 1 1 -9 8a8 8 0 0 1 -12 -4Z`, class: 'a', style: mix(75) });
  };
  const platelet = (x, y) => view.add('path', { d: `M${x - 6} ${y}q1 -6 7 -5t5 5q-2 5 -7 4t-5 -4Z`, class: 'd', style: mix(60) });
  function small() {
    for (let i = 0; i < 46; i++) {
      const x = lx - lr + (i * 0.618034 % 1) * lr * 2, y = ly - lr + (i * 0.381966 * 1.7 % 1) * lr * 2;
      if (i % 3) view.add('circle', { cx: x, cy: y, r: 2, class: 'f solid plain' });
      else view.add('ellipse', { cx: x, cy: y, rx: 7, ry: 4, class: 'b', style: mix(60), transform: `rotate(${i * 47} ${x} ${y})` });
    }
  }
  const WORDS = {
    plasma: ['plasma', 'water, proteins, salt, sugar'], thin: ['white cells and platelets', 'the thin layer'],
    red: ['red cells', 'packed close together'], mixed: ['all mixed', 'mostly red cells, in a liquid'],
  };

  stage.drawn(() => {
    const top = clear(), z = zone();
    svg.set(plasma, { height: top - TOP + 2 });
    svg.set(red, { y: top, height: BOTTOM - top, style: mix(45 + 30 * spun()) });
    svg.show(thin, done());
    for (const e of [halo, grip]) svg.set(e, { cy: at });
    // Two lines from the small ring to the large one.
    svg.set(rays, { d: `M${TUBE + 10} ${at - 10}L${lx - 50} ${ly - 72}M${TUBE + 10} ${at + 10}L${lx - 50} ${ly + 72}` });
    view.clear();
    if (z !== 'red') small();
    if (z === 'mixed') {
      order.slice(0, Math.round(30 + 14 * spun())).sort((a, b) => a - b).filter((i) => Math.hypot(spots[i][0] - lx - 26, spots[i][1] - ly + 16) > 36).forEach((i) => redCell(spots[i], i));
      whiteCell(lx + 26, ly - 16);
      platelet(lx - 12, ly + 13);
    } else if (z === 'red') spots.forEach(redCell);
    else if (z === 'thin') {
      [[-52, -30], [0, -44], [50, -24], [-26, 12], [30, 24], [-56, 46], [2, 62]].forEach(([x, y]) => whiteCell(lx + x, ly + y));
      [[-26, -24], [26, -8], [-64, 8], [-22, 42], [58, 22], [34, 56], [24, -66], [-2, -14], [66, 4]].forEach(([x, y]) => platelet(lx + x, ly + y));
    }
    svg.set(name, { class: `middle strong ${{ plasma: 'b', thin: 'a', red: 'c', mixed: '' }[z]}` }, WORDS[z][0]);
    svg.set(more, {}, WORDS[z][1]);
    const x = wx + wr * Math.cos(angle), y = wy + wr * Math.sin(angle);
    svg.set(spoke, { d: `M${wx} ${wy}L${x} ${y}` });
    for (const e of [knobHalo, knob]) svg.set(e, { cx: x, cy: y });
    svg.set(count, {}, done() ? 'done' : `${Math.floor(turns)} of ${TURNS} turns`);
  });
  stage.numbers(() => (done() ? '[b:plasma] **about 55%** | [a:thin layer] **under 1%** | [c:red cells] **about 45%**' : 'Wind the wheel to spin the tube'));
  const look = (y) => { at = limit(y, 40, 290); if (done() && Math.abs(at - THINNEST) < 9) at = THINNEST; };
  stage.handle({
    at: () => [TUBE, at], to: (x, y) => look(y), way: 'upright',
    axes: [{ label: 'The lens on the tube, from the top', min: 40, max: 290, step: 10, get: () => at, set: look, say: () => WORDS[zone()][0] }],
  });
  stage.handle({
    at: () => [wx + wr * Math.cos(angle), wy + wr * Math.sin(angle)],
    to: (x, y) => {
      const next = Math.atan2(y - wy, x - wx), by = Math.atan2(Math.sin(next - angle), Math.cos(next - angle));
      angle = next;
      // Winding back doesn't mix it again.
      if (by > 0) turns = Math.min(TURNS, turns + by / TAU);
    },
    axes: [{ label: 'Turns of the centrifuge', min: 0, max: TURNS, step: 0.25, get: () => turns, set: (v) => { turns = v; angle = v * TAU - Math.PI / 2; } }],
  });
  stage.buttons([['Shake it', () => { turns = 0; angle = -Math.PI / 2; }]]);
  const go = (y) => () => { turns = TURNS; look(y); stage.update(); };
  return {
    checks: { spin: done, most: () => done() && zone() === 'plasma', thin: () => zone() === 'thin' },
    solve: { spin: () => { turns = TURNS; angle = -Math.PI / 2; stage.update(); }, most: go(110), thin: go(THINNEST) },
  };
});
