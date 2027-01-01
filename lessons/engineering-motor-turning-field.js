// Three coils that stand still, with three currents one after another, make a field that turns. A cage of copper bars runs after it and never quite gets there.
visual('engineering-motor-turning-field', (stage) => {
  // Torque against slip by Kloss: at most 29 N·m, at a slip of 25%. One pair of poles at 50 Hz, so the field makes 3000 turns a minute.
  const MOST = 29, TIP = 0.25, SYNC = 3000, THIRD = TAU / 3;
  let running = 0, swapped = 0, time = 0, load = 5, speed = 0, rotor = 0; // time in periods; speed of the rotor, 1 is the field's
  const way = () => (swapped ? -1 : 1), slip = () => 1 - speed * way();
  const pull = (s) => (Math.abs(s) < 1e-6 ? 0 : 2 * MOST / (s / TIP + TIP / s));
  /** The slip at which the motor pulls as much as the load, or 1 if it can't. */
  const settled = () => { if (!load) return 0; const q = MOST / load; return q < 1 ? 1 : TIP * (q - Math.sqrt(q * q - 1)); };
  const line = (k, t = time) => Math.cos(TAU * t - k * THIRD), at = (coil) => (swapped && coil ? 3 - coil : coil);
  /** The sum of the three fields, each along the axis of its coil: clockwise from the top. */
  const sum = () => [0, 1, 2].reduce(([x, y], c) => [x + line(at(c)) * Math.sin(c * THIRD), y - line(at(c)) * Math.cos(c * THIRD)], [0, 0]);

  const W = 360, H = 316, CX = 112, CY = 110, svg = stage.svg(W, H, 'A motor cut across: three pairs of coils around a cage of bars. Below, three currents over time');
  const COLORS = ['a', 'b', 'c'];
  svg.add('circle', { cx: CX, cy: CY, r: 92, style: 'stroke:var(--line);stroke-width:22' });
  const poles = [0, 1, 2].map((c) => [0, 1].map((half) => svg.add('path', { transform: `rotate(${c * 120 + half * 180} ${CX} ${CY})`, d: `M${CX - 15} ${CY - 92}V${CY - 66}Q${CX} ${CY - 70} ${CX + 15} ${CY - 66}V${CY - 92}Z` })));
  const names = ['U', 'V', 'W'].map((n, c) => svg.add('text', { x: CX + 92 * Math.sin(c * THIRD), y: CY - 92 * Math.cos(c * THIRD) + 5, class: 'middle strong' }, n));
  const turning = svg.group();
  turning.add('circle', { cx: CX, cy: CY, r: 58, class: 'f', style: 'fill:var(--card)' });
  const bars = Array.from({ length: 12 }, (_, i) => turning.add('circle', { cx: CX + 49 * Math.sin(i * TAU / 12), cy: CY - 49 * Math.cos(i * TAU / 12), r: 6.5, class: 'e' }));
  turning.add('path', { d: `M${CX} ${CY - 40}L${CX - 6} ${CY - 29}H${CX + 6}Z`, class: 'e solid' });
  const parts = COLORS.map((c) => svg.arrow(c)), arrow = svg.arrow('d heavy');
  const note = svg.add('text', { x: 232, y: 196, class: 'd strong' }, 'field');
  svg.add('path', { d: 'M212 191H226', class: 'd heavy' });
  // The three wires from the mains, two of which can be swapped.
  const wires = COLORS.map((c) => svg.add('path', { class: `${c} bold` })), Y = (i) => 56 + i * 32;
  COLORS.forEach((c, i) => { svg.add('text', { x: 356, y: Y(i) + 5, class: `${c} strong end` }, `L${i + 1}`); svg.add('text', { x: 226, y: Y(i) + 5, class: 'strong end' }, 'UVW'[i]); });
  const plot = stage.plot({ svg, x: [0, 1.5], y: [-1.1, 1.1], box: [10, 222, 350, 292], xStep: 0.5, yStep: 2, numbers: false });
  const curves = COLORS.map((c, i) => plot.curve((t) => line(i, t), `${c} bold`));
  svg.add('text', { x: plot.X(1), y: 309, class: 'middle' }, '1 period, 20 ms');
  const cursor = svg.add('line', { y1: 222, y2: 292, class: 'd bold' }), knob = [svg.add('circle', { cy: 257, r: 14, class: 'd halo' }), svg.add('circle', { cy: 257, r: 8, class: 'd grip' })];

  function draw() {
    [0, 1, 2].forEach((c) => {
      const k = at(c), i = line(k), angle = c * THIRD;
      for (const p of poles[c]) svg.set(p, { class: `${COLORS[k]} area`, style: `fill-opacity:${round(0.1 + 0.85 * Math.abs(i))}` });
      svg.set(names[c], { class: 'middle strong' });
      parts[c].to(CX, CY, CX + 29 * i * Math.sin(angle), CY - 29 * i * Math.cos(angle), 7);
      svg.set(wires[c], { d: `M328 ${Y(c)}H312L256 ${Y(swapped && c ? 3 - c : c)}H232` });
    });
    const [x, y] = sum();
    arrow.to(CX, CY, CX + x * 29, CY + y * 29);
    const to = Math.atan2(x, -y), now = running ? slip() : 0;
    bars.forEach((b, i) => svg.set(b, { class: 'e area', style: `fill-opacity:${round(limit(4 * Math.abs(now * Math.cos(i * TAU / 12 + rotor - to)), 0, 1))}` }));
    turning.root.setAttribute('transform', `rotate(${round(rotor * 360 / TAU, 1)} ${CX} ${CY})`);
    const px = plot.X(running ? time % 1 : time);
    svg.set(cursor, { x1: px, x2: px });
    for (const k of knob) { svg.set(k, { cx: px }); svg.show(k, !running); }
  }
  const motion = stage.motion((s) => {
    time = (time + s * 0.4) % 1;
    const m = pull(slip()) * way(), brake = Math.sign(speed) * load;
    const next = speed + (speed || Math.abs(m) > load ? m - (brake || Math.sign(m) * load) : 0) * s / 12;
    speed = speed && Math.sign(next) !== Math.sign(speed) ? 0 : next;
    rotor = (rotor + speed * s * 0.4 * TAU) % TAU;
    draw();
    for (const again of stage.again) again();
    stage.changed();
  }, { go: false });
  stage.drawn(draw);
  const turns = (v) => String(Math.round(Math.abs(v) * SYNC / 10) * 10);
  stage.numbers(() => (running ? `[d:Field] ${SYNC} | [e:rotor] ${turns(speed)} | slip ${say(slip() * 100, 0)}%` : `${say(time, 2)} periods | [d:field] turned by ${say(time * 360, 0)}°`));
  const hand = stage.handle({ at: () => [plot.X(running ? time % 1 : time), 257], to: (x) => { time = limit(snap(plot.xAt(x), 0.05), 0, 1.5); }, way: 'sideways', axes: [{ label: 'Time, in periods', min: 0, max: 1.5, step: 0.05, get: () => time, set: (v) => { time = snap(v, 0.05); } }] });
  stage.choice({ label: 'The time', options: ['By hand', 'Running'], get: () => running, set: (i) => { if (i !== running) start(i); } });
  stage.choice({ label: 'The wires', options: ['L1 L2 L3', 'L1 L3 L2'], get: () => swapped, set: (i) => { swapped = i; rest(); } });
  const weight = stage.slider({ label: 'Load on the shaft', min: 0, max: 32, step: 1, get: () => load, set: (v) => { load = v; rest(); }, say: (v) => `${v} N·m` });
  /** Without animations the motor is shown as it runs in the end. */
  function rest() { if (stage.calm && running) { speed = way() * (1 - settled()); rotor = -0.5; } }
  function start(i) {
    running = i;
    [time, speed, rotor, load] = [0, 0, 0, 5];
    hand.show(!running);
    weight.show(running === 1);
    if (running && !stage.calm) motion.go(); else motion.rest();
    rest();
  }
  weight.show(false);
  const solve = (r, w, t, l) => () => { if (running !== r) start(r); swapped = w; if (!r) time = t; else load = l; rest(); stage.update(); };
  const near = (v) => Math.abs(time - v) < 0.01;
  return {
    checks: { down: () => !running && !swapped && near(0.5), other: () => !running && swapped === 1 && near(0.25), slip: () => running === 1 && Math.abs(slip() - 0.1) < 0.008 && Math.abs(settled() - 0.1) < 0.008 },
    solve: { down: solve(0, 0, 0.5), other: solve(0, 1, 0.25), slip: solve(1, 0, 0, 20) },
    film: { slip: async (film) => { await film.set(2, 0); await film.set(1, 1); await film.wait(0.5); await film.set(3, 20); await film.wait(1.2); } },
  };
});
