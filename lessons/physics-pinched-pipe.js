// Bernoulli: water flows through a pipe that a finger pinches. The dots crowd through faster, and the column of water above that place sinks.
visual('physics-pinched-pipe', (stage) => {
  const PIPE = 20, FLOW = 40, START = 10; // cm², and the flow so that a pipe of 20 cm² has 2 m/s; the pressure before the narrow place, kPa
  let middle = 17;
  const speed = (area) => FLOW / area;
  /** Bernoulli's equation for water, without friction and all at one height. */
  const pressure = (area) => START + (speed(PIPE) ** 2 - speed(area) ** 2) / 2;

  const W = 360, H = 306, TOP = 158, CM = 4, CX = 180, KPA = 11;
  /** How wide the pipe is at a place: even in the middle, with a smooth way to it on both sides. */
  const area = (x) => { const d = limit((Math.abs(x - CX) - 26) / 52, 0, 1), k = (1 + Math.cos(Math.PI * d)) / 2; return PIPE + (middle - PIPE) * k; };
  const floor = (x) => TOP + area(x) * CM;
  const svg = stage.svg(W, H, 'Water flows through a pipe with a narrow place. Three glass tubes stand on it, and the water in them shows the pressure');
  const water = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.22' });
  const dots = svg.group(), bed = svg.add('path', { class: 'f heavy' });
  svg.add('path', { d: `M0 ${TOP - 2}H${W}`, class: 'f heavy' });
  svg.add('path', { d: `M20 ${TOP - START * KPA}H${W - 20}`, class: 'c dashed' });
  const tubes = [[46, () => PIPE], [CX, () => middle], [314, () => PIPE]].map(([x, a]) => {
    svg.add('rect', { x: x - 11, y: TOP - 5, width: 22, height: 6, style: 'fill:var(--card);stroke:none' });
    const column = svg.add('rect', { x: x - 11, width: 22, class: 'c area plain', style: 'fill-opacity:.5' }), level = svg.add('path', { class: 'c heavy' });
    svg.add('path', { d: `M${x - 11} 22V${TOP - 2}M${x + 11} 22V${TOP - 2}`, class: 'f bold' });
    return { x, a, column, level, value: svg.add('text', { x: x + 18, class: 'c strong' }), fast: svg.add('text', { x, class: 'a strong middle' }) };
  });
  const halo = svg.add('circle', { cx: CX, r: 14, class: 'd halo' }), grip = svg.add('circle', { cx: CX, r: 8, class: 'd grip' });

  // Dots that started together at the left stand below each other: the gaps from one row to the next are what the water goes in equal times.
  const ROWS = 4, EVERY = 0.62, SPEED = 21, STEP = 2;
  let phase = 0, made = 0, times = [];
  /** The time from the left edge to each place. */
  function clock() {
    if (made === middle) return;
    [made, times] = [middle, [0]];
    for (let x = STEP; x <= W; x += STEP) times.push(times.at(-1) + STEP / (speed(area(x - STEP / 2)) * SPEED));
  }
  const drops = Array.from({ length: 14 }, () => Array.from({ length: ROWS }, () => dots.add('circle', { r: 3, class: 'a solid plain' })));
  function draw() {
    clock();
    let edge = '';
    for (let x = 0; x <= W; x += 6) edge += `L${x} ${round(floor(x), 1)}`;
    svg.set(bed, { d: `M${edge.slice(1)}` });
    svg.set(water, { d: `M0 ${TOP}${edge}L${W} ${TOP}Z` });
    drops.forEach((column, n) => {
      const t = (n + phase) * EVERY, i = times.findIndex((v) => v > t), on = i > 0;
      const x = on ? (i - 1 + (t - times[i - 1]) / (times[i] - times[i - 1])) * STEP : 0;
      column.forEach((dot, k) => { svg.show(dot, on); if (on) svg.set(dot, { cx: x, cy: TOP + (k + 0.5) / ROWS * area(x) * CM }); });
    });
    for (const t of tubes) {
      const p = pressure(t.a()), y = TOP - p * KPA;
      svg.set(t.column, { y, height: TOP - y });
      svg.set(t.level, { d: `M${t.x - 9} ${y}h18` });
      svg.set(t.value, { y: limit(y + 5, 14, TOP - 12) }, `${say(p, 1)}${t.x > 300 ? '' : ' kPa'}`);
      svg.set(t.fast, { y: TOP + t.a() * CM + (t.x === CX ? 38 : 22) }, `${say(speed(t.a()), 1)} m/s`);
    }
    for (const e of [halo, grip]) svg.set(e, { cy: floor(CX) });
  }
  stage.motion((s) => { phase = (phase + s / EVERY) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[d:Middle] ${say(middle)} cm² | [a:v] ${is(speed(middle), 1)} m/s | [c:p] ${is(pressure(middle), 1)} kPa`);
  const pinch = (a) => { middle = limit(snap(a, 0.5), 9, 26); };
  stage.handle({
    at: () => [CX, floor(CX)], way: 'upright', to: (x, y) => pinch((y - TOP) / CM),
    axes: [{ label: 'Width of the pipe in the middle', min: 9, max: 26, step: 0.5, get: () => middle, set: pinch, say: (a) => `${say(a)} square centimeters` }],
  });
  const set = (a) => () => { middle = a; stage.update(); };
  return {
    checks: {
      three: () => Math.abs(speed(middle) - 3) < 0.13,
      four: () => Math.abs(speed(middle) - 4) < 0.15,
      higher: () => middle >= 23,
    },
    solve: { three: set(13.5), four: set(10), higher: set(24) },
  };
});
