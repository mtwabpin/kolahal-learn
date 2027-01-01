// Navigation in the Caroline Islands: the canoe stands still, and the islands come past. An island off to the side, out of sight, moves back from under one star of the
// horizon to the next, and each step is a part of the voyage (etak). The same voyage can be seen as a map, where the canoe moves.
visual('people-sea-etak', (stage) => {
  const W = 360, H = 292, WAY = 100, SIDE = 50, K = 1.5, CX = 180, CY = 196, R = 168, POINT = 360 / 32, tan = (d) => Math.tan(d * TAU / 360);
  // The island at the side lies over the middle of the way, 50 sea miles off. So it goes from 45° ahead to 45° behind: 8 points of the star compass.
  const AT = Array.from({ length: 9 }, (_, i) => WAY / 2 - SIDE * tan(45 - i * POINT));
  let gone = 0, map = 0; // gone: sea miles
  const bearing = (g = gone) => Math.atan2(WAY / 2 - g, SIDE) * 360 / TAU, step = () => AT.filter((a) => gone >= a - 0.01).length - 1;
  const go = (v) => { const g = limit(v, 0, WAY), near = AT.find((a) => Math.abs(a - g) <= 1.3); gone = near ?? g; };
  const svg = stage.svg(W, H, 'A canoe seen from above, the island it left, the island it sails to and a third island at the side. Around it the stars that rise and set on the horizon');
  const arc = svg.add('path', { d: `M${CX - R} ${CY}A${R} ${R} 0 0 1 ${CX + R} ${CY}`, class: 'f dashed' });
  const ring = svg.group(), stars = [];
  const star = (r) => `M${[...Array(8)].map((_, i) => { const a = i / 8 * TAU, k = i % 2 ? r * 0.38 : r; return `${round(k * Math.sin(a), 1)} ${round(-k * Math.cos(a), 1)}`; }).join('L')}Z`;
  for (let i = -8; i <= 8; i++) stars.push([i, ring.add('path', { d: star(6), class: 'b solid plain' })]);
  const tip = svg.add('path', { d: star(12), class: 'b solid plain' }); // the star on the map, as far from the canoe as on the horizon
  const ray = svg.add('path', { class: 'b bold' }), beyond = svg.add('path', { class: 'b dashed' }), lane = svg.add('path', { class: 'c dashed' });
  const isle = (color, name) => {
    const g = svg.group();
    g.add('path', { d: 'M-13 2Q-10 -9 1 -8Q13 -8 13 2Q8 9 -2 8Q-12 9 -13 2Z', class: `${color} area bold` });
    return [g, name ? svg.add('text', { class: `${color} middle` }, name) : null];
  };
  const [from, fromName] = isle('d', 'start'), [goal, goalName] = isle('d', 'goal'), [side] = isle('c');
  const halo = svg.add('circle', { r: 17, class: 'halo' });
  const canoe = svg.group();
  canoe.add('path', { d: 'M-22 0Q0 -7 22 0Q0 7 -22 0Z', class: 'e solid' });
  canoe.add('path', { d: 'M-13 -14H13M-8 -14V-2M8 -14V-2', class: 'e bold' });
  const words = svg.add('text', { x: CX, y: CY + 62, class: 'strong middle' });
  // Where things are in the drawing: the canoe stays in the middle, or the islands stay where they are.
  const off = () => (map ? 0 : WAY / 2 - gone) * K, X = (mile) => CX + (mile - WAY / 2) * K + off(), boat = () => X(gone), third = () => [X(WAY / 2), CY - SIDE * K];
  const put = (g, x, y) => svg.set(g.root, { transform: `translate(${round(x)} ${round(y)})` });
  function draw() {
    const bx = boat(), [tx, ty] = third(), k = step();
    for (const [i, e] of stars) {
      const a = i * POINT * TAU / 360, now = i === 4 - k;
      svg.set(e, { d: star(now ? 12 : 6), transform: `translate(${round(CX + R * Math.sin(a))} ${round(CY - R * Math.cos(a))})`, style: now ? null : 'fill-opacity:.55' });
    }
    svg.show(ring, !map); svg.show(arc, !map); svg.show(tip, map);
    const b = bearing() * TAU / 360;
    svg.set(tip, { transform: `translate(${round(bx + R * Math.sin(b))} ${round(CY - R * Math.cos(b))})` });
    svg.set(ray, { d: `M${bx} ${CY}L${tx} ${ty}` });
    svg.set(beyond, { d: `M${tx} ${ty}L${bx + (R - 14) * Math.sin(b)} ${CY - (R - 14) * Math.cos(b)}` });
    svg.set(lane, { d: map ? `M${X(0)} ${CY}H${X(WAY)}` : `M${CX - WAY / 2 * K} ${ty}H${CX + WAY / 2 * K}` });
    svg.set(lane, { class: map ? 'e dashed' : 'c dashed' });
    put(from, X(0), CY); put(goal, X(WAY), CY); put(side, tx, ty); put(canoe, bx, CY);
    svg.set(fromName, { x: X(0), y: CY + 26 }); svg.set(goalName, { x: X(WAY), y: CY + 26 });
    // Beside the canoe's own island a name would lie on the canoe's.
    svg.show(fromName, X(0) > 18); svg.show(goalName, X(WAY) < 342);
    svg.show(from, X(0) > 12); svg.show(goal, X(WAY) < 348);
    svg.set(halo, { cx: map ? bx : tx, cy: map ? CY : ty, class: map ? 'e halo' : 'c halo' });
    svg.set(words, {}, map ? 'The canoe moves' : 'The islands move');
  }
  stage.drawn(draw);
  stage.numbers(() => `[c:steps] ${step()} of 8 | ${Math.round(gone)} of ${WAY} sea miles`);
  stage.choice({ label: 'How the voyage is seen', options: ['From the canoe', 'As a map'], get: () => map, set: (v) => { map = v; } });
  stage.handle({
    at: () => (map ? [boat(), CY] : third()), way: 'sideways',
    to: (x) => go(map ? (x - CX) / K + WAY / 2 : WAY / 2 - (x - CX) / K),
    axes: [{ label: 'Sea miles sailed', min: 0, max: WAY, step: 1, get: () => gone, set: go, say: (v) => `${Math.round(v)} sea miles, step ${step()}` }],
  });
  const set = (g, m) => () => { [gone, map] = [g, m]; stage.update(); }, is_ = (k, m) => () => !stage.held && map === m && Math.abs(gone - AT[k]) < 0.01;
  return { checks: { one: is_(1, 0), all: is_(8, 0), map: is_(4, 1) }, solve: { one: set(AT[1], 0), all: set(AT[8], 0), map: set(AT[4], 1) },
    film: { map: async (film) => { await film.press('As a map'); await film.set(1, AT[4]); } } };
});
