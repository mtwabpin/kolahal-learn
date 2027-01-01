// A robot arm seen from above with a post in its way. For each place of the hand there are two ways to bend the arm. Below is the map of all its angles, with those that hit the post.
visual('engineering-mechanisms-elbows', (stage) => {
  // Units of the drawing. Both parts of the arm are equally long. Angles in degrees, counterclockwise: the shoulder from the right, the elbow from the upper arm.
  const BX = 96, BY = 98, PART = 96, WIDE = 4, POST = [201, 83, 15], GOALS = [[243, 45], [243, 131]], LEAST = 44, NEAR = 130, MAP = [44, 214, 348, 312];
  let hand = [176, 158], way = 0;
  const DEG = 360 / TAU, turn = (v) => ((v + 540) % 360) - 180;
  const far = () => Math.hypot(hand[0] - BX, hand[1] - BY);
  /** The two pairs of angles for the hand's place: the rule of cosines, and the elbow to one side or to the other. */
  function angles(side) {
    const d = far(), bend = Math.acos(limit(d * d / (2 * PART * PART) - 1, -1, 1)) * (side ? -1 : 1);
    const to = Math.atan2(BY - hand[1], hand[0] - BX), off = Math.atan2(PART * Math.sin(bend), PART + PART * Math.cos(bend));
    return [turn((to - off) * DEG), bend * DEG];
  }
  const spots = ([s, e]) => { const a = s / DEG, b = (s + e) / DEG, k = [BX + PART * Math.cos(a), BY - PART * Math.sin(a)]; return [[BX, BY], k, [k[0] + PART * Math.cos(b), k[1] - PART * Math.sin(b)]]; };
  function gap(p, q, c) { const dx = q[0] - p[0], dy = q[1] - p[1], t = limit(((c[0] - p[0]) * dx + (c[1] - p[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(p[0] + dx * t - c[0], p[1] + dy * t - c[1]); }
  const hits = (pair) => { const [b, k, h] = spots(pair); return Math.min(gap(b, k, POST), gap(k, h, POST)) < POST[2] + WIDE; };

  const svg = stage.svg(360, 330, 'A robot arm with a post in its way, and below it a map of the two joint angles');
  svg.add('circle', { cx: BX, cy: BY, r: 2 * PART, class: 'f dashed', style: 'fill:none', 'clip-path': 'url(#elbow-view)' });
  const clip = svg.add('clipPath', { id: 'elbow-view' });
  clip.append(svg.add('rect', { width: 360, height: 196 }));
  GOALS.forEach(([x, y], i) => { svg.add('circle', { cx: x, cy: y, r: 15, class: 'd bold', style: 'fill:none' }); svg.add('text', { x: x + 27, y: y + 5, class: 'd strong middle' }, 'AB'[i]); });
  const arms = [0, 1].map(() => svg.add('path', { style: 'stroke-linejoin:round;stroke-linecap:round' }));
  svg.add('circle', { cx: POST[0], cy: POST[1], r: POST[2], class: 'c area' });
  svg.add('circle', { cx: BX, cy: BY, r: 9, class: 'f solid' });
  const knee = svg.add('circle', { r: 5, class: 'f dot' }), grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  // The map: the shoulder from left to right, the elbow upward, both from -180 to 180. What hits the post is worked out once, every 3 degrees.
  const [L, T, R, B] = MAP, MX = (s) => L + (s + 180) / 360 * (R - L), MY = (e) => B - (e + 180) / 360 * (B - T), G = 3;
  svg.add('rect', { x: L, y: T, width: R - L, height: B - T, class: 'f', style: 'fill:none' });
  let blocked = '';
  for (let e = -180; e < 180; e += G) for (let s = -180; s < 180; s += G) {
    const from = s;
    while (s < 180 && hits([s + G / 2, e + G / 2])) s += G;
    if (s > from) blocked += `M${round(MX(from), 1)} ${round(MY(e), 1)}H${round(MX(s), 1)}V${round(MY(e + G) - 0.2, 1)}H${round(MX(from), 1)}Z`;
  }
  svg.add('path', { d: blocked, class: 'c area', style: 'stroke:none' });
  svg.add('path', { d: `M${L} ${MY(0)}H${R}M${MX(0)} ${T}V${B}`, class: 'grid' });
  svg.add('text', { x: R, y: 327, class: 'end' }, 'shoulder');
  svg.add('text', { x: L, y: 207 }, 'elbow');
  for (const v of [-180, 0, 180]) { if (v < 180) svg.add('text', { x: MX(v), y: 327, class: 'middle' }, `${say(v)}°`); svg.add('text', { x: L - 5, y: MY(v) + (v === 0 ? 4 : v > 0 ? 10 : -1), class: 'end' }, `${say(v)}°`); }
  const dots = [0, 1].map(() => svg.add('circle', {}));

  function draw() {
    [0, 1].forEach((i) => {
      const pair = angles(i), p = spots(pair), on = i === way;
      svg.set(arms[i], { d: p.map((q, k) => `${k ? 'L' : 'M'}${round(q[0], 1)} ${round(q[1], 1)}`).join(''), class: `${hits(pair) ? 'c' : 'a'}${on ? '' : ' dashed'}`, style: `stroke-width:${on ? 8 : 3};stroke-linejoin:round;stroke-linecap:round` });
      svg.set(dots[i], { cx: MX(pair[0]), cy: MY(pair[1]), r: on ? 6 : 5, class: on ? 'e dot' : 'e', style: on ? null : 'fill:var(--card)' });
      if (on) svg.set(knee, { cx: p[1][0], cy: p[1][1] });
    });
    svg.root.append(dots[way]);
    for (const g of grip) svg.set(g, { cx: hand[0], cy: hand[1] });
  }
  stage.drawn(draw);
  stage.numbers(() => { const [s, e] = angles(way); return `Shoulder ${is(s, 0)}° | elbow ${is(e, 0)}° | ${hits([s, e]) ? '[c:hits the post]' : '[a:free]'}`; });
  function put(x, y) {
    // To the right of the shoulder, where one elbow is above and the other below.
    hand = [limit(x, NEAR, 346), limit(y, 14, 182)];
    const d = far() || 1e-6, r = limit(d, LEAST, 2 * PART);
    if (r !== d) hand = d < 0.01 ? [BX + r, BY] : [BX + (hand[0] - BX) * r / d, BY + (hand[1] - BY) * r / d];
  }
  stage.handle({
    at: () => hand, to: put,
    axes: [
      { label: 'Hand, to the right', min: NEAR, max: 346, step: 2, get: () => hand[0], set: (v) => put(v, hand[1]), say: (v) => say(v - BX, 0) },
      { label: 'Hand, downward', min: 14, max: 182, step: 2, get: () => hand[1], set: (v) => put(hand[0], v), say: (v) => say(v - BY, 0) },
    ],
  });
  stage.choice({ label: 'Elbow', options: ['Elbow below', 'Elbow above'], get: () => way, set: (i) => { way = i; } });
  const near = (p, r) => Math.hypot(hand[0] - p[0], hand[1] - p[1]) <= r, go = (p, w) => () => { way = w ?? way; put(...p); stage.update(); };
  return {
    checks: {
      above: () => !stage.held && near(GOALS[0], 8) && !hits(angles(way)),
      below: () => !stage.held && near(GOALS[1], 8) && !hits(angles(way)),
      one: () => !stage.held && angles(0)[1] <= 4,
    },
    solve: { above: go(GOALS[0], 1), below: go(GOALS[1], 0), one: go([310, 182]) },
  };
});
