// Light through a glass with particles in it: a finger makes them larger, and the amount of substance stays the same. What is scattered, and what gets through,
// is calculated after Mie for three colors, for drops of fat in water.
visual('chemistry-solution-light', (stage) => {
  const WAVES = [620, 545, 450], WATER = 1.333, FAT = 1.46, PART = 5e-5, LENGTH = 0.1;
  /** Mie's sums for a ball: how much light it takes out of the beam, for its size, and how much of it goes off to the side (90° and 15° around it). */
  function ball(x, m) {
    const count = Math.ceil(x + 4 * Math.cbrt(x) + 2), mx = m * x, start = Math.ceil(Math.max(count, mx)) + 15, D = Array(start + 1).fill(0), sides = [-0.26, 0, 0.26].map((mu) => ({ mu, p0: 0, p1: 1, s: [0, 0, 0, 0] }));
    for (let n = start; n > 0; n--) D[n - 1] = n / mx - 1 / (D[n] + n / mx);
    let a0 = Math.cos(x), a1 = Math.sin(x), c0 = -Math.sin(x), c1 = Math.cos(x), sum = 0;
    for (let n = 1; n <= count; n++) {
      const a2 = (2 * n - 1) / x * a1 - a0, c2 = (2 * n - 1) / x * c1 - c0;
      const part = (k) => { const u = k * a2 - a1, v = k * c2 - c1, s = u * u + v * v; return [u * u / s, u * v / s]; };
      const a = part(D[n] / m + n / x), b = part(m * D[n] + n / x), f = 2 * n + 1;
      sum += f * (a[0] + b[0]);
      for (const o of sides) {
        const t = n * o.mu * o.p1 - (n + 1) * o.p0, g = f / (n * (n + 1));
        for (const j of [0, 1]) { o.s[j] += g * (a[j] * o.p1 + b[j] * t); o.s[j + 2] += g * (a[j] * t + b[j] * o.p1); }
        [o.p0, o.p1] = [o.p1, ((2 * n + 1) * o.mu * o.p1 - (n + 1) * o.p0) / n];
      }
      [a0, a1, c0, c1] = [a1, a2, c1, c2];
    }
    return { out: 2 / (x * x) * sum, side: sides.reduce((all, o) => all + o.s.reduce((q, v) => q + v * v, 0) / 2, 0) / 3 };
  }
  const known = new Map();
  /** For drops of a diameter (nm): what a meter of the liquid takes out of each color, and what it sends to the side. The drops differ by up to a fifth, as real ones do. */
  function liquid(size) {
    if (!known.has(size)) {
      const sizes = [0.8, 0.9, 1, 1.1, 1.2];
      known.set(size, WAVES.map((w) => {
        const k = 2 * Math.PI * WATER / w * 1e9, all = { out: 0, side: 0 };
        for (const s of sizes) { const r = size * s / 2 * 1e-9, b = ball(k * r, FAT / WATER), many = PART / (4 / 3 * Math.PI * r ** 3) / sizes.length; all.out += many * Math.PI * r * r * b.out; all.side += many * b.side / (k * k); }
        return all;
      }));
    }
    return known.get(size);
  }
  let steps = 0; // tenths of a power of ten, from 1 nm
  const size = () => 10 ** (steps / 10), through = () => liquid(size()).map((l) => Math.exp(-l.out * LENGTH)), beam = () => liquid(size()).map((l) => l.side * LENGTH);
  const W = 360, H = 326, svg = stage.svg(W, H, 'A beam of light through a glass, and a particle whose size can be changed');
  // The room is dark in every theme, and the light has the colors that were calculated.
  const GX = 84, GW = 190, BY = 62, NIGHT = '#14161c', rgb = (l) => `rgb(${l.map((v) => Math.round(255 * limit(v, 0, 1) ** (1 / 2.2))).join(',')})`;
  svg.add('rect', { x: 4, y: 4, width: 352, height: 116, rx: 12, class: 'plain', style: `fill:${NIGHT}` });
  const id = `beam${Stage.count = (Stage.count ?? 0) + 1}`, shade = svg.add('linearGradient', { id }), STOPS = 12;
  const stops = Array.from({ length: STOPS + 1 }, (_, i) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'stop'); s.setAttribute('offset', i / STOPS); shade.append(s); return s; });
  const haze = svg.add('rect', { x: GX, y: 22, width: GW, height: 88, rx: 4, class: 'plain' });
  svg.add('rect', { x: GX, y: BY - 8, width: GW, height: 16, class: 'plain', style: `fill:url(#${id})` });
  svg.root.append(haze);
  svg.add('path', { d: `M${GX} 14V110H${GX + GW}V14`, style: 'stroke:#8b93a5;stroke-width:2' });
  svg.add('path', { d: `M14 ${BY - 15}h34l12 6v18l-12 6h-34Z`, style: 'fill:#5b6273;stroke:none' });
  svg.add('rect', { x: 58, y: BY - 8, width: 4, height: 16, style: 'fill:#fff;stroke:none' });
  const spot = svg.add('ellipse', { cx: 326, cy: BY, rx: 12, ry: 24, style: 'stroke:#8b93a5;stroke-width:1.5' });
  svg.add('text', { x: 326, y: 110, class: 'middle', style: 'fill:#c8cede;stroke:none' }, 'screen');
  // The particle: a quarter of it, in rings that are ten times as wide each.
  const OX = 22, OY = 300, R0 = 26, DECADE = 48, far = (nm) => R0 + DECADE * Math.log10(nm), arc = (r) => `M${OX} ${OY - r}A${r} ${r} 0 0 1 ${OX + r} ${OY}`, LAST = 31;
  const body = svg.add('path', { class: 'b area' }), GREEN = 545 / WATER; // in the water a wave is shorter than in air
  for (const [nm, text] of [[1, '1'], [10, '10'], [100, '100'], [1000, '1000 nm']]) {
    svg.add('path', { d: arc(far(nm)), class: 'f dashed' });
    svg.add('text', { x: OX + far(nm), y: OY + 18, class: nm === 1000 ? '' : 'middle', ...(nm === 1000 ? { x: OX + far(nm) - 14 } : {}) }, text);
  }
  const wave = svg.add('path', { d: arc(far(GREEN)), class: 'd' });
  svg.add('path', { d: `M${OX} ${OY - far(1300)}V${OY}H${OX + far(1300)}`, class: 'f' });
  svg.add('text', { x: 196, y: 152, class: 'd strong' }, 'a wave of green light');
  svg.add('path', { d: `M192 150L${OX + far(GREEN) * 0.64} ${OY - far(GREEN) * 0.768}`, class: 'd' });
  const halo = svg.add('circle', { r: 16, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  const what = svg.add('text', { x: 352, y: 196, class: 'strong end' }), many = svg.add('text', { x: 352, y: 216, class: 'end' });
  const EDGE = Math.PI / 5;
  function draw() {
    const s = liquid(size()), t = through(), depth = (k, part) => Math.exp(-s[k].out * LENGTH * part);
    const night = [0x14, 0x16, 0x1c].map((v) => (v / 255) ** 2.2), glow = s.map((l) => l.side * LENGTH * 9);
    stops.forEach((e, i) => e.setAttribute('style', `stop-color:${rgb(glow.map((g, k) => night[k] + g * depth(k, i / STOPS)))}`));
    // What has been scattered once is scattered again in a thick liquid, and lights up all of it.
    const lost = 1 - t.reduce((a, b) => a + b) / 3;
    svg.set(haze, { style: `fill:#fff;fill-opacity:${round(0.55 * limit((lost - 0.35) / 0.65, 0, 1) ** 2, 3)}` });
    svg.set(spot, { style: `stroke:#8b93a5;stroke-width:1.5;fill:${rgb(t)}` });
    const r = far(size());
    svg.set(body, { d: `M${OX} ${OY}V${OY - r}A${r} ${r} 0 0 1 ${OX + r} ${OY}Z` });
    for (const e of [halo, grip]) svg.set(e, { cx: OX + r * Math.cos(EDGE), cy: OY - r * Math.sin(EDGE) });
    svg.set(what, {}, `${say(size(), size() < 9.5 ? 1 : 0)} nm wide`);
    const fewer = 3 * steps / 10, two = (v) => say(Number(v.toPrecision(2)), 0);
    svg.set(many, {}, steps ? `≈ ${fewer < 2.95 ? two(10 ** fewer) : fewer < 5.95 ? `${two(10 ** (fewer - 3))} thousand` : `${two(10 ** (fewer - 6))} million`} joined` : 'single molecules');
  }
  stage.drawn(draw);
  const SIDE = 0.02, seen = () => beam().reduce((a, b) => a + b) / 3 * 9 >= SIDE, percent = (v) => (v < 0.005 ? '0%' : `${Math.round(v * 100)}%`);
  stage.numbers(() => { const [r, , b] = through(); return `gets through: [c:red ${percent(r)}], [a:blue ${percent(b)}] | beam from the side: **${seen() ? 'seen' : 'not seen'}**`; });
  const set = (v) => { steps = limit(Math.round(v), 0, LAST); };
  stage.handle({
    at: () => [OX + far(size()) * Math.cos(EDGE), OY - far(size()) * Math.sin(EDGE)], to: (x, y) => set((Math.hypot(x - OX, OY - y) - R0) / DECADE * 10),
    axes: [{ label: 'Width of the particles', min: 0, max: LAST, step: 1, get: () => steps, set, say: () => `${say(size(), 0)} nanometers` }],
  });
  const put = (v) => () => { steps = v; stage.update(); }, rest = (test) => () => !stage.held && test(through());
  return {
    checks: { seen: rest(([, g]) => seen() && g >= 0.75), orange: rest(([r, , b]) => r >= 0.33 && b <= r / 2), milk: rest((t) => t.every((v) => v < 0.05)) },
    solve: { seen: put(19), orange: put(22), milk: put(30) },
  };
});
