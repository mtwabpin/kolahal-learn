// Induction: a finger pushes a magnet through a coil. The needle shows the voltage, which follows how fast the field in the
// coil changes. Below, the last seconds as two curves: where the magnet was, and the voltage.
visual('physics-magnet-coil', (stage) => {
  const COIL = 184, AXIS = 78, RADIUS = 44, FIRST = 44, LAST = 316, FULL = 100, SHOWN = 4;
  let x = 60, turns = 200, seen = x, speed = 0, still = 0, time = 0, peak = 0, side = -1, crossed = false, trail = [[0, x, 0]];

  /** The field of the magnet through one turn, as a part of the most there can be, with the magnet d from the middle. */
  const through = (d) => (1 + (d / RADIUS) ** 2) ** -1.5;
  const slope = (d) => -3 * d / RADIUS ** 2 * (1 + (d / RADIUS) ** 2) ** -2.5;
  /** Millivolts, for a magnet with 50 microwebers: turns · 0.05 mWb · the change in a second. */
  const voltage = () => turns * 0.05 * slope(x - COIL) * speed;

  const svg = stage.svg(360, 300, 'A bar magnet in front of a coil, a meter with a needle, and two curves of the last seconds');
  const RINGS = [-16, -8, 0, 8, 16];
  const half = (sweep) => RINGS.map((r) => `M${COIL + r} ${AXIS - RADIUS}A11 ${RADIUS} 0 0 ${sweep} ${COIL + r} ${AXIS + RADIUS}`).join('');
  svg.add('path', { d: `M${COIL - 16} ${AXIS + RADIUS}V150H46V236M${COIL + 16} ${AXIS + RADIUS}V162H114V236`, class: 'f bold' });
  const clip = svg.add('clipPath', { id: 'magnet-coil' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: 360, height: 146 }));
  svg.add('path', { d: half(0), class: 'b', style: 'stroke-opacity:.6' });
  const magnet = svg.group({ 'clip-path': 'url(#magnet-coil)' }), body = magnet.group();
  // The lines of the field, from the north end around to the south end. The clip stays where it is while the magnet moves.
  for (const s of [-1, 1]) for (const [out, up] of [[14, 24], [34, 50], [64, 88]]) {
    body.add('path', { d: `M34 ${s * 5}C${34 + out} ${s * 8} ${34 + out} ${s * up} 0 ${s * up}S${-34 - out} ${s * 8} -34 ${s * 5}`, class: 'd', style: 'stroke-opacity:.75' });
    body.add('path', { d: `M4 ${s * up - 4}L-5 ${s * up}L4 ${s * up + 4}`, class: 'd', style: 'stroke-opacity:.75' });
  }
  body.add('rect', { x: -36, y: -13, width: 72, height: 26, rx: 4, style: 'fill:var(--card);stroke:none' });
  body.add('path', { d: 'M0 -13H-32a4 4 0 0 0 -4 4V9a4 4 0 0 0 4 4H0Z', class: 'f area bold' });
  body.add('path', { d: 'M0 -13H32a4 4 0 0 1 4 4V9a4 4 0 0 1 -4 4H0Z', class: 'c solid' });
  body.add('text', { x: -20, y: 5, class: 'strong middle', style: 'stroke:none' }, 'S');
  body.add('text', { x: 20, y: 5, class: 'on middle', style: 'font-size:15px' }, 'N');
  svg.add('path', { d: half(1), class: 'b', style: 'stroke-width:3' });

  // The meter: 100 mV to each side.
  const MX = 80, MY = 264, LONG = 60, tip = (mv, r) => { const a = limit(mv / FULL, -1.08, 1.08) * 0.95; return [MX + r * Math.sin(a), MY - r * Math.cos(a)]; };
  svg.add('rect', { x: 8, y: 184, width: 144, height: 98, rx: 12, style: 'fill:var(--card)', class: 'f bold' });
  svg.add('path', { d: `M${tip(-FULL, LONG).join(' ')}A${LONG} ${LONG} 0 0 1 ${tip(FULL, LONG).join(' ')}`, class: 'f' });
  for (const mv of [-100, -80, -40, 0, 40, 80, 100]) svg.add('path', { d: `M${tip(mv, LONG - 5).join(' ')}L${tip(mv, LONG + (Math.abs(mv) === 80 ? 5 : 0)).join(' ')}`, class: Math.abs(mv) === 80 ? 'e bold' : 'f' });
  svg.add('text', { x: 20, y: 248 }, '−');
  svg.add('text', { x: 140, y: 248, class: 'end' }, '+');
  const needle = svg.add('path', { class: 'a heavy' });
  svg.add('circle', { cx: MX, cy: MY, r: 5, class: 'a dot' });

  const L = 176, R = 350, PLACE = 204, VOLTS = 254;
  svg.add('text', { x: L, y: 182, class: 'c' }, 'where the magnet is');
  svg.add('text', { x: L, y: 298, class: 'a' }, 'voltage');
  svg.add('text', { x: R, y: 298, class: 'end' }, 'time →');
  svg.add('line', { x1: L, x2: R, y1: PLACE, y2: PLACE, class: 'grid dashed' });
  svg.add('line', { x1: L, x2: R, y1: VOLTS, y2: VOLTS, class: 'axis' });
  const place = svg.add('path', { class: 'c bold' }), wave = svg.add('path', { class: 'a bold' });

  function draw() {
    svg.set(body.root, { transform: `translate(${x} ${AXIS})` });
    svg.set(needle, { d: `M${MX} ${MY}L${tip(voltage(), LONG - 10).join(' ')}` });
    const X = (t) => R - (time - t) / SHOWN * (R - L), line = (f) => `M${trail.map((p) => `${X(p[0]).toFixed(1)} ${f(p).toFixed(1)}`).join('L')}`;
    svg.set(place, { d: line((p) => PLACE - (p[1] - COIL) / (LAST - COIL) * 16) });
    svg.set(wave, { d: line((p) => VOLTS - limit(p[2] / FULL, -1.1, 1.1) * 27) });
  }
  function step(s) {
    // The speed of the finger, smoothed over a moment: a finger's places come in jumps.
    speed += ((x - seen) / s - speed) * Math.min(s / 0.05, 1);
    seen = x;
    time += s;
    if (Math.abs(speed) < 2) { speed = 0; still += s; } else still = 0;
    const mv = voltage();
    peak = Math.max(peak, Math.abs(mv));
    if (Math.abs(x - COIL) > 85 && Math.sign(x - COIL) !== side) { side = -side; crossed = true; }
    trail.push([time, x, mv]);
    while (trail.length > 2 && trail[1][0] < time - SHOWN) trail.shift();
  }
  const motion = stage.motion((s) => {
    step(s);
    if (still > 0.7) motion.rest();
    stage.update();
  }, { go: false, held: false });
  function push(to) {
    to = limit(to, FIRST, LAST);
    if (to === x) return;
    if (!motion.on) { [peak, still, crossed] = [0, 0, false]; motion.go(); }
    x = to;
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Voltage] ${say(voltage(), 0)} mV | [a:Largest in this push] ${say(peak, 0)} mV`);
  stage.handle({
    at: () => [x, AXIS], way: 'sideways', to: push,
    axes: [{ label: 'The magnet', min: FIRST, max: LAST, step: 8, get: () => x, set: push, say: () => (Math.abs(x - COIL) < 12 ? 'in the middle of the coil' : `${say(Math.abs(x - COIL), 0)} ${x < COIL ? 'left' : 'right'} of the middle`) }],
  });
  stage.stepper({ label: 'Turns of the coil', color: 'b', min: 100, max: 400, step: 100, get: () => turns, set: (n) => { turns = n; } });
  /** A push from where it is, in a time, and then rest: the same steps as with a finger. */
  const pushed = (to, seconds) => () => {
    motion.rest();
    [peak, still, crossed] = [0, 0, false];
    const from = x, count = Math.round(seconds * 60);
    for (let i = 0; i < 40; i++) step(1 / 60);
    for (let i = 1; i <= count; i++) { x = from + (to - from) * (1 - Math.cos(i / count * Math.PI)) / 2; step(1 / 60); }
    for (let i = 0; i < 50; i++) step(1 / 60);
    stage.update();
  };
  return {
    checks: { pass: () => crossed, rest: () => Math.abs(x - COIL) < 14 && speed === 0 && still > 0.6, strong: () => peak >= 80 },
    solve: { pass: pushed(300, 1.6), rest: pushed(COIL, 1.2), strong: pushed(FIRST, 0.2) },
    film: {
      // A quick push through the coil.
      strong: async (film) => {
        await film.move([x, AXIS], [x > COIL - 20 ? FIRST : LAST, AXIS], 0.3);
        await film.wait(1.6);
      },
    },
  };
});
