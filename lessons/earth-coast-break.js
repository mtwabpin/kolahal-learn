// Why waves break: a cut through the sea and its sloping ground. Each wave keeps its period, so it gets shorter where the water is shallow and slows it, and higher, as
// its energy is pressed together. It breaks where it is too high for the depth. The finger raises a sandbar, and the sea sends higher waves with a slider.
visual('earth-coast-break', (stage) => {
  const W = 360, H = 262, PX = 1.2, UP = 14, SEA = 76, SHORE = 260, G = 9.81, T = 7, BREAKS = 0.78, BAR = 150, STEP = 1; // PX units are 1 m along, UP units 1 m up; SHORE in m
  let high = 0.8, bar = 0, phase = 0;

  // ---- The numbers ----
  const plain = (x) => (SHORE - x) * 10 / SHORE; // the depth without a bar, in m: 10 m at the left edge. Negative on the beach
  const depth = (x) => plain(x) - bar * Math.exp(-(((x - BAR) / 17) ** 2));
  /** The wave number k at a depth, from ω² = g k tanh(k d). */
  function number(d) {
    const w2 = (TAU / T) ** 2 / G;
    let k = w2 / Math.sqrt(Math.tanh(w2 * d));
    for (let i = 0; i < 6; i++) { const t = Math.tanh(k * d), f = k * t - w2; k -= f / (t + k * d * (1 - t * t)); }
    return k;
  }
  /** How fast the energy goes: c_g. */
  const speed = (d) => { const k = number(d), kd = 2 * k * d; return TAU / T / k * (kd > 30 ? 0.5 : 0.5 * (1 + kd / Math.sinh(kd))); };
  /** The height of the waves and how far they are in their turn, for each meter from the sea to the beach. */
  function waves() {
    const list = [];
    let energy = high ** 2 * speed(depth(0)), turn = 0;
    for (let x = 0; x < SHORE; x += STEP) {
      const d = depth(x);
      if (d < 0.12) break;
      const c = speed(d);
      let h = Math.sqrt(energy / c);
      const broken = h > BREAKS * d;
      if (broken) { h = BREAKS * d; energy = h * h * c; }
      turn += number(d) * STEP;
      list.push({ x, d, h, broken, turn });
    }
    return list;
  }
  const first = (list = waves()) => list.find((p) => p.broken);
  /** How high they still are between the bar and the beach. */
  const behind = (list = waves()) => Math.max(...list.filter((p) => p.x > BAR + 30).map((p) => p.h));

  // ---- The drawing ----
  const X = (m) => m * PX, Y = (d) => SEA + d * UP;
  const svg = stage.svg(W, H, 'A cut through the sea and its ground, which rises to a beach at the right. Waves come from the left and break');
  const water = svg.add('path', { class: 'a area plain' }), line = svg.add('path', { class: 'a bold' }), foam = svg.group(), ground = svg.add('path', { style: 'fill:color-mix(in srgb, var(--warn) 32%, var(--card));stroke:var(--warn);stroke-width:2' });
  const mark = svg.arrow('c bold'), word = svg.add('text', { class: 'c strong middle', y: 20 }, 'breaks');
  const deep = svg.add('path', { class: 'c dashed' });
  svg.add('path', { class: 'a', d: 'M10 18H46M39 12l7 6l-7 6' });
  svg.add('text', { x: 52, y: 22 }, 'waves');
  svg.add('text', { x: 350, y: 30, class: 'end' }, 'beach');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e' }), name = svg.add('text', { class: 'middle' }, 'sandbar');
  const hold = () => [X(BAR), Y(depth(BAR)) + 1];
  function draw() {
    const list = waves(), points = [], crests = [];
    for (const p of list) {
      // A low wave in deep water is a sine. In shallow water its crest gets narrow and its trough long, and just before it breaks its front is the steeper side.
      const steep = limit(p.h / p.d / BREAKS, 0, 1), a = p.turn - phase, s = a + 0.75 * steep ** 2 * Math.sin(a), power = 1 + 4 * steep, up = ((1 + Math.cos(s)) / 2) ** power;
      const mean = power < 1.05 ? 0.5 : 1 / (1 + 1.45 * (power - 0.3) ** 0.62);
      points.push([X(p.x), SEA - p.h * UP * (up - mean)]);
      const turns = Math.floor((a + 0.35) / TAU);
      if (crests.length && crests.at(-1).turns !== turns) crests.at(-1).end = true;
      if (!crests.length || crests.at(-1).end) crests.push({ turns, top: 1e9 });
      const c = crests.at(-1);
      if (points.at(-1)[1] < c.top) Object.assign(c, { top: points.at(-1)[1], at: points.at(-1), p });
    }
    const edge = X(SHORE), d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
    svg.set(line, { d: `${d}L${edge + 3} ${SEA}` });
    let g = '';
    for (let x = 0; x <= 300; x += 4) g += `${x ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(depth(x)).toFixed(1)}`;
    svg.set(ground, { d: `${g}L${W} ${H}L0 ${H}Z` });
    svg.set(water, { d: `${d}L${edge} ${SEA}${g.replace(/^M/, 'L').split('L').filter(Boolean).slice(0, 66).reverse().map((p) => `L${p}`).join('')}Z` });
    foam.clear();
    for (const c of crests) {
      if (!c.p?.broken) continue;
      const size = limit(c.p.h * UP * 0.2, 1.6, 5);
      for (let k = 0; k < 7; k++) foam.add('circle', { cx: c.at[0] + 3 + ((k * 5) % 7 - 3) * size * 0.55, cy: c.at[1] + 1 + (k % 3) * size * 0.8, r: size * (0.65 + (k % 2) * 0.3), style: 'fill:var(--card);stroke:var(--info);stroke-width:1' });
    }
    const f = first(list);
    if (f) {
      const x = X(f.x);
      mark.to(x, 25, x, SEA - f.h * UP * 0.75 - 5, 9);
      svg.set(word, { x: limit(x, 122, 300) });
      svg.set(deep, { d: `M${x} ${SEA}V${Y(f.d)}` });
    }
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 4} ${y - 19}l4 -5l4 5M${x - 4} ${y + 19}l4 5l4 -5` });
    svg.set(name, { x, y: y + 42 });
  }
  stage.drawn(draw);
  stage.numbers(() => { const list = waves(), f = first(list); return `break **${say(f.h, 1)} m** high in **${say(f.d, 1)} m** of water | near the beach: **${say(behind(list), 1)} m** high`; });
  const MOST = 4;
  stage.handle({
    at: hold, way: 'upright', to: (x, y) => { bar = limit(snap(plain(BAR) - (y - 1 - SEA) / UP, 0.1), 0, MOST); },
    axes: [{ label: 'Height of the sandbar', min: 0, max: MOST, step: 0.1, get: () => bar, set: (v) => { bar = v; }, say: (v) => `${say(v, 1)} m, ${say(plain(BAR) - v, 1)} m under the water` }],
  });
  stage.slider({ label: 'Waves out at sea', color: 'a', min: 0.4, max: 3, step: 0.1, get: () => high, set: (v) => { high = v; }, say: (v) => `${say(v, 1)} m high` });
  stage.motion((s) => { phase = (phase + s * TAU / T * 1.6) % TAU; draw(); });
  const put = (h, b) => () => { high = h; bar = b; stage.update(); };
  const over = () => Math.abs(first().x - BAR) < 26;
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { far: still(() => round(first().d, 1) >= 2.5), bar: still(() => high <= 1 && over()), calm: still(() => high >= 2 && over() && round(behind(), 1) <= 0.8) },
    solve: { far: put(2.4, 0), bar: put(0.8, 3.3), calm: put(2.2, 3.8) },
  };
});
