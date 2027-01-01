// A bus from above, and somebody who stands in it. The finger pulls the arrow of its acceleration: forward, back, to the sides. From the street
// there is one force, by which the bus takes her along. Seen from the bus there seems to be a second one, the other way.
visual('physics-moving-bus', (stage) => {
  const SPEED = 10, M = 20, CX = 180, CY = 126, LONG = 264, WIDE = 74, WHO = 246, FROM = 116, PER = 17, MOST = 4, N = 0.212; // m/s, units for a meter, for 1 m/s² and for a newton
  let ahead = 0, left = 0, mass = 60, inside = false;

  // ---- The numbers ----
  const size = () => Math.hypot(ahead, left), force = () => mass * size();
  /** To go on at 10 m/s with so much acceleration to the side, the road has this radius in meters. */
  const radius = () => SPEED * SPEED / left;

  const svg = stage.svg(360, 240, 'A bus seen from above, with a passenger and arrows for its acceleration and the forces on her');
  svg.root.style.overflow = 'hidden';
  const road = svg.group();
  const lanes = [0, 1].map(() => road.add('path', { class: 'f bold', style: 'stroke-width:3' }));
  const bus = svg.group();
  bus.add('rect', { x: CX - LONG / 2, y: CY - WIDE / 2, width: LONG, height: WIDE, rx: 12, style: 'fill:var(--card);stroke:var(--text);stroke-width:2.5' });
  bus.add('path', { d: `M${CX + LONG / 2 - 14} ${CY - 28}Q${CX + LONG / 2 - 6} ${CY} ${CX + LONG / 2 - 14} ${CY + 28}`, class: 'f heavy' });
  for (const x of [62, 88, 114, 140, 166, 192]) for (const y of [CY - 30, CY + 15]) bus.add('rect', { x, y, width: 15, height: 15, rx: 4, class: 'f area plain' });
  const straight = svg.add('path', { d: `M${WHO} ${CY}H356`, class: 'f dashed', style: 'stroke-width:2' });
  const whoShoulders = svg.add('ellipse', { cx: WHO, cy: CY, rx: 8, ry: 15, class: 'e area' }), push = svg.arrow('a heavy'), seems = svg.arrow('c heavy'), head = svg.add('circle', { cx: WHO, cy: CY, r: 7, class: 'e dot' });
  const own = svg.arrow('d heavy'), dot = svg.add('circle', { cx: FROM, cy: CY, r: 4, class: 'd solid plain' }), grip = ['d halo', 'd grip'].map((c, i) => svg.add('circle', { r: i ? 8 : 14, class: c }));
  const words = svg.add('text', { x: 2, y: 14 });

  /** A line of the road: a part of a circle that the bus is on, at so many units to its left. */
  function edge(side) {
    if (!left) return `M0 ${CY - side}H360`;
    const r = radius() * M, own = Math.abs(r - side), y = CY - r, pick = (x) => round(y + Math.sign(r) * Math.sqrt(Math.max(0, own * own - (x - CX) ** 2)), 1);
    return `M-4 ${pick(-4)}${Array.from({ length: 24 }, (_, i) => { const x = -4 + (i + 1) * 368 / 24; return `L${round(x, 1)} ${pick(x)}`; }).join('')}`;
  }
  function draw() {
    [62, -62].forEach((s, i) => svg.set(lanes[i], { d: edge(s) }));
    svg.set(road.root, { opacity: inside ? 0.25 : 1 });
    svg.show(straight, !inside);
    const k = mass * N;
    push.to(WHO, CY, WHO + ahead * k, CY - left * k, 13);
    seems.to(WHO, CY, WHO - ahead * k, CY + left * k, 13);
    if (!inside) seems.show(false);
    own.to(FROM, CY, FROM + ahead * PER, CY - left * PER, 13);
    for (const e of grip) svg.set(e, { cx: FROM + ahead * PER, cy: CY - left * PER });
    const drive = [ahead > 0 ? 'speeds up' : ahead < 0 ? 'brakes' : '', left > 0 ? 'turns left' : left < 0 ? 'turns right' : ''].filter(Boolean).join(' and ');
    svg.set(words, {}, drive ? `The bus ${drive}` : 'Straight on, at a steady speed');
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:acceleration] ${is(size(), 1)} m/s² | [a:push of the bus] ${is(force(), 0)} N${inside ? ` | [c:seems to push] ${is(force(), 0)} N` : ''}`);
  const put = (x, y) => { const r = Math.hypot(x, y), k = r > MOST ? MOST / r : 1; [ahead, left] = [x * k, y * k].map((v) => Math.sign(v) * Math.floor(Math.abs(v) * 2 + (k < 1 ? 1e-9 : 0.5)) / 2 + 0); };
  const words1 = (v) => `${say(v, 1)} meters per second squared`;
  stage.handle({
    at: () => [FROM + ahead * PER, CY - left * PER], to: (x, y) => put((x - FROM) / PER, (CY - y) / PER),
    axes: [
      { label: 'Acceleration forward', min: -MOST, max: MOST, step: 0.5, get: () => ahead, set: (v) => put(v, left), say: words1 },
      { label: 'Acceleration to the left', min: -MOST, max: MOST, step: 0.5, get: () => left, set: (v) => put(ahead, v), say: words1 },
    ],
  });
  stage.slider({ label: 'Mass of the passenger', color: 'e', min: 20, max: 80, step: 10, get: () => mass, set: (v) => { mass = v; }, say: (v) => `${v} kg` });
  stage.choice({ label: 'Seen from', options: ['From the street', 'From the bus'], get: () => (inside ? 1 : 0), set: (v) => { inside = !!v; } });
  const go = (x, y, view) => () => { [ahead, left, inside] = [x, y, view]; stage.update(); };
  return {
    checks: {
      brake: () => !stage.held && ahead <= -2 && Math.abs(left) <= 0.5,
      left: () => !stage.held && left >= 2 && Math.abs(ahead) <= 0.5,
      both: () => !stage.held && inside && ahead <= -1 && left <= -1,
    },
    solve: { brake: go(-3, 0, false), left: go(0, 3, false), both: go(-2, -2.5, true) },
  };
});
