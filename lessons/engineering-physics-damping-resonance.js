// A hand moves the top of a spring up and down, and a weight hangs from it. The finger drives through the frequencies, and the resonance curve is drawn where it has been.
visual('engineering-physics-damping-resonance', (stage) => {
  // Without damping the weight would swing once a second. The hand moves by 1 cm to each side.
  const F0 = 1, LOW = 0.5, HIGH = 1.5, IN = [['In air', 10], ['In water', 4], ['In oil', 2]];
  let kind = 0, f = 0.6, turn = 0;
  const seen = IN.map(() => null);
  seen[0] = [LOW, f];
  /** How far the weight swings, in cm, and how much it lags behind the hand, as an angle, when it has settled. */
  const wide = (x, q = IN[kind][1]) => F0 ** 2 / Math.hypot(F0 ** 2 - x ** 2, F0 * x / q);
  const lag = (x, q = IN[kind][1]) => Math.atan2(F0 * x / q, F0 ** 2 - x ** 2);

  const W = 360, H = 306, CM = 5, X = 58, TOP = 34, REST = 180, svg = stage.svg(W, H, 'A weight on a spring whose top is moved up and down, and beside it a curve: how far it swings at each frequency');
  const bath = svg.add('rect', { x: 14, y: 112, width: 88, height: 146, rx: 6, class: 'plain' });
  svg.add('path', { d: 'M14 104V252Q14 258 20 258H96Q102 258 102 252V104', class: 'f bold' });
  const spring = svg.add('path', { class: 'f bold' }), hand = svg.add('rect', { x: X - 26, width: 52, height: 10, rx: 5, class: 'b solid plain' });
  svg.add('text', { x: X + 32, y: TOP + 2, class: 'b' }, 'hand');
  const weight = svg.add('rect', { x: X - 17, width: 34, height: 30, rx: 5, class: 'a dot' });
  const ends = svg.add('path', { class: 'a dashed' });
  const plot = stage.plot({ svg, x: [LOW, HIGH], y: [0, 11], box: [148, 16, 350, 270], xStep: 0.25, yStep: 2, xSay: (v) => (v === 1.5 ? '1.5 Hz' : v === 0.5 || v === 1 ? say(v) : ''), yName: 'cm' });
  const curves = IN.map((_, i) => plot.curve(() => 0, i ? 'e' : 'e'));
  const down = plot.inside.add('line', { class: 'e dashed' });
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];

  /** Only what moves. */
  function move() {
    // Where nothing moves the weight is shown at its lowest.
    const phase = stage.calm ? lag(f) : turn, top = TOP + CM * Math.cos(phase), y = REST + CM * wide(f) * Math.cos(phase - lag(f));
    svg.set(hand, { y: top - 10 });
    svg.set(weight, { y: y - 15 });
    let d = `M${X} ${round(top, 1)}v6`;
    const from = top + 6, step = (y - 21 - from) / 9;
    for (let i = 0; i < 9; i++) d += `L${X + (i % 2 ? -11 : 11)} ${round(from + step * (i + 0.5), 1)}`;
    svg.set(spring, { d: `${d}L${X} ${round(y - 21, 1)}V${round(y - 15, 1)}` });
  }
  function draw() {
    const a = wide(f);
    svg.set(bath, { style: kind ? `fill:var(--${kind > 1 ? 'warn' : 'info'});fill-opacity:${kind > 1 ? 0.35 : 0.18}` : 'fill:none' });
    svg.set(ends, { d: `M30 ${REST - CM * a}H86M30 ${REST + CM * a}H86` });
    curves.forEach((c, i) => {
      svg.show(c.e, seen[i]);
      if (seen[i]) c.redo((x) => wide(x, IN[i][1]), ...seen[i]);
      svg.set(c.e, { class: i === kind ? 'e bold' : 'f' });
    });
    svg.set(down, { x1: plot.X(f), x2: plot.X(f), y1: plot.Y(0), y2: plot.Y(a) });
    for (const e of grip) svg.set(e, { cx: plot.X(f), cy: plot.Y(a) });
    move();
  }
  stage.drawn(draw);
  stage.motion((s) => { turn = (turn + s * f * TAU) % TAU; move(); }, { held: false });
  stage.numbers(() => `[b:Hand] 1 cm, ${say(f)} Hz | [a:Weight] ≈ ${say(wide(f), 1)} cm, ${Math.round(lag(f) * 180 / Math.PI)}° behind`);
  const see = () => { const s = seen[kind]; seen[kind] = s ? [Math.min(s[0], f), Math.max(s[1], f)] : [f, f]; };
  const drive = (x) => { f = snap(limit(x, LOW, HIGH), 0.01); see(); };
  stage.handle({
    at: () => [plot.X(f), plot.Y(wide(f))], way: 'sideways', to: (x) => drive(plot.xAt(x)),
    axes: [{ label: 'How often the hand moves, in hertz', min: LOW, max: HIGH, step: 0.01, get: () => f, set: drive, say: (n) => `${say(n)} Hz` }],
  });
  stage.choice({ label: 'Where the weight hangs', options: IN.map(([n]) => n), get: () => kind, set: (i) => { kind = i; see(); } });
  const solve = (k, x) => () => { kind = k; see(); drive(x); stage.update(); };
  return {
    checks: {
      peak: () => kind === 0 && Math.abs(f - 1) < 0.006,
      half: () => kind === 0 && f > 1 && Math.abs(wide(f) - 10 / Math.SQRT2) < 0.45,
      against: () => kind === 0 && f >= 1.299,
      oil: () => kind === 2 && f > 0.895 && f < 0.965,
    },
    solve: { peak: solve(0, 1), half: solve(0, 1.05), against: solve(0, 1.35), oil: solve(2, 0.94) },
  };
});
