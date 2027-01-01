// A board on a string (a kamal): with a knot between the teeth the board always covers the same angle. A ship is pulled over a sea, and the board shows
// whether the star stands as high as it does over the port of that knot.
visual('people-sea-kamal', (stage) => {
  const W = 360, H = 322, BOARD = 5, rad = (d) => d * TAU / 360;
  // The ports: latitude in degrees. The knot for each is as far from the board as makes 5 cm cover that angle.
  const PORTS = [['A', 8], ['B', 12], ['C', 16]], far = (angle) => BOARD / 2 / Math.tan(rad(angle) / 2);
  const WEST = 24, EAST = 172, TOP = 128, BOTTOM = 308, LOW = 4, HIGH = 20, Y = (lat) => BOTTOM - (lat - LOW) / (HIGH - LOW) * (BOTTOM - TOP);
  /** The coast of this made-up sea, and the farthest east a ship gets. */
  const coast = (lat) => 184 + 7 * Math.sin(lat * 0.9), LATS = Array.from({ length: 33 }, (_, i) => LOW + i / 2);
  let knot = 1, lat = 18, x = 50;
  const end = (l) => Math.min(EAST, coast(l) - 11), angle = () => PORTS[knot][1], fits = () => Math.abs(lat - angle()) < 0.01;
  const place = (px, l) => { lat = limit(Math.round(l * 2) / 2, LOW + 1, HIGH - 1); if (Math.abs(lat - angle()) <= 0.5) lat = angle(); x = limit(px, WEST + 12, end(lat)); if (end(lat) - x < 9) x = end(lat); };
  const at = (i) => lat === PORTS[i][1] && x === end(lat);

  const svg = stage.svg(W, H, 'At the top a person holds a board on a string toward a star. Below on the left a ship on the sea with three ports, on the right what the person sees: the board between the sea and the star');
  // From the side, true to scale: 5.5 units are 1 cm.
  const EX = 52, EY = 86, CM = 5.5;
  svg.add('path', { d: `M${EX} ${EY}H350`, class: 'a dashed' });
  svg.add('text', { x: 350, y: EY + 16, class: 'a end' }, 'to the horizon');
  const ray = svg.add('path', { class: 'b dashed' }), star = svg.add('path', { class: 'b solid plain' }), starry = (e, px, py, r) => svg.set(e, { d: `M${[...Array(10)].map((_, i) => { const a = i / 10 * TAU, k = i % 2 ? r * 0.42 : r; return `${round(px + k * Math.sin(a), 1)} ${round(py - k * Math.cos(a), 1)}`; }).join('L')}Z` });
  svg.add('path', { d: `M${EX - 2} ${EY - 20}C${EX - 34} ${EY - 30} ${EX - 44} ${EY + 4} ${EX - 30} ${EY + 14}V${EY + 30}H${EX - 10}V${EY + 20}H${EX - 3}L${EX - 2} ${EY + 12}L${EX + 3} ${EY + 3}L${EX - 2} ${EY - 4}Z`, class: 'f area' });
  svg.add('circle', { cx: EX - 8, cy: EY - 3, r: 2.5, style: 'fill:var(--text);stroke:none' });
  const string = svg.add('path', { class: 'd bold' }), tail = svg.add('path', { class: 'd bold' });
  const knots = PORTS.map(([name]) => [svg.add('circle', { r: 4.5, class: 'd dot' }), name]);
  const board = svg.add('path', { class: 'e heavy' });
  // The map
  svg.add('rect', { x: WEST - 16, y: TOP - 8, width: 222, height: BOTTOM - TOP + 16, rx: 10, class: 'a area plain', style: 'fill-opacity:.14' });
  svg.add('path', { d: `M${LATS.map((l) => `${round(coast(l), 1)} ${round(Y(l) + (l === LOW ? 8 : l === HIGH ? -8 : 0), 1)}`).join('L')}H230V${BOTTOM + 8}Z`, class: 'f area' });
  const line = svg.add('path', { class: 'd dashed' });
  for (const [name, l] of PORTS) {
    svg.add('circle', { cx: coast(l), cy: Y(l), r: 6, class: 'd dot' });
    svg.add('text', { x: coast(l) + 20, y: Y(l) + 5, class: 'd strong middle' }, name);
  }
  const ship = svg.group();
  ship.add('circle', { r: 16, class: 'e halo' });
  ship.add('circle', { r: 12, class: 'e grip' });
  ship.add('path', { d: 'M-7 2H7L4.5 6H-4.5ZM-1 0.5V-7L6 0.5Z', style: 'fill:var(--card);stroke:none' });
  // What the person sees
  const VX = 292, SEA = 286, UP = 7.2;
  svg.add('rect', { x: 238, y: TOP - 8, width: 114, height: SEA - TOP + 8, rx: 10, style: 'fill:var(--text);fill-opacity:.1;stroke:none' });
  svg.add('path', { d: `M238 ${SEA}H352V${BOTTOM + 8}H238Z`, class: 'a area plain' });
  svg.add('path', { d: `M238 ${SEA}H352`, class: 'a bold' });
  const wood = svg.add('rect', { x: VX - 32, width: 64, rx: 2, class: 'e area bold' });
  const seen = svg.add('path', { class: 'b solid plain' });

  function draw() {
    const d = far(angle()) * CM, bx = EX + d, high = BOARD * CM, a = rad(lat);
    const k = Math.min(285 / Math.cos(a), (EY - 12) / Math.sin(a));
    svg.set(ray, { d: `M${EX} ${EY}L${EX + (k - 12) * Math.cos(a)} ${EY - (k - 12) * Math.sin(a)}` });
    starry(star, EX + k * Math.cos(a), EY - k * Math.sin(a), 9);
    svg.set(board, { d: `M${bx} ${EY}V${EY - high}` });
    const my = EY + 4, by = EY - high / 2, on = (cm) => { const t = 1 - cm * CM / d; return [EX + t * (bx - EX), my + t * (by - my)]; };
    svg.set(string, { d: `M${EX} ${my}L${bx} ${by}` });
    svg.set(tail, { d: `M${EX} ${my}V${my + 27}` });
    // The knot in the teeth, those nearer to the board on the string, and the others on the end that hangs down.
    let hang = 0;
    [...knots].reverse().forEach(([e], j) => {
      const i = PORTS.length - 1 - j, cm = far(PORTS[i][1]), p = i < knot ? [EX, my + 13 * ++hang] : on(cm);
      svg.set(e, { cx: p[0], cy: p[1], r: i === knot ? 6 : 4 });
    });
    svg.set(line, { d: `M${WEST - 16} ${Y(angle())}H${coast(angle()) - 7}` });
    svg.set(ship.root, { transform: `translate(${round(x)} ${round(Y(lat))})` });
    svg.set(wood, { y: SEA - angle() * UP, height: angle() * UP });
    starry(seen, VX, SEA - lat * UP, 9);
  }
  stage.drawn(draw);
  const diff = () => lat - angle();
  stage.numbers(() => `the [b:star] is ${fits() ? '[e:at the upper edge]' : diff() > 0 ? 'above the [e:board]' : 'lower than the upper edge'}`);
  stage.choice({ label: 'Knot between the teeth', options: PORTS.map(([n]) => `Knot ${n}`), get: () => knot, set: (v) => { knot = v; } });
  stage.handle({
    at: () => [x, Y(lat)], to: (px, py) => place(px, LOW + (BOTTOM - py) / (BOTTOM - TOP) * (HIGH - LOW)),
    axes: [
      { label: 'The ship, from west to east', min: WEST + 12, max: EAST, step: 2, get: () => x, set: (v) => { x = Math.min(v, end(lat)); if (end(lat) - x < 3) x = end(lat); } },
      { label: 'The ship, from south to north', min: LOW + 1, max: HIGH - 1, step: 0.5, get: () => lat, set: (v) => { const e = x === end(lat); lat = v; x = e ? end(v) : Math.min(x, end(v)); }, say: (v) => `${say(v)}° north` },
    ],
  });
  const go = (k, l, px) => () => { [knot, lat] = [k, l]; x = px ?? end(l); stage.update(); };
  return {
    checks: { edge: () => !stage.held && knot === 1 && fits(), port: () => !stage.held && knot === 1 && at(1), other: () => !stage.held && knot === 2 && at(2) },
    solve: { edge: go(1, 12, 62), port: go(1, 12), other: go(2, 16) },
  };
});
