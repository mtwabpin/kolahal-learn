// The clock made of light: a pulse goes back and forth between two mirrors, and each arrival is a tick. A finger pulls a moving clock
// along beside one at rest. Light is equally fast in both, but in the moving one its way is slanted and longer.
visual('physics-light-clock', (stage) => {
  // Lengths in units of the drawing, times in ticks of the clock at rest: in one tick light goes from mirror to mirror.
  const SPEEDS = [0.3, 0.6, 0.8], APART = 60, MOST = 5;
  let which = 1, view = 0, t = 1.4;
  const v = () => SPEEDS[which], gamma = () => 1 / Math.sqrt(1 - v() ** 2), slow = () => t / gamma();
  const ticks = (n) => Math.floor(n + 1e-6);
  /** How high the pulse is over the lower mirror, after n ticks of its own clock, from 0 to 1. */
  const height = (n) => { const k = n % 2; return k > 1 ? 2 - k : k; };

  const W = 360, H = 286, TOP = [34, 142], REST = 48, X = () => (view ? 312 - v() * t * APART : 48 + v() * t * APART), GRIP = 112, BAR = [240, 263], L = 34;
  const svg = stage.svg(W, H, 'Two clocks, each with a pulse of light between two mirrors. The upper one moves past, the lower one is at rest');
  const NAMES = ['platform', 'ship'], CLASS = ['a', 'd'];
  const trail = svg.add('path', { class: 'b', style: 'stroke-width:3;stroke-opacity:.75' }), own = svg.add('path', { class: 'b', style: 'stroke-width:3;stroke-opacity:.75' });
  const clocks = TOP.map((y) => {
    const g = svg.group(), body = g.add('path', { class: 'area bold', style: 'fill-opacity:.08' });
    return { g, body, y, mirrors: [0, 1].map((i) => g.add('line', { x1: -16, x2: 16, y1: y + i * APART, y2: y + i * APART, class: 'heavy' })), pulse: g.add('circle', { cx: 0, r: 6, class: 'b dot' }) };
  });
  const titles = [svg.add('text', { y: 15, class: 'strong' }), svg.add('text', { x: 92, y: 168, class: 'strong' })], counts = svg.add('text', { x: 92, y: 188 });
  const grip = [svg.add('circle', { cy: GRIP, r: 8, class: 'e grip' }), svg.add('circle', { cy: GRIP, r: 14, class: 'e halo' })];
  // The ways of the light laid out straight, with a mark at each tick.
  svg.add('text', { x: L, y: 232 }, 'the way of the light in each clock');
  const bars = BAR.map((y) => ({ y, line: svg.add('line', { x1: L, y1: y + 8, y2: y + 8, class: 'b', style: 'stroke-width:5;stroke-linecap:butt' }), marks: svg.add('path', { class: 'bold' }), name: svg.add('text', { x: 6, y: y + 13, class: 'strong' }) }));

  function draw() {
    const x = X(), who = [view ? 0 : 1, view], n = [slow(), t];
    svg.set(clocks[0].g.root, { transform: `translate(${x} 0)` });
    svg.set(clocks[1].g.root, { transform: `translate(${REST} 0)` });
    clocks.forEach((c, i) => {
      const y = c.y, color = CLASS[who[i]];
      svg.set(c.body, { class: `${color} area bold`, d: who[i] ? `M-24 ${y - 8}H14Q30 ${y + 30} 14 ${y + 68}H-24Z` : `M-24 ${y - 8}H24V${y + 68}H-24ZM-32 ${y + 68}H32` });
      for (const m of c.mirrors) svg.set(m, { class: `${color} heavy` });
      svg.set(c.pulse, { cy: y + APART * (1 - height(n[i])) });
      svg.set(titles[i], { class: `${color} strong${i ? '' : view ? ' end' : ''}`, x: i ? 92 : view ? 350 : 10 }, `${i ? 'at rest' : 'moving'}: the ${NAMES[who[i]]}'s clock`);
      const long = t * APART, each = i ? APART : APART * gamma();
      svg.set(bars[i].line, { x2: L + long });
      svg.set(bars[i].marks, { class: `${color} heavy`, d: Array.from({ length: ticks(n[i]) }, (_, k) => `M${L + (k + 1) * each} ${bars[i].y}v16`).join('') || null });
      svg.set(bars[i].name, { class: `${color} strong` }, ticks(n[i]));
    });
    // The path through space of the pulse in the moving clock: a corner at each of its ticks.
    const side = view ? -1 : 1, start = view ? 312 : 48, base = TOP[0] + APART, at = (k) => `${(start + side * v() * k * gamma() * APART).toFixed(1)} ${(base - height(k) * APART).toFixed(1)}`;
    svg.set(trail, { d: `M${[...Array.from({ length: ticks(slow()) + 1 }, (_, k) => at(k)), at(slow())].join('L')}` });
    svg.set(own, { d: `M${REST} ${TOP[1] + APART}V${t >= 1 ? TOP[1] : TOP[1] + APART * (1 - t)}` });
    svg.set(counts, {}, `${ticks(t)} ${ticks(t) === 1 ? 'tick' : 'ticks'}, the other one ${ticks(slow())}`);
    for (const e of grip) svg.set(e, { cx: x });
  }
  stage.drawn(draw);
  stage.numbers(() => { const both = [view ? slow() : t, view ? t : slow()]; return `[a:Platform's clock]: ${say(both[0], 1)} ticks | [d:Ship's clock]: ${say(both[1], 1)} ticks`; });
  const set = (n) => { t = limit(Math.abs(n - Math.round(n)) < 0.06 ? Math.round(n) : snap(n, 0.02), 0, MOST); };
  stage.handle({
    at: () => [X(), GRIP], way: 'sideways', to: (x) => set((view ? 312 - x : x - 48) / v() / APART),
    axes: [{ label: 'Time, in ticks of the clock at rest', min: 0, max: MOST, step: 0.1, get: () => t, set, say: (n) => `${say(n, 1)} ticks, ${say(n / gamma(), 1)} on the moving clock` }],
  });
  stage.choice({ label: 'The speed, as a part of that of light', options: SPEEDS.map((s) => `${s * 100}% of c`), get: () => which, set: (i) => { if (which !== i) t = Math.min(t, 1); which = i; } });
  stage.choice({ label: 'Who is at rest', options: ['From the platform', 'From the ship'], get: () => view, set: (i) => { if (view !== i) t = Math.min(t, 1); view = i; } });
  const go = (speed, from) => () => { [which, view, t] = [speed, from, MOST]; stage.update(); };
  const film = (words) => async (f) => { await f.press(words); await f.set(0, 2); await f.set(0, MOST); };
  return {
    checks: { six: () => view === 0 && which === 1 && t === MOST, eight: () => view === 0 && which === 2 && t === MOST, swap: () => view === 1 && which > 0 && t === MOST },
    solve: { six: go(1, 0), eight: go(2, 0), swap: go(2, 1) },
    film: { eight: film('80% of c'), swap: film('From the ship') },
  };
});
