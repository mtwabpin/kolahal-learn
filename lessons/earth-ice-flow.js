// A glacier flows, in the middle faster than at its sides. Stakes stand in a straight line across it, and years bend the line. The finger makes the ice thicker, and two
// sliders set the slope and the years. The ice lies in a half-round valley, for which there is an exact answer (Nye 1965, with the law of Glen: three times the force, 27 times the speed of shearing).
visual('earth-ice-flow', (stage) => {
  const W = 360, H = 306, MID = 180, FRONT = 148, BACK = 22, LONG = 800, PX = 0.42, LEAN = 0.72; // LONG m of glacier are drawn from BACK to FRONT; PX units are 1 m on the front
  const A = 2.4e-24, RHO = 900, G = 9.81, YEAR = 3.156e7;
  let thick = 200, slope = 8, years = 0;

  // ---- The numbers ----
  /** How far the ice moves in a year at a distance r from the middle line, in m. It sticks to the rock, so at r = thick it is 0. */
  const pace = (r) => 0.5 * A * (0.5 * RHO * G * Math.sin(slope * Math.PI / 180)) ** 3 * Math.max(0, thick ** 4 - Math.abs(r) ** 4) * YEAR;

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A piece of a glacier that flows toward us, cut off in front. Stakes stand on it in a line from side to side');
  const ROCK = 'fill:color-mix(in srgb, var(--muted) 34%, var(--card));stroke:var(--muted);stroke-width:1.5;stroke-linejoin:round';
  svg.add('path', { d: `M4 ${FRONT}L${4 + 176 * (1 - LEAN) * 0.55} ${BACK}H${W - 4 - 176 * (1 - LEAN) * 0.55}L${W - 4} ${FRONT}Z`, style: 'fill:color-mix(in srgb, var(--good) 22%, var(--card));stroke:none' });
  svg.add('path', { d: `M4 ${FRONT}H${W - 4}V${H - 4}H4Z`, style: ROCK });
  const top = svg.add('path', { style: 'fill:color-mix(in srgb, var(--info) 24%, var(--card));stroke:var(--info);stroke-width:1.5' });
  const rings = [1, 0.97, 0.9, 0.78, 0.6].map((_, i) => svg.add('path', { style: `fill:color-mix(in srgb, var(--info) ${22 + i * 13}%, var(--card));stroke:none` }));
  const face = svg.add('path', { class: 'a bold' }), start = svg.add('path', { class: 'dashed', style: 'stroke:var(--text);stroke-width:1.5' }), bow = svg.add('path', { class: 'c bold' });
  const stakes = Array.from({ length: 9 }, () => ({ stick: svg.add('path', { class: 'c bold' }), flag: svg.add('circle', { r: 3.5, class: 'c dot' }) }));
  const fast = svg.add('text', { class: 'middle', x: MID }, 'fastest');
  svg.add('text', { x: 348, y: 293, class: 'end' }, 'at the rock: 0 m');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e' });
  const hold = () => [MID, FRONT + thick * PX];
  /** A place on the surface: across m from the middle, along m from the back. What is farther away is drawn smaller. */
  const on = (across, along) => { const k = along / LONG; return [MID + across * PX * (LEAN + (1 - LEAN) * k), BACK + (FRONT - BACK) * (k * LEAN / (LEAN + (1 - LEAN) * (1 - k) * 0.4) + k * (1 - LEAN / (LEAN + (1 - LEAN) * (1 - k) * 0.4)))]; };
  const points = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const LINE = 110;
  function draw() {
    const r = thick * PX, half = (q) => `M${MID - q} ${FRONT}A${q} ${q} 0 0 0 ${MID + q} ${FRONT}Z`;
    svg.set(top, { d: `${points([on(-thick, 0), on(thick, 0), on(thick, LONG), on(-thick, LONG)])}Z` });
    // Each ring holds all ice that is faster than a fifth, two fifths … of the fastest.
    rings.forEach((e, i) => svg.set(e, { d: half(r * (1 - i / 5) ** 0.25) }));
    svg.set(face, { d: half(r).replace('Z', '') });
    svg.set(start, { d: points([on(-thick, LINE), on(thick, LINE)]) });
    const list = [];
    for (let i = -24; i <= 24; i++) { const a = i / 24 * thick, s = LINE + pace(a) * years; list.push(on(a, Math.min(s, LONG))); }
    svg.set(bow, { d: points(list) });
    stakes.forEach(({ stick, flag }, i) => {
      const a = (i - 4) / 4 * thick * 0.97, s = LINE + pace(a) * years, [x, y] = on(a, s), seen = s < LONG;
      for (const e of [stick, flag]) svg.show(e, seen);
      if (!seen) return;
      svg.set(stick, { d: `M${x} ${y}v-11` });
      svg.set(flag, { cx: x, cy: y - 12 });
    });
    svg.set(fast, { y: FRONT + 22 });
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 4} ${y - 19}l4 -5l4 5M${x - 4} ${y + 19}l4 5l4 -5` });
  }
  stage.drawn(draw);
  const pretty = (v) => (v < 10 ? say(v, 1) : String(Math.round(v)));
  stage.numbers(() => `**${thick} m** thick | in the middle **${pretty(pace(0))} m** a year | near the side **${pretty(pace(thick * 0.97))} m** a year`);
  stage.handle({
    at: hold, way: 'upright', to: (x, y) => { thick = limit(snap((y - FRONT) / PX, 10), 120, 320); },
    axes: [{ label: 'Thickness of the ice', min: 120, max: 320, step: 10, get: () => thick, set: (v) => { thick = v; }, say: (v) => `${v} m` }],
  });
  stage.slider({ label: 'Years', color: 'c', min: 0, max: 12, get: () => years, set: (v) => { years = v; } });
  stage.slider({ label: 'Slope of the ice', min: 2, max: 10, step: 1, get: () => slope, set: (v) => { slope = v; }, say: (v) => `${v}°` });
  const put = (t, s, y) => () => { thick = t; slope = s; years = y; stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { bow: still(() => pace(0) * years >= 100), thick: still(() => slope === 8 && Math.round(pace(0)) >= 65), flat: still(() => thick >= 290 && Math.round(pace(0)) <= 10) },
    solve: { bow: put(200, 8, 9), thick: put(300, 8, 9), flat: put(300, 4, 9) },
  };
});
