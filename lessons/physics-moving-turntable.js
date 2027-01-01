// A puck slides straight out from the middle of ground that turns, without friction. From above it is the ground that turns away under it; for those who turn
// along, the puck is carried off to its right. How far depends on how much the ground turns meanwhile: much on a merry-go-round, next to nothing in a sink.
visual('physics-moving-turntable', (stage) => {
  const DAY = 86164, NORTH = Math.SQRT1_2; // seconds for a turn of the Earth; the sine of 45°, for the ground at that latitude
  const CASES = [
    { name: 'Merry-go-round', far: 3, speed: 3, spin: TAU / 8, mate: 'friend', size: '3 m', start: 'you' },
    { name: 'Sink', far: 0.15, speed: 0.03, spin: TAU / DAY * NORTH, mate: 'drain', size: '15 cm', start: 'water' },
    { name: 'Air', far: 1e5, speed: 10, spin: TAU / DAY * NORTH, mate: 'town', size: '100 km', start: 'air' },
  ];
  const CX = 180, CY = 158, R = 126;
  let which = 0, along = 0, ground = false; // which case, how far out the ball is (0 to 1), and whether one turns along

  // ---- The numbers ----
  const now = () => CASES[which], time = () => along * now().far / now().speed;
  /** How far the ground has turned when the ball is so far out: counterclockwise, as north of the equator. */
  const turned = (p = along) => now().spin * p * now().far / now().speed;
  const off = () => now().far * along * turned(); // how far beside the line to the friend, measured along the circle

  const svg = stage.svg(360, 306, 'A round piece of ground that turns, seen from above, with something that goes outward from its middle');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f area', style: 'fill-opacity:.12;stroke-width:2' });
  const disc = svg.group();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; disc.add('line', { x1: CX + 16 * Math.sin(a), y1: CY - 16 * Math.cos(a), x2: CX + R * Math.sin(a), y2: CY - R * Math.cos(a), class: 'grid' }); }
  const aim = svg.add('path', { class: 'd dashed', style: 'stroke-width:2' }), gap = svg.add('path', { class: 'b', style: 'stroke-width:6' });
  const trace = svg.add('path', { class: 'c bold dashed' }), path = svg.add('path', { class: 'c heavy' });
  const mate = svg.add('circle', { r: 9, class: 'd dot' }), name = svg.add('text', { class: 'd strong middle' });
  svg.add('circle', { cx: CX, cy: CY, r: 5, style: 'fill:var(--text);stroke:none' });
  const from = svg.add('text', { x: CX, y: CY + 29, class: 'middle' });
  const bow = svg.add('path', { class: 'f bold' }), bowTip = svg.add('path', { class: 'f solid plain' });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  const size = svg.add('text', { x: 2, y: 302 });

  /** A place on the picture: so far out, turned to the right by an angle from straight up. */
  const spot = (p, a) => [CX + R * p * Math.sin(a), CY - R * p * Math.cos(a)], text = (q) => q.map((v) => round(v, 1)).join(' ');
  const ball = () => spot(along, ground ? turned() : 0);
  function draw() {
    const a = turned(), friend = ground ? 0 : -a;
    svg.set(disc.root, { transform: `rotate(${round(friend * 360 / TAU, 3)} ${CX} ${CY})` });
    svg.set(aim, { d: `M${CX} ${CY}L${text(spot(1, friend))}` });
    const steps = Array.from({ length: 25 }, (_, i) => along * i / 24);
    svg.set(path, { d: `M${steps.map((p) => text(spot(p, ground ? turned(p) : 0))).join('L')}` });
    // What the puck would scratch into the ground on its way.
    svg.set(trace, { d: `M${steps.map((p) => text(spot(p, turned(p) - a))).join('L')}` });
    svg.show(trace, !ground);
    svg.set(gap, { d: along > 0.02 ? `M${text(spot(along, friend))}A${round(R * along, 1)} ${round(R * along, 1)} 0 0 1 ${text(spot(along, friend + a))}` : 'M0 0' });
    const [mx, my] = spot(1, friend), [tx, ty] = spot(1.16, friend);
    svg.set(mate, { cx: mx, cy: my });
    svg.set(name, { x: tx, y: ty + 5, 'text-anchor': friend < -0.2 ? 'end' : 'middle', class: 'd strong' }, now().mate);
    svg.set(from, {}, now().start);
    // Which way it turns: only for one who doesn't turn along.
    const [b1, b2, b3] = [spot(1.1, 2.3), spot(1.1, 1.8), spot(1.1, 1.72)], out = spot(1.15, 1.82), within = spot(1.05, 1.82);
    svg.set(bow, { d: `M${text(b1)}A${R * 1.1} ${R * 1.1} 0 0 0 ${text(b2)}` });
    svg.set(bowTip, { d: `M${text(b3)}L${text(out)}L${text(within)}Z` });
    for (const e of [bow, bowTip]) svg.show(e, !ground);
    const [x, y] = ball();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(size, {}, `to the edge: ${now().size}`);
  }
  stage.drawn(draw);
  const long = (s) => (s < 60 ? `${say(s, 1)} s` : s < 5400 ? `${say(s / 60, 0)} min` : `${say(s / 3600, 1)} h`);
  const beside = (m) => (m < 0.001 ? `${say(m * 1000, 2)} mm` : m < 1000 ? `${say(m, 1)} m` : `${say(m / 1000, 0)} km`);
  stage.numbers(() => `After ${long(time())} the ground has turned ${say(turned() * 360 / TAU, which === 1 ? 3 : 0)}° | [b:off by] ${beside(off())}`);
  const put = (p) => { along = limit(snap(p, 0.02), 0, 1); };
  stage.handle({
    at: ball, to: (x, y) => put(ground && y < CY ? Math.hypot(x - CX, y - CY) / R : (CY - y) / R),
    axes: [{ label: 'How far out it is', min: 0, max: 1, step: 0.02, get: () => along, set: put, say: (p) => `${Math.round(p * 100)}% of the way` }],
  });
  stage.choice({ label: 'What it is', options: CASES.map((c) => c.name), get: () => which, set: (v) => { if (v !== which) { which = v; along = 0; } } });
  stage.choice({ label: 'Seen from', options: ['From above', 'From the ground'], get: () => (ground ? 1 : 0), set: (v) => { ground = !!v; } });
  const there = (w) => along === 1 && which === w && !stage.held, go = (w, view) => () => { [which, ground, along] = [w, view, 1]; stage.update(); };
  return {
    checks: { above: () => there(0) && !ground, ground: () => there(0) && ground, sink: () => there(1), air: () => there(2) },
    solve: { above: go(0, false), ground: go(0, true), sink: go(1, true), air: go(2, true) },
  };
});
