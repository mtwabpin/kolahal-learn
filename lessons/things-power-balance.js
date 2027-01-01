// A power station cut open, and the town that it feeds. One finger opens the steam valve, another lights the town, and the heavy wheel between them gets faster or slower by the difference.
visual('things-power-balance', (stage) => {
  // The rule of a turning mass: change of frequency = 50 · (made − used) / (2 · H · S), with H = 5 s of stored energy and S = 100 MW. Here it goes 5 times slower than in reality.
  const H = 5, S = 100, SLOW = 5, CUT = 49, TRIP = 51, DAY = 18;
  let steam = 50, lit = 50, cut = 0, f = 50, wait = 0, angle = 0, day = null, last = null, pace = 1;
  const used = () => lit - cut, missing = () => used() - steam, even = () => missing() === 0;
  /** What the town wants in the morning, in MW: s seconds after its start. */
  const morning = (s) => snap(20 + 70 / (1 + Math.exp(-(s - 7) / 1.7)) - 25 / (1 + Math.exp(-(s - 14.5) / 0.9)), 5);
  function step(s) {
    s *= pace;
    f += 50 * -missing() / (2 * H * S) / SLOW * s;
    wait = Math.max(0, wait - s);
    if (day !== null) {
      day += s;
      lit = Math.max(morning(day), 5);
      last = { worst: Math.max(last.worst, Math.abs(f - 50)), over: day >= DAY, cut: last.cut || cut > 0 };
      if (last.over) day = null;
    }
    // At 49 whole streets are switched off, and come back once there is enough for them. At 51 the valve is pressed shut.
    if (f < CUT && missing() > 0 && !wait) { cut += 5; wait = 0.12; }
    if (cut > lit) cut = lit;
    if (cut && f > 49.5 && missing() <= -5 && !wait) { cut -= 5; wait = 0.25; }
    if (f > TRIP && missing() < 0 && !wait) { steam -= 5; wait = 0.12; }
    f = limit(f, 48.6, 51.4);
  }

  const W = 360, HIGH = 300, GROUND = 288, AXIS = 206, svg = stage.svg(W, HIGH, 'A power station cut open: a steam pipe with a valve, a turbine and a generator. Wires lead to a town, and a dial shows how fast the wheels turn');
  svg.add('path', { d: `M0 ${GROUND}H${W}`, class: 'axis' });
  // Steam pipe and valve. The gate hangs on a stem that the finger lifts.
  const TOP = 182, LOW = 230, RISE = LOW - TOP, VALVE = 30, gateY = () => LOW - steam / 100 * RISE;
  const flow = svg.add('rect', { x: 0, width: VALVE, y: TOP, height: RISE, class: 'a area plain' }), through = svg.add('rect', { x: VALVE, width: 30, class: 'a area plain' });
  const gate = svg.add('path', { class: 'f solid' }), stem = svg.add('path', { class: 'f heavy' });
  svg.add('path', { d: `M0 ${TOP}H${VALVE - 6}V${TOP - RISE - 2}M${VALVE + 6} ${TOP - RISE - 2}V${TOP}H62V190M0 ${LOW}H62V222`, class: 'f bold' });
  // Turbine: a casing that gets wider, since the steam takes more and more room, with rows of blades on the shaft.
  svg.add('path', { d: `M62 190L134 162V${AXIS + 44}L62 222Z`, class: 'a area plain', style: 'fill-opacity:.15' });
  svg.add('path', { d: `M62 190L134 162V198M134 214V${AXIS + 44}L62 222M134 ${AXIS + 44}V${GROUND}M112 242V${GROUND}`, class: 'f bold' });
  const ROWS = [72, 85, 98, 111, 124].map((x) => ({ x, r: 11 + (x - 62) * 0.375, body: svg.add('rect', { class: 'e area', rx: 2 }), lines: svg.add('path', { class: 'e' }) }));
  svg.add('rect', { x: 52, y: AXIS - 4, width: 106, height: 8, rx: 2, class: 'e solid plain' });
  // Generator: a magnet that turns between coils.
  for (const y of [AXIS - 42, AXIS + 26]) svg.add('rect', { x: 150, y, width: 62, height: 16, rx: 3, class: 'b area' });
  const rotor = svg.add('rect', { x: 154, y: AXIS - 23, width: 54, height: 46, rx: 4, class: 'e area' }), pole = svg.add('path', { class: 'e' });
  svg.add('path', { d: `M146 ${GROUND}V${AXIS - 46}H216V${GROUND}`, class: 'f bold' });
  svg.add('path', { d: `M181 ${AXIS - 46}V146H232V150M232 ${GROUND}V134M222 142H242M240 142Q250 152 262 176`, class: 'b' });
  // The dial.
  const DX = 148, DY = 104, DR = 78, dir = (v) => (limit(v, 48.5, 51.5) - 50) * 40 * TAU / 360, on = (v, r) => `${round(DX + r * Math.sin(dir(v)), 1)} ${round(DY - r * Math.cos(dir(v)), 1)}`;
  const arc = (a, b, r, c, style) => svg.add('path', { d: `M${on(a, r)}A${r} ${r} 0 0 1 ${on(b, r)}`, class: c, style });
  arc(48.5, 51.5, DR, 'f bold');
  arc(48.5, 49, DR - 7, 'c heavy', 'stroke-width:7;stroke-linecap:butt');
  arc(51, 51.5, DR - 7, 'c heavy', 'stroke-width:7;stroke-linecap:butt');
  arc(49.8, 50.2, DR - 7, 'd heavy', 'stroke-width:7;stroke-linecap:butt');
  for (const v of [49, 50, 51]) { svg.add('path', { d: `M${on(v, DR)}L${on(v, DR - 13)}`, class: 'f' }); svg.add('text', { x: DX + (DR + 12) * Math.sin(dir(v)), y: DY - (DR + 12) * Math.cos(dir(v)) + 5, class: 'middle' }, v); }
  const needle = svg.add('path', { class: 'e heavy' });
  svg.add('circle', { cx: DX, cy: DY, r: 5, class: 'e solid' });
  svg.add('text', { x: DX, y: DY + 21, class: 'e middle' }, 'turns a second');
  // The town: 20 windows, 5 MW each.
  const HOUSES = [[250, 4], [272, 6], [294, 3], [316, 5], [338, 2]], windows = [];
  for (const [x, n] of HOUSES) {
    svg.add('rect', { x: x - 9, y: 256 - n * 18, width: 20, height: n * 18 + 4, class: 'f area' });
    for (let k = 0; k < n; k++) windows.push(svg.add('rect', { x: x - 4, y: 245 - k * 18, width: 10, height: 10, rx: 1 }));
  }
  svg.add('path', { d: 'M240 260H356', class: 'axis' });
  const SX = (v) => 248 + v, SY = 274, bar = svg.add('path', { class: 'b heavy' });
  svg.add('path', { d: `M248 ${SY}H348`, class: 'f' });
  const grips = [['a', () => [VALVE, gateY() - 78]], ['b', () => [SX(lit), SY]]].map(([c, at]) => ({ at, halo: svg.add('circle', { r: 13, class: `${c} halo` }), dot: svg.add('circle', { r: 8, class: `${c} grip` }) }));
  const words = svg.add('text', { x: 356, y: 22, class: 'end strong' }), more = svg.add('text', { x: 356, y: 40, class: 'end' });

  const spokes = (x, r, wide, n) => Array.from({ length: n }, (_, k) => angle + k * TAU / n).filter((a) => Math.cos(a) > 0.1).map((a) => `M${x - wide / 2} ${round(AXIS + r * Math.sin(a), 1)}h${wide}`).join('');
  function draw() {
    const y = gateY();
    svg.set(flow, { style: 'fill-opacity:.45' });
    svg.set(through, { y, height: LOW - y });
    svg.set(gate, { d: `M${VALVE - 4} ${round(y - RISE)}H${VALVE + 4}V${round(y)}H${VALVE - 4}Z` });
    svg.set(stem, { d: `M${VALVE} ${round(y - RISE)}V${round(y - 78)}` });
    for (const { x, r, body, lines } of ROWS) { svg.set(body, { x: x - 4, y: AXIS - r, width: 8, height: 2 * r }); svg.set(lines, { d: spokes(x, r - 1, 6, 9) }); }
    svg.set(pole, { d: spokes(181, 21, 46, 4) });
    svg.set(needle, { d: `M${DX} ${DY}L${on(f, DR - 15)}` });
    windows.forEach((w, k) => svg.set(w, { class: k * 5 < used() ? 'b solid' : k * 5 < lit ? 'c dashed' : 'f' }));
    svg.set(bar, { d: `M248 ${SY}H${SX(lit)}` });
    for (const g of grips) { const [x, h] = g.at(); for (const e of [g.halo, g.dot]) svg.set(e, { cx: x, cy: h }); }
    const m = missing();
    svg.set(words, { class: `end strong ${cut ? 'c' : ''}` }, cut ? 'Streets cut off' : m > 0 ? 'Too little steam' : m < 0 ? 'Too much steam' : 'In balance');
    svg.set(more, {}, m > 0 ? 'the wheels slow down' : m < 0 ? 'the wheels speed up' : 'the needle stands');
  }
  stage.drawn(draw);
  stage.numbers(() => `made [a:${steam} MW] | used [b:${used()} MW] | [e:${say(f, 1)}] turns a second`);
  const open = (v) => { steam = limit(snap(v, 5), 0, 100); }, light = (v) => { if (day === null) lit = limit(snap(v, 5), 5, 100); };
  stage.handle({ at: grips[0].at, way: 'upright', to: (_, y) => open((LOW - y - 78) / RISE * 100), axes: [{ label: 'Steam valve', min: 0, max: 100, step: 5, get: () => steam, set: open, say: (v) => `${v} MW` }] });
  stage.handle({ at: grips[1].at, way: 'sideways', to: (x) => light(x - 248), axes: [{ label: 'What the town uses', min: 5, max: 100, step: 5, get: () => lit, set: light, say: (v) => `${v} MW` }] });
  // Time has to go on while something isn't in balance, with the phone's animations off too. The turning of the wheels is only for show.
  const turn = stage.motion((s) => {
    const before = [steam, used(), lit, round(f, 1), day === null].join();
    if (!even() || cut || day !== null) step(s);
    if (!stage.calm) angle = (angle + s * (2 + (f - 50) * 0.8)) % TAU;
    draw();
    if (before !== [steam, used(), lit, round(f, 1), day === null].join()) stage.update();
    else if (stage.calm && even() && !cut && day === null) turn.rest();
  }, { held: false });
  stage.again.push(() => { if (!turn.on) turn.go(); });
  const wake = () => { [steam, lit, cut, f, day, last] = [20, 20, 0, 50, 0, { worst: 0, over: false, cut: false }]; };
  stage.buttons([['The town wakes up', wake]]);
  const put = (values) => { day = null; ({ steam, lit, cut, f } = { cut: 0, f: 50, ...values }); stage.update(); };
  return {
    checks: {
      slow: () => !stage.held && lit >= 90 && steam <= 60 && f <= 49.5,
      back: () => day === null && lit >= 90 && !cut && even() && Math.abs(f - 50) <= 0.1,
      morning: () => !!last?.over && !last.cut && last.worst < 1,
    },
    solve: {
      slow: () => put({ steam: 50, lit: 90, f: 49.4 }), back: () => put({ steam: 90, lit: 90 }),
      morning: () => { wake(); while (day !== null) { steam = limit(snap(morning(day + 0.3) + (50 - f) * 20, 5), 0, 100); step(0.05); } steam = lit; stage.update(); },
    },
    film: {
      slow: async (film) => { await film.set(1, 90); await film.wait(1.6); },
      // How many moves there are is planned before time passes, so that is fixed. Where they go follows the needle, and the time goes faster.
      back: async (film) => { pace = 3; await film.set(0, 100); for (let k = 0; k < 5; k++) { await film.wait(0.6); if (f >= 50 && !cut) pace = 0; } await film.set(0, 90); pace = 1; },
      morning: async (film) => { pace = 2.5; await film.press('The town wakes up', 0.1); for (let k = 0; k < 5; k++) await film.set(0, k === 4 ? 65 : limit(snap(morning((day ?? DAY) + 4) + (50 - f) * 20, 5), 0, 100)); await film.wait(0.3); pace = 1; },
    },
  };
});
