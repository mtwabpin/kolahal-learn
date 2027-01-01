// A trunk that grows for four years, and a row of its cells under the bark, much enlarged. Spring cells are wide with thin walls, late ones narrow
// with thick walls. How many cells a year makes was chosen for the drawing: a real ring often has far more.
visual('things-wood-rings', (stage) => {
  const YEARS = 4, CELLS = [6, 13, 22], NAMES = ['dry', 'normal', 'wet'], SEASONS = ['spring', 'summer', 'autumn', 'winter'];
  let time = 0.08; const rain = [1, 1, 1, 1];
  const year = () => Math.min(YEARS - 1, Math.floor(time)), season = () => SEASONS[Math.min(3, Math.floor((time - year()) * 4))];
  /** The cells of a year: how wide each is (1: a spring cell), and how thick its wall. */
  const cellsOf = (y) => Array.from({ length: CELLS[rain[y]] }, (_, i, n = CELLS[rain[y]]) => { const late = limit((i / (n - 1) - 0.55) / 0.35, 0, 1); return { w: 1 - 0.62 * late, wall: 1.3 + 2.6 * late, late }; });
  const grown = (y) => limit((time - y) / 0.5, 0, 1); // spring and summer
  const W = 360, H = 316, svg = stage.svg(W, H, 'The end of a trunk with its rings, a row of wood cells under the bark, and the seasons of four years');
  const CX = 92, CY = 88, PX = 0.98, CORE = 6;
  const bark = svg.add('circle', { cx: CX, cy: CY, style: 'fill:color-mix(in srgb, var(--warn) 30%, var(--muted));stroke:none' }), body = svg.add('circle', { cx: CX, cy: CY, style: 'fill:var(--card);stroke:none' }), tint = svg.add('circle', { cx: CX, cy: CY, class: 'b area plain' });
  const lates = Array.from({ length: YEARS }, () => svg.add('circle', { cx: CX, cy: CY, class: 'b' })); svg.add('circle', { cx: CX, cy: CY, r: 2.5, class: 'b solid plain' });
  const probe = svg.add('path', { class: 'e bold' });
  // What fell in each year.
  const SX = [212, 250, 288, 326], drops = SX.map((x, y) => { svg.add('text', { x, y: 112, class: 'middle' }, `${y + 1}`); const frame = svg.add('rect', { x: x - 16, y: 30, width: 32, height: 64, rx: 8, class: 'a' }); return { frame, fill: svg.add('rect', { x: x - 13, width: 26, rx: 5, class: 'a area plain' }) }; });
  svg.add('text', { x: 269, y: 20, class: 'a middle strong' }, 'rain'); svg.add('text', { x: 269, y: 130, class: 'middle' }, 'year');
  // The cells. The bark side is on the right, and what is older moves to the left.
  const TOPY = 196, ROW = 15, L = 12, R = 318, UNIT = 11.5, id = `ring${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id }).append(svg.add('rect', { x: L, y: TOPY - 1, width: R - L, height: ROW * 3 + 2, rx: 6 }));
  svg.add('rect', { x: L, y: TOPY - 1, width: R - L, height: ROW * 3 + 2, rx: 6, class: 'f area plain', style: 'fill-opacity:.1' });
  const field = svg.group({ 'clip-path': `url(#${id})` }), boxes = Array.from({ length: 150 }, () => field.add('rect', { rx: 2.5, class: 'b', style: 'fill:var(--card)' }));
  svg.add('rect', { x: R + 1, y: TOPY - 3, width: 24, height: ROW * 3 + 6, rx: 4, style: 'fill:color-mix(in srgb, var(--warn) 30%, var(--muted));stroke:none' });
  svg.add('text', { x: 350, y: TOPY - 9, class: 'end' }, 'bark'); svg.add('text', { x: L, y: TOPY - 9, class: 'e strong' }, 'under the bark, enlarged');
  const T0 = 22, T1 = 338, TY = 276, X = (t) => T0 + t / YEARS * (T1 - T0);
  for (let y = 0; y < YEARS; y++) { svg.add('path', { d: `M${X(y)} ${TY}H${X(y + 0.5)}`, class: 'd', style: 'stroke-width:7;stroke-opacity:.35;stroke-linecap:butt' }); svg.add('path', { d: `M${X(y + 0.5)} ${TY}H${X(y + 1)}`, class: 'f', style: 'stroke-width:7;stroke-opacity:.3;stroke-linecap:butt' }); svg.add('text', { x: X(y + 0.5), y: TY + 30, class: 'middle' }, `year ${y + 1}`); }
  const h = [svg.add('circle', { cy: TY, r: 15, class: 'd halo' }), svg.add('circle', { cy: TY, r: 9, class: 'd grip' })];
  function draw() {
    let r = CORE; const list = [];
    for (let y = 0; y < YEARS; y++) {
      const all = cellsOf(y), n = all.length * grown(y); let w = 0;
      all.forEach((c, i) => { const k = limit(n - i, 0, 1); if (k > 0) { w += c.w * k; list.push({ ...c, w: c.w * k, y }); } });
      r += w * PX; svg.show(lates[y], grown(y) > 0.6); svg.set(lates[y], { r: Math.max(1, r - 1), style: `stroke-width:${round(0.4 + 2.2 * limit((grown(y) - 0.6) / 0.4, 0, 1), 1)}` });
    }
    svg.set(body, { r }); svg.set(tint, { r }); svg.set(bark, { r: r + 5 }); svg.set(probe, { d: `M${CX + Math.max(0, r - 26)} ${CY}H${round(CX + r, 1)}` });
    let x = R, n = 0; for (let i = list.length - 1; i >= 0 && x > L; i--) { const c = list[i], w = c.w * UNIT; x -= w; for (let k = 0; k < 3 && n < boxes.length; k++) { const wall = Math.min(c.wall, w * 0.45); svg.show(boxes[n], w > 1); svg.set(boxes[n++], { x: x + wall / 2, y: TOPY + k * ROW + wall / 2, width: Math.max(0.1, w - wall), height: ROW - wall, style: `fill:var(--card);stroke-width:${round(wall, 1)}` }); } }
    for (; n < boxes.length; n++) svg.show(boxes[n], false);
    drops.forEach((d, y) => { const hgt = [14, 32, 56][rain[y]]; svg.set(d.fill, { y: 91 - hgt, height: hgt, style: `fill-opacity:${y <= year() ? 0.6 : 0.2}` }); svg.set(d.frame, { class: y === year() ? 'a heavy' : 'a', style: y === year() ? null : 'stroke-opacity:.35' }); });
    for (const e of h) svg.set(e, { cx: X(time) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Year **${year() + 1}**, [d:${season()}] | Rain this year: [a:${NAMES[rain[year()]]}]`);
  const setT = (v) => { time = limit(round(v, 2), 0.02, YEARS - 0.02); };
  stage.handle({ at: () => [X(time), TY], way: 'sideways', to: (x) => setT((x - T0) / (T1 - T0) * YEARS), axes: [{ label: 'Time', min: 0.02, max: YEARS - 0.02, step: 0.05, get: () => time, set: setT, say: () => `year ${year() + 1}, ${season()}` }] });
  stage.choice({ label: 'Rain in this year', options: ['Dry year', 'Normal', 'Wet year'], get: () => rain[year()], set: (v) => { rain[year()] = v; } });
  return {
    checks: { ring: () => !stage.held && time >= 0.55 && time < 1, dry: () => !stage.held && time >= 1.55 && rain[1] === 0, trunk: () => !stage.held && time >= 3.55 && rain[1] === 0 && rain[2] === 2 },
    solve: { ring() { setT(0.85); stage.update(); }, dry() { rain[1] = 0; setT(1.85); stage.update(); }, trunk() { rain[1] = 0; rain[2] = 2; setT(3.9); stage.update(); } },
    film: { ring: async (f) => { await f.set(0, 0.85); }, dry: async (f) => { await f.set(0, 1.1); await f.set(1, 0); await f.set(0, 1.85); }, trunk: async (f) => { await f.set(0, 2.1); await f.set(1, 2); await f.set(0, 3.9); } },
  };
});
