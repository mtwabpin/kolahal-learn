// What a glacier leaves lying. The ice always flows down the valley and carries stones to its front, like a belt, also while the front stands still or goes back. Where the
// front stands for long, they pile up. The finger moves the front, a button lets it stand for 100 years. Where the front comes again it pushes together what lay there.
visual('earth-ice-moraine', (stage) => {
  const W = 360, H = 276, STEP = 2, COLS = W / STEP + 1, KM = 1 / 30, LEFT = 150, RIGHT = 322, BRINGS = 110, TILT = 0.62, TALL = 32; // BRINGS: units² of stones in 100 years; TILT: how steep a heap lies
  let front = 190, heap = 0, till, stones, stood = 0, two = false, clock = 0, last = 0;

  // ---- The numbers ----
  /** The rock under everything: steep at the left, nearly flat at the right. */
  const bed = (x) => 236 - 168 * Math.exp(-x / 62) - (W - x) * 0.085 + 8;
  const ice = (x) => (x >= front ? 0 : 74 * Math.sqrt((front - x) / 200) * (1 - 0.6 * Math.exp(-x / 55)));
  const high = (v = heap) => Math.min(TALL, Math.sqrt(v * TILT)); // of a heap with two even sides
  /** How high the heap at the front is at x. Its back leans on the ice. */
  const pile = (x) => { const h = high(), w = h / TILT; return h ? Math.max(0, h - Math.abs(x - front - w * 0.55) * TILT) : 0; };
  const loose = (x) => (till[Math.round(x / STEP)] ?? 0) + pile(x);
  /** The ridges that one can see: places where the loose ground stands high over what is around. */
  function ridges() {
    const all = Array.from({ length: COLS }, (_, i) => loose(i * STEP)), out = [];
    for (let i = 1; i < COLS - 1; i++) if (all[i] >= 9 && all[i] > all[i - 1] && all[i] >= all[i + 1] && !out.some((x) => Math.abs(x - i * STEP) < 20)) out.push(i * STEP);
    return out;
  }
  function go(to) {
    to = limit(Math.round(to / STEP) * STEP, LEFT, RIGHT);
    if (to === front) return;
    stood = 0;
    while (front > to) {
      // Back: the heap stays where it is, and the ground that comes free is strewn with stones.
      if (heap > 0) { for (let i = 0; i < COLS; i++) till[i] += pile(i * STEP); heap = 0; }
      front -= STEP;
      const i = front / STEP;
      till[i] = Math.max(till[i], 1.2);
      if (Math.abs(front - last) >= 24) { stones.push({ x: front + 6, red: stones.length % 2 === 0 }); last = front; }
    }
    while (front < to) {
      // Forward: the front pushes what lies there ahead of it.
      front += STEP;
      const i = front / STEP;
      for (let k = Math.max(0, i - 3); k <= i; k++) { heap += till[k] * STEP; till[k] = 0; }
      stones = stones.filter((s) => s.x > front);
      last = front;
    }
    if (ridges().length >= 2) two = true;
  }
  function stand() { heap = Math.min(heap + BRINGS, TALL ** 2 / TILT); stood += 100; if (ridges().length >= 2) two = true; }
  function clear() { front = 190; last = 190; heap = 0; till = new Float64Array(COLS); stones = []; stood = 0; two = false; }
  clear();

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A valley cut lengthwise, with a glacier that comes down from the left, and the stones that it carries and leaves');
  const lake = svg.add('path', { style: 'fill:color-mix(in srgb, var(--info) 55%, var(--card));stroke:none' });
  const body = svg.add('path', { style: 'fill:color-mix(in srgb, var(--info) 20%, var(--card));stroke:var(--info);stroke-width:2' });
  const rubble = svg.add('path', { style: 'fill:color-mix(in srgb, var(--warn) 50%, var(--card));stroke:var(--warn);stroke-width:1.5;stroke-linejoin:round' });
  const line = (f, from, to) => { let d = ''; for (let x = from; x <= to; x += STEP * 2) d += `${d ? 'L' : 'M'}${x} ${f(x).toFixed(1)}`; return d; };
  svg.add('path', { d: `${line(bed, 0, W)}L${W} ${H}L0 ${H}Z`, style: 'fill:color-mix(in srgb, var(--muted) 38%, var(--card));stroke:var(--muted);stroke-width:2' });
  /** The same way back along the rock. */
  const back = (from, to) => line(bed, from, to).slice(1).split('L').reverse().map((p) => `L${p}`).join('');
  const RED = [34, 66];
  svg.add('path', { d: `${line(bed, ...RED)}L${RED[1] - 6} ${bed(RED[1]) + 34}L${RED[0] - 4} ${bed(RED[0]) + 44}Z`, style: 'fill:color-mix(in srgb, var(--bad) 60%, var(--card));stroke:var(--bad);stroke-width:1.5' });
  svg.add('text', { x: 26, y: 226, class: 'c' }, 'red rock');
  const left = svg.group(), inside = svg.group(), flow = [0.3, 0.62].map(() => svg.arrow('a bold'));
  svg.add('text', { class: 'a strong', x: 92, y: 66 }, 'ice');
  const water = svg.add('text', { class: 'a middle' }, 'lake'), ridge = svg.add('text', { class: 'b strong middle' }, 'ridge');
  // The stones in the ice: where each begins, how high over the ground it travels, and which are of the red rock.
  const BELT = Array.from({ length: 15 }, (_, i) => ({ red: i % 3 === 0, from: i % 3 === 0 ? 48 : 12 + (i * 17) % 40, over: i % 3 === 0 ? 0.1 + 0.05 * (i % 4) : 0.15 + ((i * 7) % 10) * 0.06, at: (i * 0.618) % 1 }));
  const dots = BELT.map(({ red }) => inside.add('path', { d: 'M-4 1L-2 -3.5L2.5 -3L4 1.5L0 4Z', class: red ? 'c solid' : 'f solid', style: 'stroke:var(--card);stroke-width:1' }));
  const stem = svg.add('path', { class: 'e' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e' });
  const hold = () => [front, 254];
  function draw() {
    const ground = (x) => bed(x) - loose(x), from = front - 6;
    svg.set(body, { d: `${line((x) => bed(x) - ice(x), 0, front - 2)}L${front} ${bed(front).toFixed(1)}${back(0, front)}Z` });
    // Back along the rock, so that only what is loose is filled.
    svg.set(rubble, { d: `${line((x) => (x >= from ? ground(x) : bed(x)), Math.max(0, front - 8), W)}${back(Math.max(0, front - 8), W)}Z` });
    // Water stands behind a ridge, as high as the lowest way out.
    let level = 1e9, wet = '', pool = '', best = [0, 0], start = null;
    for (let x = W; x >= front; x -= STEP) {
      const g = ground(x), under = g - Math.min(level, g);
      level = Math.min(level, g);
      if (under > 1) { if (start === null) start = [x, level]; pool += `M${x + 1} ${g.toFixed(1)}V${level.toFixed(1)}H${x - 1}V${g.toFixed(1)}Z`; }
      if ((under <= 1 || x <= front + 1) && start) { const wide = start[0] - x; if (wide > 16) wet += pool; pool = ''; if (wide > best[1]) best = [(start[0] + x) / 2, wide, start[1]]; start = null; }
    }
    svg.set(lake, { d: wet });
    svg.show(water, best[1] > 34);
    if (best[1] > 34) svg.set(water, { x: best[0], y: best[2] - 7 });
    const peaks = ridges().filter((x) => x > front + 2), peak = peaks.at(-1);
    svg.show(ridge, peak !== undefined);
    if (peak !== undefined) svg.set(ridge, { x: limit(peak, 30, 334), y: ground(peak) - 22 });
    left.clear();
    for (const { x, red } of stones) left.add('path', { transform: `translate(${x} ${(ground(x) - 3).toFixed(1)}) scale(1.5)`, d: 'M-4 1L-2 -3.5L2.5 -3L4 1.5L0 4Z', class: red ? 'c solid' : 'f solid', style: 'stroke:var(--card);stroke-width:1' });
    BELT.forEach((s, i) => { const k = (s.at + clock) % 1, x = s.from + (front - 3 - s.from) * k, y = bed(x) - ice(x) * limit(s.over + 0.25 * k * k, 0, 0.92) - 2; svg.set(dots[i], { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }); });
    flow.forEach((a, i) => { const x = front * (0.42 + i * 0.27), y = (v) => bed(v) - ice(v) * 0.55; a.to(x, y(x), x + 30, y(x + 30), 9); });
    const [x, y] = hold();
    svg.set(stem, { d: `M${x} ${bed(front)}V${y - 9}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 19} ${y - 4}l-5 4l5 4M${x + 19} ${y - 4}l5 4l-5 4` });
  }
  stage.drawn(draw);
  stage.numbers(() => `front: **${say(front * KM, 1)} km** down the valley | here for **${stood} years** | ridges: **${ridges().length}**`);
  stage.handle({
    at: hold, way: 'sideways', to: (x) => go(x),
    axes: [{ label: 'Where the front of the ice is', min: LEFT, max: RIGHT, step: 2, get: () => front, set: go, say: (v) => `${say(v * KM, 1)} km down the valley` }],
  });
  stage.buttons([['Stand for 100 years', stand], ['Start again', clear]]);
  stage.motion((s) => { clock = (clock + s * 0.07) % 1; draw(); });
  const move = (to, n) => () => { go(to); for (let i = 0; i < n; i++) stand(); stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { ridge: still(() => front >= 270 && high() >= 13), second: still(() => ridges().length >= 2), over: still(() => two && ridges().length === 1 && front >= 270) },
    solve: { ridge: move(280, 3), second: move(206, 3), over: move(304, 0) },
    film: {
      ridge: async (film) => { await film.set(0, 280); for (let i = 0; i < 3; i++) await film.press('Stand for 100 years', 0.3); },
      second: async (film) => { await film.set(0, 206); for (let i = 0; i < 3; i++) await film.press('Stand for 100 years', 0.3); },
      over: async (film) => { if (!two) { await film.set(0, 206); for (let i = 0; i < 2; i++) await film.press('Stand for 100 years', 0.3); } await film.set(0, 304); },
    },
  };
});
