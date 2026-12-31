// A circuit is a loop: a battery, a lamp and two switches, one on each side of the lamp. The electrons are in the wire from the
// start. They all move while both switches are closed, and all stand still when one is open.
visual('physics-circuit-loop', (stage) => {
  const LEFT = 50, RIGHT = 300, TOP = 72, BOTTOM = 232, WIDE = RIGHT - LEFT, TALL = BOTTOM - TOP, ROUND = 2 * (WIDE + TALL);
  const COUNT = 20, SPEED = 70, ARM = 60, MOST = 42, MIDDLE = (TOP + BOTTOM) / 2;
  // A switch turns about x, y. Its free end reaches x + ARM when it is closed, and swings up (-1) or down (1).
  const switches = [{ x: 120, y: TOP, way: -1, open: 34 }, { x: 150, y: BOTTOM, way: 1, open: 0 }];
  const closed = () => switches.every((s) => s.open === 0);
  // How far the electrons have moved in all, and since the loop was closed last.
  let moved = 0, lap = 0;

  const svg = stage.svg(360, 292, 'A loop of wire with a battery, a lamp and two switches, and the electrons in the wire');
  const free = (s) => { const a = s.open * TAU / 360; return [s.x + ARM * Math.cos(a), s.y + s.way * ARM * Math.sin(a)]; };
  const [upper, lower] = switches;
  svg.add('path', { d: `M${upper.x} ${TOP}H${LEFT}V${BOTTOM}H${lower.x}M${lower.x + ARM} ${BOTTOM}H${RIGHT}V${TOP}H${upper.x + ARM}`, class: 'f heavy' });
  const arms = switches.map(() => svg.add('path', { class: 'f heavy' }));
  for (const s of switches) for (const x of [s.x, s.x + ARM]) svg.add('circle', { cx: x, cy: s.y, r: 5, class: 'f dot' });
  const rays = svg.add('path', { d: Array.from({ length: 12 }, (_, i) => { const a = (i + 0.5) / 12 * TAU, c = Math.cos(a), n = Math.sin(a); return `M${RIGHT + 33 * c} ${MIDDLE + 33 * n}L${RIGHT + 43 * c} ${MIDDLE + 43 * n}`; }).join(''), class: 'b bold' });
  svg.add('circle', { cx: RIGHT, cy: MIDDLE, r: 26, style: 'fill:var(--card);stroke:none' });
  const lamp = svg.add('circle', { cx: RIGHT, cy: MIDDLE, r: 26 });
  svg.add('path', { d: `M${RIGHT} ${MIDDLE - 26}v10l-9 4 18 6-18 6 18 6-9 4v10`, class: 'f bold' });
  const cloud = svg.group();
  // The battery stands over the wire: what is inside it is another story.
  svg.add('rect', { x: LEFT - 18, y: MIDDLE - 38, width: 36, height: 76, rx: 6, style: 'fill:var(--card);stroke:none' });
  svg.add('rect', { x: LEFT - 18, y: MIDDLE - 38, width: 36, height: 76, rx: 6, class: 'f area bold' });
  svg.add('rect', { x: LEFT - 8, y: MIDDLE - 45, width: 16, height: 7, rx: 2, class: 'f solid' });
  svg.add('text', { x: LEFT, y: MIDDLE - 16, class: 'middle strong', style: 'stroke:none' }, '+');
  svg.add('text', { x: LEFT, y: MIDDLE + 28, class: 'middle strong', style: 'stroke:none' }, '−');
  const flow = svg.group();
  // Both arrows go around as the loop does, so that each is right beside the upper wire and beside the lower one.
  flow.add('path', { d: 'M86 206V110Q86 98 98 98H234Q246 98 246 110V206M240 197L246 206L252 197', class: 'c bold' });
  flow.add('text', { x: 166, y: 119, class: 'c strong middle' }, 'current');
  flow.add('path', { d: 'M222 206V146Q222 134 210 134H122Q110 134 110 146V206M104 197L110 206L116 197', class: 'a bold' });
  flow.add('text', { x: 166, y: 155, class: 'a strong middle' }, 'electrons');
  const still = svg.add('text', { x: 171, y: MIDDLE + 5, class: 'strong middle' }, 'no current');
  const grips = switches.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);

  /** The place of an electron, s units clockwise from the upper left corner. On an open switch it goes along with the arm. */
  function place(s) {
    s = (s % ROUND + ROUND) % ROUND;
    if (s >= WIDE && s < WIDE + TALL) return [RIGHT, TOP + s - WIDE];
    if (s >= 2 * WIDE + TALL) return [LEFT, BOTTOM - (s - 2 * WIDE - TALL)];
    const on = s < WIDE ? upper : lower, x = s < WIDE ? LEFT + s : RIGHT - (s - WIDE - TALL), d = x - on.x;
    if (d < 0 || d > ARM) return [x, on.y];
    const [fx, fy] = free(on);
    return [on.x + (fx - on.x) * d / ARM, on.y + (fy - on.y) * d / ARM];
  }
  function draw() {
    const on = closed();
    switches.forEach((s, i) => {
      const [x, y] = free(s);
      svg.set(arms[i], { d: `M${s.x} ${s.y}L${x} ${y}` });
      for (const g of grips[i]) svg.set(g, { cx: x, cy: y });
    });
    svg.set(lamp, { class: on ? 'b area bold' : 'f bold' });
    svg.show(rays, on);
    svg.show(flow, on);
    svg.show(still, !on);
    cloud.clear();
    for (let i = COUNT - 1; i >= 0; i--) {
      // Counterclockwise: out of the battery's minus and back into its plus. The ringed one starts just behind the lamp.
      const [x, y] = place(215 + i * ROUND / COUNT - moved);
      if (!i) cloud.add('circle', { cx: x, cy: y, r: 12, class: 'd bold', style: 'fill:var(--card)' });
      cloud.add('circle', { cx: x, cy: y, r: 7, class: 'a dot' });
      cloud.add('path', { d: `M${x - 3} ${y}h6`, style: 'stroke:var(--card);stroke-width:2' });
    }
  }
  const motion = stage.motion((seconds) => {
    moved += seconds * SPEED;
    lap += seconds * SPEED;
    stage.update();
  }, { go: false, held: false });
  function turn(s, angle) {
    const before = closed();
    s.open = angle < 8 ? 0 : Math.min(angle, MOST);
    if (closed() === before) return;
    lap = 0;
    if (before) motion.rest();
    // Without animations the electrons are shown after one time around.
    else if (stage.calm) lap = ROUND;
    else motion.go();
  }
  stage.drawn(draw);
  stage.numbers(() => (closed() ? `The loop is closed | [d:Ringed electron]: ${lap < ROUND ? `${Math.floor(lap / ROUND * 100)}% of the way around` : 'once around'}` : 'The loop is open | All electrons stand still'));
  switches.forEach((s, i) => stage.handle({
    at: () => free(s),
    to: (x, y) => turn(s, Math.atan2(s.way * (y - s.y), Math.max(x - s.x, 1)) * 360 / TAU),
    axes: [{ label: i ? 'Lower switch' : 'Upper switch', min: 0, max: MOST, step: MOST, get: () => s.open, set: (v) => turn(s, v), say: (v) => (v ? 'open' : 'closed') }],
  }));
  const set = (a, b, all) => () => { turn(upper, a); turn(lower, b); if (all) { moved += ROUND - lap; lap = ROUND; } stage.update(); };
  return {
    checks: { light: closed, apart: () => upper.open === 0 && lower.open > 15, round: () => closed() && lap >= ROUND },
    solve: { light: set(0, 0), apart: set(0, 34), round: set(0, 0, true) },
    film: {
      // The open switch is closed, and the way around goes quicker after a moment, as it takes 12 seconds.
      round: async (film) => {
        for (const s of [lower, upper]) if (s.open) await film.move(free(s), [s.x + ARM, s.y], 0.6);
        await film.wait(0.7);
        for (let n = 0; n < 120 && lap < ROUND; n++) {
          moved += 7;
          lap += 7;
          stage.update();
          await film.wait(1 / 30);
        }
        await film.wait(0.4);
      },
    },
  };
});
