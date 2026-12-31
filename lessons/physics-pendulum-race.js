// Two pendulums start together. A stays as it is. B is pulled by its ball: that sets its length and how far it is pulled out. The two rows
// of dots below show when each is back at its start, so what counts for the time is seen, and what doesn't.
visual('physics-pendulum-race', (stage) => {
  const W = 360, H = 322, TOP = 16, M = 210, END = 4, WIDEST = 25, NARROWEST = 5; // M units are a meter
  const A = { x: 92, long: 25, wide: 10, mass: 1, color: 'a', row: 270 }, B = { x: 246, long: 45, wide: 15, mass: 1, color: 'b', row: 292 };
  let time = END, pulled = false;
  /** Seconds for one swing, there and back, for swings that aren't wide. The length is in centimeters. */
  const swing = (p) => TAU * Math.sqrt(p.long / 100 / 9.81);
  const angle = (p, t) => p.wide * Math.PI / 180 * Math.cos(TAU * t / swing(p));
  const size = (p) => 9 + p.mass * 2;
  const place = (p, a) => [p.x + p.long / 100 * M * Math.sin(a), TOP + p.long / 100 * M * Math.cos(a)];

  const svg = stage.svg(W, H, 'Two pendulums, and two rows of dots that show when each has done a swing');
  svg.add('path', { d: `M40 ${TOP}H${W - 40}`, class: 'f heavy' });
  const T = (t) => 44 + t * 74;
  for (let t = 0; t <= END; t++) {
    svg.add('line', { x1: T(t), x2: T(t), y1: 258, y2: 302, class: 'grid' });
    svg.add('text', { x: T(t), y: 318, class: 'middle' }, t ? `${t} s` : '0');
  }
  const parts = [A, B].map((p) => {
    const arc = svg.add('path', { class: `${p.color} dashed` }), string = svg.add('path', { class: `${p.color} bold` }), ball = svg.add('circle', { class: `${p.color} dot` });
    const name = svg.add('text', { class: 'on middle', style: 'font-size:15px' }, p === A ? 'A' : 'B');
    svg.add('text', { x: 24, y: p.row + 5, class: `${p.color} strong middle` }, p === A ? 'A' : 'B');
    svg.add('line', { x1: T(0), x2: T(END), y1: p.row, y2: p.row, class: 'grid' });
    return { p, arc, string, ball, name, run: svg.add('line', { x1: T(0), y1: p.row, y2: p.row, class: `${p.color} bold` }), dots: svg.group() };
  });
  const halo = svg.add('circle', { class: 'b halo' }), long = [svg.add('text', { class: 'a strong end' }), svg.add('text', { class: 'b strong end' })];

  function draw() {
    if (pulled && !stage.held) { pulled = false; again(); }
    // Between two runs, and where nothing moves, both are held at their start and all dots are there.
    const over = time >= END;
    parts.forEach(({ p, arc, string, ball, name, run, dots }, i) => {
      const [x, y] = place(p, angle(p, over ? 0 : time)), most = Math.abs(p.wide) * Math.PI / 180, r = p.long / 100 * M;
      const [x1, y1] = place(p, -most), [x2, y2] = place(p, most);
      svg.set(arc, { d: `M${x1} ${y1}A${r} ${r} 0 0 0 ${x2} ${y2}` });
      svg.set(string, { d: `M${p.x} ${TOP}L${x} ${y}` });
      svg.set(ball, { cx: x, cy: y, r: size(p) });
      svg.set(name, { x, y: y + 5 });
      if (p === B) svg.set(halo, { cx: x, cy: y, r: size(p) + 6 });
      svg.set(long[i], { x: p.x - r * 0.62 * Math.sin(most) - 12, y: Math.max(TOP + 24, TOP + r * 0.6) }, `${p.long} cm`);
      svg.set(run, { x2: T(over ? END : time) });
      dots.clear();
      for (let k = 1; k * swing(p) < END + 0.05; k++) if (over || k * swing(p) <= time) dots.add('circle', { cx: T(k * swing(p)), cy: p.row, r: 6, class: `${p.color} dot` });
    });
  }
  const run = stage.motion((s) => {
    time = Math.min(time + s, END);
    if (time >= END) run.rest();
    stage.update();
  }, { go: false });
  function again() { if (!stage.calm) { time = 0; run.go(); } }
  function pull(long_, wide) {
    B.long = limit(snap(long_, 5), 10, 100);
    const w = limit(Math.round(wide), -WIDEST, WIDEST);
    B.wide = Math.abs(w) < NARROWEST ? (B.wide < 0 ? -NARROWEST : NARROWEST) : w; // hanging straight down it wouldn't swing
    [time, pulled] = [END, true];
  }
  stage.drawn(draw);
  again();
  stage.numbers(() => `One swing: [a:A] ≈ ${swing(A).toFixed(1)} s | [b:B] ≈ ${swing(B).toFixed(1)} s | [b:B] pulled out ${Math.abs(B.wide)}°`);
  stage.handle({
    at: () => place(B, angle(B, time >= END ? 0 : time)), to: (x, y) => pull(Math.hypot(x - B.x, y - TOP) / M * 100, Math.atan2(x - B.x, Math.max(y - TOP, 1)) * 180 / Math.PI),
    axes: [
      { label: 'Length of pendulum B', min: 10, max: 100, step: 5, get: () => B.long, set: (v) => pull(v, B.wide), say: (v) => `${v} cm` },
      { label: 'How far B is pulled out', min: -WIDEST, max: WIDEST, step: 1, get: () => B.wide, set: (v) => pull(B.long, v), say: (v) => `${v}°` },
    ],
  });
  stage.stepper({ label: 'Mass of B', color: 'b', min: 1, max: 4, get: () => B.mass, set: (n) => { B.mass = n; again(); }, say: (n) => `${n} kg` });
  stage.buttons([['Let both go again', again]]);
  const set = (long_, wide, mass) => () => { Object.assign(B, { long: long_, wide, mass }); [time, pulled] = [END, false]; again(); stage.update(); };
  return {
    checks: {
      step: () => !stage.held && B.long === 25,
      other: () => !stage.held && B.long === 25 && B.mass === 4 && Math.abs(B.wide) >= 20,
      twice: () => !stage.held && B.long === 100,
    },
    solve: { step: set(25, 15, 1), other: set(25, 24, 4), twice: set(100, 20, 4) },
  };
});
