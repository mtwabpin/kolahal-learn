// Osmotic pressure: a finger moves a piston on salt water. Only water gets through the membrane, so the salt is pressed together or spread out,
// and the pressure that holds the piston is c · R · T.
visual('chemistry-solution-press', (stage) => {
  // Moles of ions in a liter: sea water has about 1.1. R · T at 25 °C in bar · L/mol.
  const RT = 24.79, KINDS = [{ name: 'Sea water', c: 1.09, ions: 30, least: 0.4 }, { name: 'Half as salty', c: 0.545, ions: 15, least: 0.25 }];
  let kind = 0, volume = 1.6;
  const salt = () => KINDS[kind].c / volume, pressure = () => salt() * RT;
  const W = 360, H = 262, TOP = 74, BOTTOM = 184, MID = (TOP + BOTTOM) / 2, WALL = 232, WIDE = 90, RIGHT = 346, TANK = WALL + 6, PER = 1.05;
  const X = (v) => WALL - v * WIDE, LEVEL = (v) => 118 - (1 - v) * WIDE * (BOTTOM - TOP) / (RIGHT - TANK);
  const svg = stage.svg(W, H, 'Salt water under a piston, a membrane, and fresh water behind it');
  const sea = svg.add('rect', { y: TOP, height: BOTTOM - TOP, class: 'a area plain' }), fresh = svg.add('rect', { x: TANK, width: RIGHT - TANK, class: 'a plain', style: 'fill:var(--info);fill-opacity:.14' });
  const surface = svg.add('line', { x1: TANK, x2: RIGHT, class: 'a bold' });
  svg.add('path', { d: `M${X(1.75)} ${TOP}H${WALL}M${X(1.75)} ${BOTTOM}H${RIGHT}V34M${TANK} ${TOP}V34`, class: 'f bold' });
  svg.add('path', { d: `M${WALL + 3} ${TOP}V${BOTTOM}`, class: 'e', style: 'stroke-width:6;stroke-dasharray:7 5;stroke-linecap:butt' });
  svg.add('line', { x1: X(1), x2: X(1), y1: TOP - 14, y2: BOTTOM + 10, class: 'f dashed' });
  const was = svg.add('text', { x: X(1), y: BOTTOM + 26, class: 'middle' });
  svg.add('text', { x: WALL + 3, y: 20, class: 'e strong middle' }, 'membrane');
  svg.add('text', { x: (TANK + RIGHT) / 2 + 4, y: BOTTOM + 26, class: 'a middle' }, 'fresh water');
  const ions = svg.group(), piston = svg.add('rect', { y: TOP + 2, width: 12, height: BOTTOM - TOP - 4, rx: 3, class: 'f solid plain' });
  const push = svg.arrow('c heavy'), force = svg.add('text', { class: 'c strong end', y: 52 });
  const halo = svg.add('circle', { cy: MID, r: 16, class: 'c halo' }), grip = svg.add('circle', { cy: MID, r: 9, class: 'c grip' });
  const BAR = 236, most = 200;
  svg.add('text', { x: 14, y: BAR + 17 }, 'the salt stays: all of it is still in front of the membrane');
  function draw() {
    const k = KINDS[kind], x = X(volume), p = pressure(), y = LEVEL(volume), cols = k.ions / 5;
    svg.set(sea, { x, width: WALL - x });
    svg.set(fresh, { y, height: BOTTOM - y });
    svg.set(surface, { y1: y, y2: y });
    ions.clear();
    for (let i = 0; i < k.ions; i++) {
      const col = i % cols, row = Math.floor(i / cols), j = (q) => ((i * q + 0.37) % 1) - 0.5;
      const wide = WALL - x - 8, cx = x + 4 + (col + 0.5 + j(0.618) * 0.35) * wide / cols, cy = TOP + (row + 0.5 + j(0.755) * 0.5) * (BOTTOM - TOP) / 5;
      ions.add('circle', { cx, cy, r: 3.6, class: `${(col + row) % 2 ? 'd' : 'b'} dot`, style: 'stroke-width:.8' });
    }
    svg.set(piston, { x: x - 12 });
    push.to(x - 26 - p * PER, MID, x - 24, MID, 12);
    svg.set(force, { x: Math.max(x - 2, 62) }, `${say(p, 0)} bar`);
    svg.set(was, {}, kind ? 'half as salty as the sea' : 'as salty as the sea');
    for (const e of [halo, grip]) svg.set(e, { cx: x - 6 });
  }
  stage.drawn(draw);
  stage.numbers(() => { const out = 1 - volume; return `c = **${say(salt(), 2)} mol/L** of ions | ${Math.abs(out) < 0.01 ? 'nothing pressed out yet' : out > 0 ? `fresh water pressed out: [a:${Math.round(out * 100)}%]` : `water came in: [a:${Math.round(-out * 100)}%]`}`; });
  const set = (v) => { volume = round(limit(snap(v, 0.05), KINDS[kind].least, 1.7), 2); };
  stage.handle({
    at: () => [X(volume) - 6, MID], way: 'sideways', to: (x) => { const v = (WALL - x - 6) / WIDE, near = [0.25, 0.5, 1].find((w) => Math.abs(v - w) < 0.06); set(near ?? v); }, // a finger finds the places that are asked for
    axes: [{ label: 'Volume in front of the membrane', min: 0.25, max: 1.7, step: 0.05, get: () => volume, set, say: (v) => say(v, 2) }],
  });
  const choose = (i) => { if (i !== kind) { kind = i; volume = 1; } };
  stage.choice({ label: 'What is in front of the membrane', options: KINDS.map((k) => k.name), get: () => kind, set: choose });
  const put = (k, v) => () => { choose(k); volume = v; stage.update(); }, at = (k, v) => () => !stage.held && kind === k && volume === v;
  return { checks: { sea: at(0, 1), half: at(0, 0.5), brackish: at(1, 0.25) }, solve: { sea: put(0, 1), half: put(0, 0.5), brackish: put(1, 0.25) } };
});
