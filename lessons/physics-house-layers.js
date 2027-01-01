// Where a house loses heat: pull the walls and the roof outward to put insulation on them. Each arrow is as wide as the heat that gets out.
visual('physics-house-layers', (stage) => {
  const INSIDE = 20, AREA = { walls: 100, roof: 80, windows: 20 }, PANES = [0.2, 0.4, 1], REST = 800; // °C, m², m²·K/W, W
  let walls = 0, roof = 0, panes = 0; // cm of insulation, and a place in PANES
  /** How much a layer holds back, in m²·K/W: the bare wall 0.5, and 1 more for every 4 cm of insulation. */
  const holds = (cm) => 0.5 + cm / 4;
  const lost = {
    walls: () => AREA.walls * INSIDE / holds(walls),
    roof: () => AREA.roof * INSIDE / holds(roof),
    windows: () => AREA.windows * INSIDE / PANES[panes],
  };
  const all = () => lost.walls() + lost.roof() + lost.windows() + REST;
  const watts = (w) => `${String(Math.round(w)).replace(/(\d\d)(?=\d{3}$)/, '$1 ')} W`;

  const W = 360, H = 292, L = 106, R = 240, TOP = 132, FLOOR = 246, BRICK = 9, CM = 2, TIP = 70, MID = (L + R) / 2, WIN = [146, 178];
  const svg = stage.svg(W, H, 'A house cut open. Arrows show how much heat gets out through the walls, the roof, the windows and the floor');
  const wool = [0, 1, 2].map(() => svg.add('path', { class: 'b area' }));
  svg.add('path', { d: `M${L} ${FLOOR}V${TOP}L${MID} ${TIP}L${R} ${TOP}V${FLOOR}Z`, class: 'c area plain', style: 'fill-opacity:.14' });
  // The bare walls, with a gap for the window on the right.
  svg.add('path', { d: `M${L - BRICK / 2} ${FLOOR}V${TOP}L${MID} ${TIP - 5}L${R + BRICK / 2} ${TOP}V${WIN[0]}M${R + BRICK / 2} ${WIN[1]}V${FLOOR}H${L - BRICK / 2}`, class: 'f', style: `stroke-width:${BRICK};stroke-linejoin:miter;stroke-linecap:butt` });
  const glass = [0, 1, 2].map((i) => svg.add('line', { x1: R + 1 + i * 4, x2: R + 1 + i * 4, y1: WIN[0], y2: WIN[1], class: 'a bold' }));
  svg.add('text', { x: MID, y: 196, class: 'c strong middle' }, '20 °C inside');
  svg.add('text', { x: W - 4, y: 18, class: 'a strong end' }, '0 °C outside');
  const arrows = [0, 1, 2, 3].map(() => svg.add('path', { class: 'c solid plain', style: 'fill-opacity:.8' }));
  const says = [[4, 232, 'Walls', ''], [4, 50, 'Roof', ''], [W - 4, 112, 'Windows', 'end']].map(([x, y, name, side]) => {
    svg.add('text', { x, y, class: side }, name);
    return svg.add('text', { x, y: y + 17, class: `c strong ${side}` });
  });
  svg.add('text', { x: MID + 16, y: 275 }, `Floor and drafts: ${watts(REST)}`);
  const knobs = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'b halo' }), svg.add('circle', { r: 8, class: 'b grip' })]);
  const WALL_Y = 216, wallX = () => R + BRICK + walls * CM, roofY = () => TIP - BRICK - 1 - roof * CM;
  /** An arrow from (x, y) in direction (dx, dy), [long] with its head, and as wide as [w] says. */
  function arrow(shape, x, y, dx, dy, long, w) {
    const wide = Math.max(1, w / 180) / 2, head = Math.max(wide * 1.6, 5), neck = long - Math.min(head * 1.1, long * 0.6);
    const p = (along, side) => `${round(x + dx * along - dy * side, 1)} ${round(y + dy * along + dx * side, 1)}`;
    svg.set(shape, { d: `M${p(0, wide)}L${p(neck, wide)}L${p(neck, head)}L${p(long, 0)}L${p(neck, -head)}L${p(neck, -wide)}L${p(0, -wide)}Z` });
  }
  function draw() {
    const w = walls * CM, r = roof * CM, out = BRICK;
    svg.set(wool[0], { d: walls ? `M${L - out} ${FLOOR}h${-w}V${TOP}h${w}Z` : 'M0 0' });
    svg.set(wool[1], { d: walls ? `M${R + out} ${TOP}h${w}V${WIN[0]}h${-w}ZM${R + out} ${WIN[1]}h${w}V${FLOOR}h${-w}Z` : 'M0 0' });
    svg.set(wool[2], { d: roof ? `M${L - out} ${TOP - 5}L${MID} ${TIP - 11}L${R + out} ${TOP - 5}V${TOP - 5 - r}L${MID} ${TIP - 11 - r}L${L - out} ${TOP - 5 - r}Z` : 'M0 0' });
    glass.forEach((e, i) => svg.show(e, i <= panes));
    const slope = Math.hypot(TOP - TIP, MID - L), nx = -(TOP - TIP) / slope, ny = -(MID - L) / slope;
    arrow(arrows[0], L - out - w - 3, 196, -1, 0, 32, lost.walls());
    arrow(arrows[1], (L + MID) / 2 + nx * 10, (TOP + TIP) / 2 - 10 - r, nx, ny, 34, lost.roof());
    arrow(arrows[2], R + out + 8, (WIN[0] + WIN[1]) / 2, 1, 0, 66, lost.windows());
    arrow(arrows[3], MID, FLOOR + 7, 0, 1, 26, REST);
    [lost.walls(), lost.roof(), lost.windows()].forEach((v, i) => svg.set(says[i], {}, watts(v)));
    for (const e of knobs[0]) svg.set(e, { cx: wallX(), cy: WALL_Y });
    for (const e of knobs[1]) svg.set(e, { cx: MID, cy: roofY() });
  }
  stage.drawn(draw);
  stage.numbers(() => `Out of the house: **${watts(all())}** | [b:Walls] ${walls} cm | [b:Roof] ${roof} cm`);
  const cm = (v) => limit(Math.round(v), 0, 20), setWalls = (v) => { walls = cm(v); }, setRoof = (v) => { roof = cm(v); };
  stage.handle({
    at: () => [wallX(), WALL_Y], way: 'sideways', to: (x) => setWalls((x - R - BRICK) / CM),
    axes: [{ label: 'Insulation on the walls', min: 0, max: 20, step: 1, get: () => walls, set: setWalls, say: (v) => `${v} centimeters` }],
  });
  stage.handle({
    at: () => [MID, roofY()], way: 'upright', to: (x, y) => setRoof((TIP - BRICK - 1 - y) / CM),
    axes: [{ label: 'Insulation on the roof', min: 0, max: 20, step: 1, get: () => roof, set: setRoof, say: (v) => `${v} centimeters` }],
  });
  stage.choice({ label: 'The windows', options: ['1 pane', '2 panes', '3 panes'], get: () => panes, set: (i) => { panes = i; } });
  const set = (w, r, p) => () => { [walls, roof, panes] = [w, r, p]; stage.update(); };
  return {
    checks: { half: () => walls === 2, again: () => walls === 6, house: () => all() <= 4000 },
    solve: { half: set(2, 0, 0), again: set(6, 0, 0), house: set(6, 6, 1) },
  };
});
