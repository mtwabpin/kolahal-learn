// The wheel at the top of an elevator only holds its ropes by friction. A finger turns the wheel: the rope goes with it, as long as neither side is more than twice as heavy as the other.
visual('things-elevator-grip', (stage) => {
  const CABIN = 1000, EACH = 80, MOST = 10, GRIP = 2, RISE = 9, AROUND = 3; // kilograms; the grip of a half turn in this groove; meters from the lowest floor to the highest, and meters of rope for a turn of the wheel
  let people = 10, iron = 1400, up = 0, turn = 0, extra = 0, slid = false;
  const cabin = () => CABIN + people * EACH;
  /** Once the counterweight stands on the ground, the ground carries a part of it: as much as it takes until the rope slips. */
  const landed = () => up >= RISE - 1e-9, other = () => (landed() && extra > 0.02 ? Math.min(iron, cabin() / GRIP) : iron);
  const holds = () => Math.max(cabin(), iron) <= GRIP * Math.min(cabin(), iron);

  const W = 360, H = 328, WX = 180, WY = 78, R = 62, LX = WX - R, RX = WX + R, LOW = 318, CH = 62, M = (LOW - 190 - CH + 42) / RISE, PI = Math.PI;
  const svg = stage.svg(W, H, 'A large wheel with a rope over it. On one side hangs a cabin, on the other a counterweight');
  svg.add('path', { d: `M8 ${LOW}H${W - 8}`, class: 'axis' });
  const buffer = svg.add('path', { class: 'f bold', d: `M${RX - 8} ${LOW}l16 -3l-16 -3l16 -3l-16 -3` });
  const band = svg.add('path', { class: 'c area plain' }), wheel = svg.group(), rope = svg.add('path', { class: 'f heavy' }), marks = svg.add('path', { class: 'a', style: 'stroke-width:4' });
  wheel.add('circle', { r: R - 3, class: 'e area bold' });
  wheel.add('circle', { r: 13, class: 'e area bold' });
  for (let k = 0; k < 6; k++) wheel.add('path', { d: `M${14 * Math.cos(k * TAU / 6)} ${14 * Math.sin(k * TAU / 6)}L${(R - 5) * Math.cos(k * TAU / 6)} ${(R - 5) * Math.sin(k * TAU / 6)}`, class: 'e bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const box = svg.group(), plates = svg.group(), words = ['the rope', 'slips'].map((t, i) => svg.add('text', { x: RX + 32, y: WY + 34 + i * 18, class: 'e strong' }, t));
  const pulls = [svg.add('text', { class: 'c strong end' }), svg.add('text', { class: 'c strong' })];

  const person = (g, x, y) => { g.add('circle', { cx: x, cy: y - 23, r: 3.7, class: 'a solid plain' }); g.add('path', { d: `M${x - 4} ${y - 9}V${y - 15}Q${x - 4} ${y - 18.5} ${x} ${y - 18.5}Q${x + 4} ${y - 18.5} ${x + 4} ${y - 15}V${y - 9}H${x + 2.8}V${y - 1}H${x - 2.8}V${y - 9}Z`, class: 'a solid plain' }); };
  const spot = () => [WX + 38 * Math.sin(turn * TAU), WY - 38 * Math.cos(turn * TAU)];
  function draw() {
    const y = LOW - up * M, low = LOW - 14 - (RISE - up) * M, heavy = [cabin(), other()];
    const top = low - 6 - iron * 0.032;
    svg.set(wheel.root, { transform: `translate(${WX} ${WY}) rotate(${round(turn * 360)})` });
    svg.set(rope, { d: `M${LX} ${y - CH}V${WY}A${R} ${R} 0 0 1 ${RX} ${WY}V${top}` });
    // The pull in the rope, as the width of the band around the wheel: it falls from the heavy side to the light one.
    const wide = (v) => v * 0.0135, n = 24, pull = (k) => heavy[0] * (heavy[1] / heavy[0]) ** (k / n), p = (r, k) => { const a = PI - PI * k / n; return `${round(WX + r * Math.cos(a))} ${round(WY - r * Math.sin(a))}`; };
    svg.set(band, { d: `M${LX} ${y - CH}V${WY}${Array.from({ length: n + 1 }, (_, k) => `L${p(R + 2 + wide(pull(k)), k)}`).join('')}V${top}H${RX}V${WY}A${R} ${R} 0 0 0 ${LX} ${WY}L${LX - 2 - wide(heavy[0])} ${WY}V${y - CH}Z` });
    // Marks on the rope, so that it is seen whether it moves with the wheel.
    const along = up / AROUND * TAU * R, from = y - CH - WY, all = from + PI * R + Math.max(0, top - WY), ticks = [];
    for (let s = ((along % 26) + 26) % 26; s < all; s += 26) {
      if (s < from) ticks.push(`M${LX - 3.5} ${WY + from - s}h7`);
      else if (s < from + PI * R) { const a = PI - (s - from) / R; ticks.push(`M${round(WX + (R - 3.5) * Math.cos(a))} ${round(WY - (R - 3.5) * Math.sin(a))}L${round(WX + (R + 3.5) * Math.cos(a))} ${round(WY - (R + 3.5) * Math.sin(a))}`); } else ticks.push(`M${RX - 3.5} ${WY + s - from - PI * R}h7`);
    }
    svg.set(marks, { d: ticks.join('') });
    const [x0, y0] = spot();
    for (const e of [halo, grip]) svg.set(e, { cx: x0, cy: y0 });
    box.clear();
    box.add('rect', { x: LX - 46, y: y - CH, width: 92, height: CH, rx: 6, class: 'a area bold' });
    for (let k = 0; k < people; k++) person(box, LX - 34 + (k % 5) * 17, y - (k < 5 ? 2 : 31));
    plates.clear();
    plates.add('path', { d: `M${RX - 24} ${low}H${RX + 24}M${RX} ${low}V${top}`, class: 'd heavy' });
    for (let k = 0; k < iron / 100; k++) plates.add('rect', { x: RX - 22, y: low - 2 - (k + 1) * 3.2, width: 44, height: 2.5, rx: 1, class: 'd solid plain' });
    svg.set(pulls[0], { x: LX - 34, y: WY - 2 }, `${heavy[0]} kg`);
    svg.set(pulls[1], { x: RX + 32, y: WY - 2 }, `${heavy[1]} kg`);
    const slips = !holds() || (landed() && extra > 0.02);
    for (const t of words) svg.show(t, slips);
  }
  const run = stage.motion((s) => {
    if (holds() || landed()) return run.rest();
    const before = up;
    up = limit(up + (iron > cabin() ? 1 : -1) * s * 3, 0, RISE);
    if (up === before) run.rest();
    stage.update();
  }, { go: false });
  /** The wheel goes on by [by] turns. What it holds goes with it, and what it doesn't hold stays, or slides to where it is heavier. */
  function roll(by) {
    turn += by;
    if (!holds()) return slide();
    const to = up + by * AROUND, next = limit(to, 0, RISE);
    extra = to > RISE ? extra + (to - RISE) / AROUND : 0;
    up = next;
  }
  function slide() { if (holds()) return; slid = true; if (stage.calm) up = iron > cabin() ? RISE : 0; else run.go(); }
  stage.drawn(draw);
  stage.numbers(() => { const [a, b] = [cabin(), other()]; return `Heavy side: ${is(Math.max(a, b) / Math.min(a, b))} times the light one | Grip: up to ${GRIP} times`; });
  stage.handle({
    at: spot,
    to: (x, y) => { let by = Math.atan2(x - WX, WY - y) / TAU - turn; by -= Math.round(by); roll(by); },
    axes: [{ label: 'Wheel, turned', min: 0, max: 8, step: 0.25, get: () => limit(turn, 0, 8), set: (v) => roll(v - turn), say: (v) => `${say(v)} turns` }],
  });
  stage.stepper({ label: 'People', color: 'a', min: 0, max: MOST, get: () => people, set: (n) => { people = n; slide(); } });
  stage.stepper({ label: 'Counterweight, kg', color: 'd', min: 600, max: 1600, step: 200, get: () => iron, set: (v) => { iron = v; slide(); } });
  const put = (p, i, u) => { run.rest(); [people, iron, up, turn, extra, slid] = [p, i, u, u / AROUND, 0, false]; };
  return {
    checks: { lift: () => holds() && people === MOST && up >= 5.9, slip: () => slid && !holds(), ground: () => holds() && landed() && extra >= 0.4 },
    solve: {
      lift() { put(10, 1400, 6); stage.update(); },
      slip() { put(10, 800, 6); slid = true; if (stage.calm) up = 0; else run.go(); stage.update(); },
      ground() { put(10, 1400, RISE); turn += 0.5; extra = 0.5; stage.update(); },
    },
    film: {
      lift: async (f) => { await f.set(0, 2); },
      slip: async (f) => { await f.set(2, 800); await f.wait(2); },
      ground: async (f) => { await f.set(2, 1400); await f.set(0, turn + (RISE - up) / AROUND + 0.5); },
    },
  };
});
