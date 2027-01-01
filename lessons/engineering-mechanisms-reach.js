// A robot arm of two parts, seen from above, and all places that its hand can reach. The elbow can be built in at another place, and the robot can be moved along its rail.
visual('engineering-mechanisms-reach', (stage) => {
  // Centimeters. The arm is 100 long in all. The elbow bends by 150° at most.
  const LONG = 100, BEND = 150, UNIT = 1.6, RAIL = 196, CUPS = [[136, -85], [126, -18], [14, -55]];
  let first = 70, base = 100, hand = [72, -62];
  const second = () => LONG - first, far = ([x, y]) => Math.hypot(x - base, y);
  /** The distance from the shoulder with the elbow bent by an angle: the rule of cosines. */
  const reach = (bend) => Math.sqrt(first ** 2 + second() ** 2 + 2 * first * second() * Math.cos(bend * TAU / 360));
  const inside = (p) => far(p) <= LONG + 1e-6 && far(p) >= reach(BEND) - 1e-6;
  const X = (x) => x * UNIT, Y = (y) => RAIL + y * UNIT;
  /** The hand goes to the nearest place that the arm reaches, and stays on the picture. */
  function put(x, y) {
    hand = [limit(x, 8, 217), limit(y, -114, 64)];
    const d = far(hand) || 1e-6, r = limit(d, reach(BEND), LONG);
    if (Math.abs(r - d) > 1e-6) hand = d < 0.01 ? [base, -r] : [base + (hand[0] - base) * r / d, hand[1] * r / d];
    // Pushed out of the hole it could leave the picture at the side: then it goes along the hole's edge, toward the top, until it is back.
    const seen = ([v, w]) => v > 7.9 && v < 217.1 && w > -114.1 && w < 64.1;
    for (let a = Math.atan2(hand[1], hand[0] - base), i = 0; !seen(hand) && i < 180; i++) {
      a += (Math.cos(a) > 0 ? -1 : 1) * TAU / 360;
      hand = [base + r * Math.cos(a), r * Math.sin(a)];
    }
  }
  function elbow() {
    const d = far(hand), a = Math.atan2(hand[1], hand[0] - base), c = limit((first ** 2 + d * d - second() ** 2) / (2 * first * d), -1, 1);
    return [base + first * Math.cos(a - Math.acos(c)), first * Math.sin(a - Math.acos(c))];
  }

  const svg = stage.svg(360, 310, 'A robot arm with two parts on a rail, the ring of all places its hand can reach, and three cups');
  const clip = svg.add('clipPath', { id: 'arm-view' });
  clip.append(svg.add('rect', { width: 360, height: 310 }));
  const inner = svg.group({ 'clip-path': 'url(#arm-view)' }), area = inner.add('path', { class: 'd area', 'fill-rule': 'evenodd' });
  svg.add('path', { d: `M10 ${RAIL - 5}H350M10 ${RAIL + 5}H350`, class: 'f' });
  const cups = CUPS.map(([x, y], i) => { const g = svg.group(); return { ring: g.add('circle', { cx: X(x), cy: Y(y), r: 12 }), text: g.add('text', { x: X(x), y: Y(y) + 5, class: 'middle strong' }, i + 1) }; });
  const foot = svg.add('rect', { width: 34, height: 34, y: RAIL - 17, rx: 6, class: 'f area' }), parts = ['a', 'b'].map((c) => svg.add('path', { class: c, style: 'stroke-width:10;stroke-linecap:round' }));
  const joints = [0, 1].map(() => svg.add('circle', { r: 5, class: 'f dot' })), grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];

  function draw() {
    const e = elbow(), ring = (r) => `M${X(base) - r * UNIT} ${RAIL}a${r * UNIT} ${r * UNIT} 0 1 0 ${2 * r * UNIT} 0a${r * UNIT} ${r * UNIT} 0 1 0 ${-2 * r * UNIT} 0Z`;
    svg.set(area, { d: ring(LONG) + ring(reach(BEND)) });
    cups.forEach((c, i) => svg.set(c.ring, { class: inside(CUPS[i]) ? 'd bold' : 'c dashed', style: 'fill:var(--card)' }));
    svg.set(foot, { x: X(base) - 17 });
    svg.set(parts[0], { d: `M${X(base)} ${RAIL}L${round(X(e[0]), 1)} ${round(Y(e[1]), 1)}` });
    svg.set(parts[1], { d: `M${round(X(e[0]), 1)} ${round(Y(e[1]), 1)}L${round(X(hand[0]), 1)} ${round(Y(hand[1]), 1)}` });
    svg.set(joints[0], { cx: X(base), cy: RAIL });
    svg.set(joints[1], { cx: X(e[0]), cy: Y(e[1]) });
    for (const g of grip) svg.set(g, { cx: X(hand[0]), cy: Y(hand[1]) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Upper arm] ${first} cm | [b:forearm] ${second()} cm | [d:reaches] from ${say(reach(BEND), 0)} to ${LONG} cm`);
  stage.handle({
    at: () => [X(hand[0]), Y(hand[1])], to: (x, y) => put(x / UNIT, (y - RAIL) / UNIT),
    axes: [
      { label: 'Hand, to the right', min: 8, max: 217, step: 1, get: () => hand[0], set: (v) => put(v, hand[1]), say: (v) => `${say(v, 0)} cm` },
      { label: 'Hand, to the front', min: -114, max: 64, step: 1, get: () => hand[1], set: (v) => put(hand[0], v), say: (v) => `${say(-v, 0)} cm` },
    ],
  });
  stage.slider({ label: 'Length of the upper arm', color: 'a', min: 30, max: 80, step: 1, get: () => first, set: (v) => { first = v; put(...hand); }, say: (v) => `${v} cm of ${LONG}` });
  stage.slider({ label: 'Place on the rail', color: 'f', min: 30, max: 195, step: 1, get: () => base, set: (v) => { const by = v - base; base = v; put(hand[0] + by, hand[1]); }, say: (v) => `${v} cm` });
  const at = (i) => Math.hypot(hand[0] - CUPS[i][0], hand[1] - CUPS[i][1]) <= 5;
  const go = (f, b, i) => () => { first = f; base = b; if (i !== undefined) put(...CUPS[i]); else put(...hand); stage.update(); };
  return {
    checks: { far: () => !stage.held && at(0), near: () => !stage.held && at(1) && first <= 65, all: () => !stage.held && CUPS.every(inside) },
    solve: { far: go(70, 100, 0), near: go(50, 100, 1), all: go(50, 90) },
  };
});
