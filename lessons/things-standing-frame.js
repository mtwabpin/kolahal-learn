// Why builders want triangles: the frame of a barn is pushed at its ridge. Four posts and beams with pins fold up; a slanted bar or two ropes hold them.
visual('things-standing-frame', (stage) => {
  // 40 units are 1 m. The posts are 3.25 m, the beam is 4 m. What a brace lets the frame lean is shown larger than it is.
  const M = 40, LEFT = 100, RIGHT = 260, FLOOR = 266, TALL = 130, WIDE = RIGHT - LEFT, ROOF = 58, FULL = 90, DEG = TAU / 360;
  const NONE = 0, BAR = 1, ROPE = 2, ROPES = 3;
  let brace = NONE, pull = 0, right = false, left = false;
  /** Whether the frame holds against the pull: a bar both ways, a rope only when it is stretched. */
  const holds = (p = pull) => brace === BAR || brace === ROPES || (brace === ROPE && p > 0);
  /** The pull in kilonewtons. A frame that gives way takes none. */
  const force = () => (holds() ? Math.abs(pull) / 7.5 : 0);
  const lean = () => (holds() ? Math.sign(pull) * force() * 0.3 * DEG : Math.asin(pull / TALL));
  /** The force along the brace: its part sideways is the whole pull. */
  const along = () => force() * Math.hypot(WIDE, TALL) / WIDE;
  const corners = (a = lean()) => { const dx = TALL * Math.sin(a), y = FLOOR - TALL * Math.cos(a); return { A: [LEFT, FLOOR], B: [LEFT + dx, y], C: [RIGHT + dx, y], D: [RIGHT, FLOOR], top: [(LEFT + RIGHT) / 2 + dx, y - ROOF] }; };
  const far = ([a, b], [c, d]) => Math.hypot(a - c, b - d) / M, d = (...p) => `M${p.map((q) => q.map((v) => round(v, 1)).join(' ')).join('L')}`;

  const svg = stage.svg(360, 300, 'The wooden frame of a barn: two posts, a beam and a roof, joined with pins. A finger pulls at the ridge');
  svg.add('path', { d: `M14 ${FLOOR + 6}H346`, class: 'f bold' });
  for (const x of [LEFT, RIGHT]) svg.add('path', { d: `M${x - 15} ${FLOOR + 6}h30v10h-30Z`, class: 'f area' });
  const ghost = svg.add('path', { class: 'f dashed' });
  const ties = [0, 1].map(() => svg.add('path', {})), wood = svg.add('path', { class: 'f', style: 'stroke-width:11' }), grain = svg.add('path', { style: 'stroke:var(--card);stroke-width:7' });
  const wash = svg.add('path', { class: 'f', style: 'stroke-width:7;stroke-opacity:.4' });
  const pins = Array.from({ length: 5 }, () => svg.add('circle', { r: 4.5, class: 'dot' }));
  const arrow = svg.arrow('a heavy'), says = svg.add('text', { x: 12, y: 24, class: 'strong' }), kn = svg.add('text', { class: 'a strong middle' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const notes = [0, 1].map(() => svg.add('text', { class: 'middle' }));

  /** A brace from p to q that is [full] units long: straight when stretched, hanging when it has become too long. */
  function tie(e, p, q, full, kind) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), slack = kind !== BAR && l < full - 0.5;
    // A rope that is too long hangs down in a curve, but not into the ground.
    const low = Math.max(p[1], q[1]), deep = (s) => { let y = 0; for (let t = 0; t <= 1; t += 0.05) y = Math.max(y, (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * ((p[1] + q[1]) / 2 + s) + t * t * q[1]); return y; };
    let sag = slack ? Math.sqrt(3 / 8 * l * (full - l)) * 2 : 0;
    while (sag > 0 && deep(sag) > low + 5) sag -= 2;
    const loose = slack || !force();
    svg.set(e, {
      d: `M${p.join(' ')}Q${(p[0] + q[0]) / 2} ${(p[1] + q[1]) / 2 + sag} ${q.join(' ')}`,
      class: loose ? 'f' : kind === BAR && pull < 0 ? 'b' : 'c', style: `stroke-width:${kind === BAR ? 10 : loose ? 2.5 : 4}`,
    });
  }
  function draw() {
    const now = corners(), was = corners(0), full = Math.hypot(WIDE, TALL), { A, B, C, D, top } = now;
    svg.set(ghost, { d: `${d(was.A, was.B, was.C, was.D)}${d(was.B, was.top, was.C)}` });
    svg.show(ghost, Math.abs(lean()) > 4 * DEG);
    const frame = `${d(A, B, C, D)}${d(B, top, C)}`;
    for (const e of [wood, grain, wash]) svg.set(e, { d: frame });
    [A, B, C, D, top].forEach((p, i) => svg.set(pins[i], { cx: p[0], cy: p[1] }));
    svg.show(ties[0], brace !== NONE);
    svg.show(ties[1], brace === ROPES);
    tie(ties[0], A, C, full, brace);
    tie(ties[1], D, B, full, brace);
    if (brace === ROPES && force()) { svg.set(ties[pull > 0 ? 1 : 0], { class: 'f', style: 'stroke-width:2.5' }); }
    // Without a brace: how long the two slanted ways across are now.
    svg.show(notes[0], brace === NONE);
    svg.show(notes[1], brace === NONE);
    if (brace === NONE) {
      for (const [e, p, q] of [[ties[0], A, C], [ties[1], D, B]]) { svg.show(e, true); svg.set(e, { d: d(p, q), class: 'e dashed', style: null }); }
      const t = 0.25;
      svg.set(notes[0], { x: A[0] + (C[0] - A[0]) * t + 2, y: A[1] + (C[1] - A[1]) * t - 12, class: 'e middle' }, `${say(far(A, C), 1)} m`);
      svg.set(notes[1], { x: D[0] + (B[0] - D[0]) * t - 2, y: D[1] + (B[1] - D[1]) * t - 12, class: 'e middle' }, `${say(far(D, B), 1)} m`);
    }
    const g = [(LEFT + RIGHT) / 2 + pull, top[1]];
    arrow.to(...top, g[0] - Math.sign(pull) * 10, g[1], 13);
    arrow.show(force() > 1);
    svg.show(kn, force() > 1);
    svg.set(kn, { x: limit((top[0] + g[0]) / 2 + Math.sign(pull) * 8, 40, 320), y: top[1] - 18 }, `${say(force(), 0)} kN`);
    for (const e of [halo, grip]) svg.set(e, { cx: holds() ? g[0] : top[0], cy: g[1] });
    svg.set(says, {}, !pull ? 'stands' : holds() ? 'holds' : Math.abs(lean()) > 12 * DEG ? 'folds up' : 'leans');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const { A, B, C, D } = corners();
    if (brace === NONE) return `[e:Slanted ways] ${say(far(A, C), 1)} m and ${say(far(D, B), 1)} m | Posts and beam stay as long as they are`;
    if (!force()) return !holds(pull) && pull ? 'The rope hangs loose: it holds nothing' : 'Nobody pulls';
    return `Pull [a:${say(force(), 0)} kN] | ${brace === BAR && pull < 0 ? `[b:bar pressed] with ${say(along(), 0)} kN` : `[c:${brace === BAR ? 'bar' : 'rope'} stretched] with ${say(along(), 0)} kN`}`;
  });
  const set = (v) => {
    pull = limit(snap(v, 7.5), -FULL, FULL);
    // The frame and the finger are at one place while it gives way.
    if (brace === ROPES) { right ||= pull >= 60; left ||= pull <= -60; }
  };
  stage.handle({
    at: () => [(LEFT + RIGHT) / 2 + pull, corners().top[1]], way: 'sideways', to: (x) => set(x - (LEFT + RIGHT) / 2),
    axes: [{ label: 'Pull at the ridge', min: -FULL, max: FULL, step: 7.5, get: () => pull, set, say: (v) => (v ? `${say(Math.abs(v) / 7.5, 0)} to the ${v > 0 ? 'right' : 'left'}` : 'none') }],
  });
  stage.choice({ label: 'What is put in', options: ['None', 'Bar', 'Rope', '2 ropes'], get: () => brace, set: (v) => { if (v !== brace) { brace = v; pull = 0; right = left = false; } } });
  const put = (b, ...pulls) => () => { brace = b; pull = 0; right = left = false; pulls.forEach(set); stage.update(); };
  return {
    checks: {
      fold: () => brace === NONE && Math.abs(lean()) >= 25 * DEG,
      bar: () => brace === BAR && force() >= 8,
      loose: () => brace === ROPE && pull <= -50,
      both: () => brace === ROPES && right && left,
    },
    solve: { fold: put(NONE, 75), bar: put(BAR, 75), loose: put(ROPE, -75), both: put(ROPES, 75, -75) },
    film: { both: async (f) => { await f.set(1, ROPES); await f.set(0, 75); await f.set(0, -75); } },
  };
});
