// Six houses on the same ground. A finger moves the beat of the ground along the axis, and the peak of the curve over it reaches another house.
visual('engineering-shaking-beat', (stage) => {
  // The ground: nine waves near one beat with chosen starts, growing for 3 beats, 14 in all. A house is one mass on a spring that loses 5% of critical damping.
  const LOSS = 0.05, PARTS = [[0.8, 3.57], [0.85, 1.22], [0.9, 5.4], [0.95, 2.9], [1, 0.72], [1.05, 1.9], [1.1, 4.36], [1.15, 2.1], [1.2, 0.35]].map(([f, p], i) => [f, p, Math.exp(-(((i - 4) / 2.5) ** 2))]);
  const shake = (t) => Math.min(1, Math.max(0, t) / 3) * Math.min(1, Math.max(0, 14 - t) / 5) * PARTS.reduce((s, [f, p, w]) => s + w * Math.sin(TAU * f * t + p), 0);
  const PEAK = Math.max(...Array.from({ length: 560 }, (_, i) => Math.abs(shake(i / 40))));
  /** The largest push on a house whose swing takes [r] beats of the ground, as a multiple of that on the ground. Followed in small steps. */
  function most(r) {
    const w = TAU / r, h = Math.min(1 / 40, r / 30);
    let [x, v, top] = [0, 0, 0];
    for (let t = 0; t < 17; t += h) { v += (-shake(t) / PEAK - 2 * LOSS * w * v - w * w * x) * h; x += v * h; top = Math.max(top, Math.abs(w * w * x + 2 * LOSS * w * v)); }
    return top;
  }
  // The curve depends on this one ratio only, so it is worked out once and read from a list.
  const FROM = -1.75, STEP = 0.025, list = Array.from({ length: 141 }, (_, i) => most(10 ** (FROM + i * STEP)));
  const push = (T) => { const p = limit((Math.log10(T / beat) - FROM) / STEP, 0, 139.99), i = Math.floor(p); return list[i] + (list[i + 1] - list[i]) * (p - i); };

  // About a tenth of a second for each story. On rubber the house of 5 stories takes 2.5 s.
  const HOUSES = [[1, 14], [2, 24], [5, 44], [10, 66], [20, 92], [40, 122]], MIN = 0.1, MAX = 4;
  let beat = 0.2, rubber = 0, clock = 0;
  const own = (n) => (n === 5 && rubber ? 2.5 : n / 10);

  const svg = stage.svg(360, 326, 'A curve of the largest push on a house over the time of its swing, and below it six houses of different heights that sway on the same ground');
  const L = 34, R = 342, lx = (T) => L + Math.log10(T / MIN) / Math.log10(MAX / MIN) * (R - L), at = (x) => MIN * (MAX / MIN) ** ((x - L) / (R - L));
  const Y = (v) => 112 - v * 12.5, GROUND = 300;
  for (const v of [0, 2, 4, 6]) { svg.add('path', { d: `M${L - 8} ${Y(v)}H352`, class: v ? 'grid' : 'axis' }); svg.add('text', { x: L - 13, y: Y(v) + 5, class: 'end' }, String(v)); }
  svg.add('text', { x: 4, y: 14 }, 'push on a house ÷ push on the ground');
  for (const T of [0.1, 0.2, 0.5, 1, 2, 4]) { svg.add('path', { d: `M${lx(T)} ${Y(0)}v5`, class: 'f' }); svg.add('text', { x: lx(T) - (T === 4 ? 4 : 0), y: 146, class: 'middle' }, T === 4 ? '4 s' : String(T)); }
  const hump = svg.add('path', { class: 'e area' }), marks = HOUSES.map(() => svg.add('circle', { r: 4, class: 'dot' }));
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const earth = svg.add('path', { class: 'f heavy' }), bodies = HOUSES.map(() => svg.add('path', {})), feet = svg.add('path', { class: 'a heavy' });
  HOUSES.forEach(([n]) => svg.add('text', { x: lx(n / 10) - (n === 40 ? 2 : 0), y: 319, class: 'middle' }, String(n)));
  const hit = () => HOUSES.reduce((b, h) => (push(own(h[0])) > push(own(b[0])) ? h : b))[0];
  function draw() {
    let d = `M${L} ${Y(0)}`;
    for (let k = 0; k <= 90; k++) { const x = L + (R - L) * k / 90; d += `L${round(x, 1)} ${round(Y(push(at(x))), 1)}`; }
    svg.set(hump, { d: `${d}L${R} ${Y(0)}Z` });
    for (const e of grip) svg.set(e, { cx: lx(beat), cy: Y(0) });
    // At rest each house is drawn leaning as far as it is pushed at most. The beats are shown slower than they are.
    const w = TAU * clock / 1.2, g = stage.calm ? 0 : Math.sin(w) * 3, worst = hit();
    svg.set(earth, { d: `M${6 + g} ${GROUND}H${352 + g}` });
    HOUSES.forEach(([n, high], i) => {
      const a = push(own(n)), x = lx(n / 10) + g, lean = a * 2.5 * (stage.calm ? 1 : Math.sin(w - (own(n) > beat ? 2.6 : own(n) < beat * 0.8 ? 0.2 : 1.5))), base = GROUND - (n === 5 && rubber ? 9 : 2), slide = n === 5 && rubber ? -g : 0;
      const H = 11, q = (s, v) => `${round(x + slide + s * H + lean * v ** 1.4, 1)} ${round(base - v * high, 1)}`;
      svg.set(bodies[i], { d: `M${q(-1, 0)}L${q(-1, 0.5)}L${q(-1, 1)}L${q(1, 1)}L${q(1, 0.5)}L${q(1, 0)}Z`, class: n === worst && a > 1.5 ? 'c area bold' : 'f area' });
      svg.set(marks[i], { cx: lx(own(n)), cy: Y(a), class: n === worst && a > 1.5 ? 'c dot' : 'f dot' });
    });
    const fx = lx(0.5) + g;
    svg.set(feet, { d: `M${fx - 9} ${GROUND - 5}h6M${fx + 3} ${GROUND - 5}h6` });
    svg.show(feet, !!rubber);
  }
  const motion = stage.motion((s) => { clock = (clock + s) % 12; stage.update(); });
  stage.drawn(draw);
  stage.numbers(() => { const n = hit(); return `The ground's beat: [e:${say(beat, 2)} s] | Pushed hardest: [c:${n} ${n === 1 ? 'story' : 'stories'}], ${say(push(own(n)), 1)} times`; });
  const tune = (v) => { const near = [0.1, 0.2, 0.5, 1, 2, 4].find((T) => Math.abs(Math.log10(v / T)) < 0.03); beat = limit(near ?? round(v, v < 1 ? 2 : 1), MIN, MAX); };
  stage.handle({ at: () => [lx(beat), Y(0)], way: 'sideways', to: (x) => tune(at(limit(x, L, R))), axes: [{ label: 'Steps of the ground\'s beat, from short to long', min: 0, max: 32, step: 1, get: () => Math.round(32 * Math.log10(beat / MIN) / Math.log10(MAX / MIN)), set: (v) => tune(MIN * (MAX / MIN) ** (v / 32)), say: () => `${say(beat, 2)} seconds` }] });
  stage.choice({ label: 'The house of 5 stories', options: ['5: on ground', '5: on rubber'], get: () => rubber, set: (i) => { rubber = i; } });
  const put = (v, r) => () => { beat = v; rubber = r; stage.update(); };
  const close = (v) => !stage.held && Math.abs(Math.log10(beat / v)) < 0.07;
  return {
    checks: { ten: () => close(1), five: () => close(0.5) && !rubber, rubber: () => close(0.5) && !!rubber },
    solve: { ten: put(1, 0), five: put(0.5, 0), rubber: put(0.5, 1) },
    film: { ten: async (f) => { await f.set(0, 20); }, five: async (f) => { await f.set(0, 14); }, rubber: async (f) => { await f.set(1, 1); } },
  };
});
