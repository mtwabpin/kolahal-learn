// The energy of a swinging block as areas under the line of the spring's force. The triangle up to the block is in the spring, the strip
// from there to where the block turns is motion, and what friction has taken is the rest, up to where it was let go. One square is 1 J.
visual('physics-spring-store', (stage) => {
  const W = 360, H = 270, CX = 200, CM = 5.7, NEWTON = 1.5, BASE = 172, STIFF = 4, FLOOR = 254, MOST = 24, LAST = 12; // STIFF in N/cm
  const LOSS = [0, 0.2, 0.5], SWING = 2.4; // the part of the energy that friction takes in each swing; seconds on the screen
  let start = 10, phase = 0, kind = 0, runs = false, pulled = false; // phase counts swings since it was let go
  const store = (cm) => STIFF * cm * cm / 200; // joules
  const left = () => store(start) * (1 - LOSS[kind]) ** phase;
  const reach = () => Math.sqrt(left() * 200 / STIFF), at = () => (Math.sign(start) * reach() * Math.cos(TAU * phase));
  const over = () => LOSS[kind] ? left() < 0.02 * store(start) : phase >= LAST;

  const svg = stage.svg(W, H, 'A block on a spring, and above it the energy as areas under the line of the force');
  const X = (cm) => CX + cm * CM, Y = (cm) => BASE - Math.abs(cm) * STIFF * NEWTON;
  for (let c = -25; c <= 25; c += 5) svg.add('line', { x1: X(c), x2: X(c), y1: BASE - 100 * NEWTON, y2: BASE, class: 'grid' });
  for (let n = 20; n <= 100; n += 20) svg.add('line', { x1: X(-25), x2: X(25), y1: BASE - n * NEWTON, y2: BASE - n * NEWTON, class: 'grid' });
  const heat = svg.add('path', { class: 'c area plain' }), motion = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.55' }), spring = svg.add('path', { class: 'b solid plain', style: 'fill-opacity:.75' });
  svg.add('path', { d: `M${X(-24)} ${Y(24)}L${X(0)} ${BASE}L${X(24)} ${Y(24)}`, class: 'f bold' });
  svg.add('line', { x1: X(-25), x2: X(25), y1: BASE, y2: BASE, class: 'axis' });
  svg.add('line', { x1: CX, x2: CX, y1: BASE - 100 * NEWTON, y2: BASE, class: 'axis' });
  for (const c of [-20, -10, 0, 10, 20]) svg.add('text', { x: X(c), y: BASE + 17, class: 'middle' }, c === 20 ? '20 cm' : Math.abs(c));
  for (const n of [40, 80]) svg.add('text', { x: CX - 6, y: BASE - n * NEWTON + 4, class: 'end' }, n === 80 ? '80 N' : n);
  svg.add('text', { x: X(-25) + 2, y: 13 }, 'One square is 1 J');
  // The block on its floor, with the spring from the wall.
  svg.add('path', { d: `M18 ${FLOOR - 48}V${FLOOR}H${W - 6}`, class: 'f heavy' });
  const drop = svg.add('line', { y1: BASE + 23, y2: FLOOR - 36, class: 'e dashed' });
  const coil = svg.add('path', { class: 'f bold' }), block = svg.add('rect', { width: 36, height: 34, rx: 6, y: FLOOR - 36, class: 'e area' });
  const halo = svg.add('circle', { cy: FLOOR - 19, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: FLOOR - 19, r: 8, class: 'e grip' });

  /** The area under the line between two places on one side. */
  const strip = (from, to) => (Math.abs(to - from) < 0.01 ? '' : `M${X(from)} ${BASE}L${X(from)} ${Y(from)}L${X(to)} ${Y(to)}V${BASE}Z`);
  function draw() {
    if (pulled && !stage.held) { pulled = false; runs = !stage.calm; }
    const x = at(), side = Math.abs(x) < 0.01 ? Math.sign(start) : Math.sign(x);
    svg.set(spring, { d: strip(0, x) });
    svg.set(motion, { d: strip(x, side * reach()) });
    svg.set(heat, { d: strip(side * reach(), side * Math.abs(start)) });
    const px = X(x), end = px - 18, y = FLOOR - 19;
    let d = `M18 ${y}h4`;
    for (let k = 1; k < 16; k++) d += `L${round(22 + (end - 26) * k / 16)} ${y + (k % 2 ? 9 : -9)}`;
    svg.set(coil, { d: `${d}L${round(end - 4)} ${y}H${round(end)}` });
    svg.set(block, { x: px - 18 });
    svg.set(drop, { x1: px, x2: px });
    for (const c of [halo, grip]) svg.set(c, { cx: px });
  }
  const later = (swings) => { phase += swings; if (over()) { runs = false; if (!LOSS[kind]) phase = LAST; } };
  stage.motion((s) => { if (runs) { later(s / SWING); stage.update(); } });
  stage.drawn(draw);
  stage.numbers(() => {
    const [all, now, inside] = [store(start), left(), store(at())];
    return `[b:Spring] ${say(inside, 1)} J | [a:Motion] ${say(now - inside, 1)} J | [c:Heat] ${say(all - now, 1)} J`;
  });
  const pull = (cm) => {
    const v = limit(Math.round(cm), -MOST, MOST);
    start = Math.abs(v) < 3 ? (v < 0 ? -3 : 3) : v; // with less there is nothing to see
    [phase, runs, pulled] = [0, false, true];
  };
  stage.handle({
    at: () => [X(at()), FLOOR - 19], way: 'sideways', to: (x) => pull((x - CX) / CM),
    axes: [{ label: 'Where the block is let go', min: -MOST, max: MOST, step: 1, get: () => Math.round(at()), set: pull, say: (v) => `${say(v)} cm` }],
  });
  stage.choice({ label: 'Friction', options: ['No friction', 'Some', 'A lot'], get: () => kind, set: (k) => { [kind, phase] = [k, 0]; } });
  // Where nothing moves, time goes on by a button.
  if (stage.calm) stage.buttons([['⅛ swing later', () => later(0.125)], ['1 swing later', () => later(1)]]);
  else stage.buttons([['Let time run', () => { if (over()) phase = 0; runs = true; }], ['Stop time', () => { runs = false; }]]);
  const set = (cm, k, swings) => () => { [start, kind, phase, runs, pulled] = [cm, k, swings, false, false]; stage.update(); };
  return {
    checks: {
      four: () => !stage.held && Math.abs(start) === 20,
      moving: () => !runs && !stage.held && phase > 0 && left() > 0.2 && store(at()) < 0.12 * left(),
      eighth: () => Math.abs(start) === 20 && kind === 2 && left() <= 1.02 && left() > 0,
    },
    solve: { four: set(20, 0, 0), moving: set(20, 0, 1.25), eighth: set(20, 2, 3) },
    film: {
      // Stopped when it is in the middle. The tap comes 0.65 s after it is asked for.
      moving: async (film) => {
        if (!runs) await film.press('Let time run', 0);
        const then = phase + 0.65 / SWING;
        await film.wait((Math.ceil((then - 0.25) * 2) / 2 + 0.25 - then) * SWING);
        await film.press('Stop time');
      },
      eighth: async (film) => { await film.set(1, 2); await film.set(0, 20); await film.wait(SWING * 3 + 0.2); },
    },
  };
});
