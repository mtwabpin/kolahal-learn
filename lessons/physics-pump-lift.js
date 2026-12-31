// A hydraulic lift: a finger pumps a thin piston, and a car on a wide one rises a little with each stroke.
visual('physics-pump-lift', (stage) => {
  const WIDE = 400, THIN = [5, 10, 20], CAR = 8000, STROKE = 40, MOST = 8; // areas in cm², newtons, centimeters
  let kind = 1, down = 0, way = 0, lift = 0;
  const thin = () => THIN[kind], pressure = CAR / WIDE; // newtons on each cm², the same on both pistons
  const push = () => pressure * thin();
  /** Moves the hand to a depth. Down, the oil goes under the car. Up, it is sucked in from the tank and the car stays. */
  function pump(to) {
    to = limit(to, 0, STROKE);
    if (to > down) { to = Math.min(to, down + (MOST - lift) * WIDE / thin()); way += to - down; lift += (to - down) * thin() / WIDE; }
    down = to;
  }

  // The pistons and their ways have one scale, 3.2 units for a centimeter. The car is drawn far too small.
  const W = 360, H = 306, CM = 3.2, PX = 92, CX = 246, FLOOR = 286, PIPE = 272, across = (area) => 2 * Math.sqrt(area / Math.PI) * CM;
  const svg = stage.svg(W, H, 'A thin piston with a handle and a wide piston with a car on it, joined by a pipe full of oil');
  const oil = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.45' }), wall = svg.add('path', { class: 'f bold' });
  svg.add('rect', { x: 14, y: 214, width: 34, height: 72, rx: 3, class: 'b area plain' });
  svg.add('path', { d: 'M14 204V286H48V204M48 279H60', class: 'f bold' });
  svg.add('text', { x: 31, y: 196, class: 'middle' }, 'tank');
  const thinPiston = svg.add('rect', { height: 8, rx: 2, class: 'a solid plain' }), rod = svg.add('path', { class: 'a heavy' });
  const hand = svg.arrow('a heavy'), handText = svg.add('text', { x: PX + 22, class: 'a strong' });
  const halo = svg.add('circle', { cx: PX, r: 14, class: 'a halo' }), grip = svg.add('circle', { cx: PX, r: 8, class: 'a grip' });
  const half = across(WIDE) / 2;
  svg.add('path', { d: `M${CX - 66} 158H${CX + 88}`, class: 'f dashed' });
  const car = svg.group();
  car.add('rect', { x: CX - half + 2, y: 232, width: half * 2 - 4, height: 10, rx: 2, class: 'd solid plain' });
  car.add('path', { d: `M${CX} 232V162M${CX - 62} 160H${CX + 62}`, class: 'd heavy' });
  car.add('path', { d: `M${CX - 54} 146V126Q${CX - 54} 118 ${CX - 44} 117L${CX - 30} 114L${CX - 14} 94Q${CX - 10} 90 ${CX - 4} 90H${CX + 18}Q${CX + 24} 90 ${CX + 28} 95L${CX + 40} 114Q${CX + 56} 115 ${CX + 56} 126V146Z`, class: 'd area' });
  for (const x of [-32, 34]) car.add('circle', { cx: CX + x, cy: 147, r: 11, class: 'dot' });
  car.add('text', { x: CX, y: 134, class: 'd strong middle' }, `${CAR} N`);
  for (let n = 0; n <= MOST; n += 2) {
    svg.add('path', { d: `M${CX + 78} ${158 - n * CM}h${n % 4 ? 5 : 10}`, class: 'd' });
    if (n % 4 === 0) svg.add('text', { x: CX + 93, y: 162 - n * CM }, n);
  }
  svg.add('text', { x: CX + 82, y: 114, class: 'middle' }, 'cm');
  const high = () => 62 + down * CM;
  function draw() {
    const r = across(thin()) / 2 + 1, y = high() + 72, rise = lift * CM;
    svg.set(oil, { d: `M${PX - r} ${y + 4}H${PX + r}V${PIPE}H${CX - half}V${round(240 - rise)}H${CX + half}V${FLOOR}H${PX - r}Z` });
    svg.set(wall, { d: `M${PX - r} 128V${FLOOR}H${CX + half}V196M${PX + r} 128V${PIPE}H${CX - half}V196` });
    svg.set(thinPiston, { x: PX - r + 1.5, y, width: 2 * r - 3 });
    svg.set(rod, { d: `M${PX} ${y}V${high()}` });
    const l = 10 + push() * 0.07;
    hand.to(PX, high() - 18 - l, PX, high() - 18);
    svg.set(handText, { y: high() - 14 - l / 2 }, `${push()} N`);
    for (const e of [halo, grip]) svg.set(e, { cy: high() });
    svg.set(car.root, { transform: `translate(0 ${round(-rise)})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:You:] ${push()} N, ${say(way, 0)} cm of way | [d:Car:] ${CAR} N, ${say(lift, 1)} cm up`);
  stage.handle({
    at: () => [PX, high()], way: 'upright', to: (x, y) => pump((y - 62) / CM),
    axes: [{ label: 'Handle of the pump, pushed down', min: 0, max: STROKE, step: 1, get: () => down, set: pump, say: (v) => `${say(v, 0)} cm` }],
  });
  const drop = () => { [down, way, lift] = [0, 0, 0]; };
  stage.choice({ label: 'Area of the thin piston', options: THIN.map((a) => `${a} cm²`), get: () => kind, set: (i) => { kind = i; drop(); } });
  stage.buttons([['Let the car down', drop]]);
  const solve = (i, times) => () => { kind = i; drop(); for (let n = 0; n < times; n++) { pump(0); pump(STROKE); } stage.update(); };
  const film = (i, times) => async (f) => {
    if (kind !== i) await f.set(1, i); else if (lift) await f.press('Let the car down');
    for (let n = 0; n < times; n++) { if (n) await f.set(0, 0); await f.set(0, STROKE); }
  };
  return {
    checks: {
      two: () => kind === 1 && lift >= 1.99,
      gentle: () => kind === 0 && lift >= 0.99,
      quick: () => kind === 2 && lift >= 1.95,
    },
    solve: { two: solve(1, 2), gentle: solve(0, 2), quick: solve(2, 1) },
    film: { two: film(1, 2), gentle: film(0, 2), quick: film(2, 1) },
  };
});
