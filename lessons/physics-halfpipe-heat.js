// Where the energy goes: a skater is lifted in a half-pipe and let go. Below, the energy is drawn over time in three layers.
visual('physics-halfpipe-heat', (stage) => {
  const G = 10, MASS = 50, R = 6, LAST = 20, DRAG = [0, 0.25, 0.9]; // the drag slows by this part of the speed in each second
  let kind = 1, start = 4, angle = 0, turn = 0, t = 0, trail = [], over = false, own = false, lifted = false, pace = 1.5; // pace: seconds of the swing in each second
  const lean = (h) => Math.acos(1 - h / R), all = () => MASS * G * start;
  const high = () => MASS * G * R * (1 - Math.cos(angle)), fast = () => MASS * (R * turn) ** 2 / 2;
  const heat = () => Math.max(0, all() - high() - fast());
  /** One small step of the swing. True when it has ended. */
  function step(s) {
    const before = turn;
    turn += (-G / R * Math.sin(angle) - DRAG[kind] * turn) * s;
    angle += turn * s;
    t += s;
    // Without drag the picture ends at a turn, or it would go on for ever.
    if (!DRAG[kind]) { if (t > 17.5 && before * turn <= 0) { [angle, turn] = [Math.sign(angle) * lean(start), 0]; return true; } return false; }
    if (high() + fast() < 0.015 * all()) { [angle, turn] = [0, 0]; return true; }
    return t >= LAST;
  }
  const note = () => trail.push([t, heat(), fast(), high()]);
  function begin(h) { [start, angle, turn, t, trail, over] = [h, -lean(h), 0, 0, [], false]; note(); }
  function finish() { for (let i = 0; !over; i++) { over = step(0.004); if (over || i % 10 === 0) note(); } }

  const W = 360, H = 310, CX = 180, CY = 20, M = 21, INSIDE = 13;
  const svg = stage.svg(W, H, 'A skater in a half-pipe, and below it the energy over time in three layers');
  const at = (a, r = R * M) => [CX + Math.sin(a) * r, CY + Math.cos(a) * r], [ex, ey] = at(lean(5));
  const pipe = svg.add('path', { d: `M${CX - (ex - CX)} ${ey}A${R * M} ${R * M} 0 0 0 ${ex} ${ey}` });
  for (let h = 1; h <= 5; h++) { const y = CY + (R - h) * M; svg.add('line', { x1: 26, x2: 40, y1: y, y2: y, class: 'axis' }); svg.add('text', { x: 22, y: y + 4, class: 'end' }, h === 5 ? '5 m' : h); }
  const mark = svg.add('line', { x1: 44, x2: W - 8, class: 'b dashed' });
  const skater = svg.group();
  skater.add('path', { d: 'M-12 9H12M0 6V-8', class: 'e heavy' });
  skater.add('circle', { cy: -14, r: 6, class: 'e solid plain' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, LAST], y: [0, 2500], box: [44, 180, 350, 288], xStep: 5, yStep: 500, xSay: (v) => (v ? `${v} s` : 0), ySay: (v) => (v % 1000 ? '' : `${v} J`) });
  const layers = ['c', 'a', 'b'].map((c) => plot.inside.add('path', { class: `${c} area plain`, style: 'fill-opacity:.6' })), total = plot.inside.add('line', { class: 'e bold dashed' });

  function draw() {
    if (lifted && !stage.held) { lifted = false; own = true; if (stage.calm) finish(); else roll.go(); }
    svg.set(pipe, { class: `f ${['bold', 'heavy', 'heavy dashed'][kind]}` });
    const [x, y] = at(angle, R * M - INSIDE);
    svg.set(skater.root, { transform: `translate(${round(x)} ${round(y)}) rotate(${round(-angle / TAU * 360)})` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(mark, { y1: CY + (R - start) * M, y2: CY + (R - start) * M });
    svg.set(total, { x1: plot.X(0), x2: plot.X(LAST), y1: plot.Y(all()), y2: plot.Y(all()) });
    // Each layer lies on the ones before it: heat, then motion, then height.
    const list = over && DRAG[kind] && t < LAST ? [...trail, [LAST, heat(), fast(), high()]] : trail;
    layers.forEach((e, i) => {
      const edge = (n) => list.map((p) => `${plot.X(p[0]).toFixed(1)} ${plot.Y(p.slice(1, 1 + n).reduce((a, b) => a + b, 0)).toFixed(1)}`);
      svg.set(e, { d: list.length > 1 ? `M${edge(i + 1).join('L')}L${edge(i).reverse().join('L')}Z` : '' });
    });
  }
  const roll = stage.motion((s) => {
    const parts = Math.ceil(pace * 8);
    for (let k = 0; k < parts && !over; k++) over = step(s * pace / parts);
    note();
    if (over) roll.rest();
    stage.update();
  }, { go: false });
  begin(start);
  finish();
  stage.drawn(draw);
  // Rounded to 10 J, and so that the three still add up.
  stage.numbers(() => { const a = Math.round(high() / 10) * 10, b = Math.min(Math.round(fast() / 10) * 10, all() - a); return `[b:Height] ${a} J | [a:Motion] ${b} J | [c:Heat] ${all() - a - b} J`; });
  const lift = (h) => { roll.rest(); begin(limit(snap(h, 0.5), 0.5, 5)); lifted = true; };
  const take = (x, y) => { const a = Math.min(Math.abs(Math.atan2(x - CX, Math.max(y - CY, 1))), lean(5)); lift(R * (1 - Math.cos(a))); if (x > CX) angle = -angle; };
  stage.handle({
    at: () => at(angle, R * M - INSIDE),
    to: take,
    axes: [{ label: 'Height of the start', min: 0.5, max: 5, step: 0.5, get: () => start, set: lift, say: (h) => `${say(h)} m` }],
  });
  stage.choice({ label: 'Ground', options: ['No friction', 'Little', 'Much'], get: () => kind, set: (i) => { kind = i; lift(start); } });
  const put = (i, h) => () => { roll.rest(); kind = i; begin(h); finish(); own = true; stage.update(); };
  return {
    checks: {
      half: () => own && start >= 4 && DRAG[kind] > 0 && t > 0 && heat() >= all() / 2,
      same: () => own && over && !DRAG[kind],
      exact: () => own && over && DRAG[kind] > 0 && all() === 1500,
    },
    solve: { half: put(1, 4), same: put(0, 4), exact: put(2, 3) },
    film: {
      half: async (film) => {
        const hold = (x, y) => { stage.held = true; take(x, y); };
        await film.move(at(angle, R * M - INSIDE), at(-lean(4), R * M - INSIDE), 1.4, hold);
        stage.held = false;
        stage.update();
        await film.wait(3);
      },
      // To the end of the picture in less time.
      same: async (film) => { pace = 6; await film.set(1, 0); await film.wait(4); pace = 1.5; },
    },
  };
});
