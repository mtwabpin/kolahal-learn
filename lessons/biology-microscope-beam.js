// Why electrons show more: a microscope of the scanning kind moves a spot over a thin slice and notes how much is under it. A spot made of light is about half
// a wavelength wide, one made of electrons far smaller. What is recorded is the slice, smoothed by the shape of the spot, column by column.
visual('biology-microscope-beam', (stage) => {
  // In nanometers. wave: its wavelength. wide: the spot at half of its height: 0.51 λ / NA for light (NA 1.4, and 1.25 in ultraviolet); for electrons what good lenses reach.
  const BEAMS = [{ name: 'Green', wave: 550, wide: 200, about: 200, raised: 2.6 }, { name: 'Ultraviolet', wave: 250, wide: 102, about: 100, raised: 1.7 }, { name: 'Electrons', wave: 0.0037, wide: 1, about: 1, raised: 1 }];
  const K = 0.5, W = 360, H = 292, L = 10, R = 350, WAVE = 28, TOP = [58, 184], TALL = 92, MID = TOP[0] + TALL / 2;
  let beam = 0;
  const at = [150, 0, 0], far = [150, 0, 0]; // where each spot is, and how far its picture goes, in nm from the left
  const now = () => BEAMS[beam];

  const svg = stage.svg(W, H, 'A wave, a thin slice of a cell with viruses, a spot that is moved over it, and the picture that is recorded');
  const wave = svg.add('path', { class: 'e bold' }), waveName = svg.add('text', { x: L, y: 13, class: 'e' });
  const clips = TOP.map((y, i) => { const c = svg.add('clipPath', { id: `micro-beam${i}` }), r = svg.add('rect', { x: L, y, width: R - L, height: TALL, rx: 4 }); c.append(r); return r; });
  for (const y of TOP) svg.add('rect', { x: L, y, width: R - L, height: TALL, rx: 4, class: 'f', style: 'fill:color-mix(in srgb, var(--warn) 6%, var(--card))' });
  svg.add('text', { x: L, y: TOP[0] - 6 }, 'a thin slice: the edge of a cell');
  svg.add('text', { x: L, y: TOP[1] - 8 }, 'what is recorded');
  const blur = svg.add('filter', { id: 'micro-spot', filterUnits: 'userSpaceOnUse', x: -140, y: -140, width: 640, height: 600 }), soft = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  const more = document.createElementNS(SVG, 'feComponentTransfer'), raise = document.createElementNS(SVG, 'feFuncA');
  raise.setAttribute('type', 'linear');
  more.append(raise);
  blur.append(soft, more);

  /** The slice: three viruses of 100 nm, grains of 25 nm that make proteins, and a membrane of 8 nm, which is two dark lines. Places in nm. */
  function slice(g) {
    const ink = 'fill:var(--text);stroke:none', line = (w) => `fill:none;stroke:var(--text);stroke-width:${w * K}`, x = (v) => L + v * K;
    for (const [a, b] of [[262, 62], [396, 52], [540, 74]]) {
      const cx = x(a), cy = b * K;
      for (let n = 0; n < 22; n++) { const t = n / 22 * TAU; g.add('path', { d: `M${round(cx + 41 * K * Math.cos(t), 2)} ${round(cy + 41 * K * Math.sin(t), 2)}L${round(cx + 50 * K * Math.cos(t), 2)} ${round(cy + 50 * K * Math.sin(t), 2)}`, style: line(4) }); }
      g.add('circle', { cx, cy, r: 38 * K, style: `${line(6)};fill:var(--text);fill-opacity:.18` });
      for (const [p, q] of [[-12, -14], [10, -16], [20, 4], [4, 18], [-18, 8], [0, 0]]) g.add('circle', { cx: cx + p * K, cy: cy + q * K, r: 6 * K, style: ink });
    }
    const wavy = (up) => `M${L - 4} ${(132 + up) * K}C${x(150)} ${(112 + up) * K} ${x(220)} ${(140 + up) * K} ${x(350)} ${(134 + up) * K}S${x(560)} ${(150 + up) * K} ${R + 4} ${(128 + up) * K}`;
    for (const up of [-3.5, 3.5]) g.add('path', { d: wavy(up), style: line(3) });
    for (const [a, b] of [[40, 168], [84, 160], [120, 172], [205, 166], [300, 170], [338, 162], [430, 172], [505, 176], [560, 168], [640, 172]]) for (const [p, q, r] of [[0, 0, 9], [0, -9, 7]]) g.add('circle', { cx: x(a + p), cy: (b + q) * K, r: r * K, style: ink });
  }
  slice(svg.group({ 'clip-path': 'url(#micro-beam0)' }).group({ transform: `translate(0 ${TOP[0]})` }));
  const recorded = svg.group({ 'clip-path': 'url(#micro-beam1)' }).group({ filter: 'url(#micro-spot)' });
  slice(recorded.group({ transform: `translate(0 ${TOP[1]})` }));
  const spot = svg.group({ 'clip-path': 'url(#micro-beam0)' }).add('circle', { cy: MID, class: 'e area', style: 'fill-opacity:.35' }), stem = svg.add('path', { class: 'e dashed' });
  const halo = svg.add('circle', { cy: MID, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: MID, r: 8, class: 'e grip', style: 'fill-opacity:.55' });

  const X = (v) => L + v * K, END = (R - L) / K;
  function draw() {
    const b = now(), x = X(at[beam]), long = b.wave * K;
    let d = `M${L} ${WAVE}`;
    if (long > 20) for (let v = L; v <= R; v += 5) d += `L${v} ${round(WAVE - 9 * Math.sin((v - L) / long * TAU), 1)}`;
    else d += `H${R}`;
    svg.set(wave, { d });
    svg.set(waveName, {}, beam === 2 ? 'the wave: 0.0037 nm, too fine to draw' : `the wave, to scale: ${b.wave} nm`);
    svg.set(clips[1], { width: Math.max(far[beam] * K, 0) });
    soft.setAttribute('stdDeviation', round(b.wide / 2.355 * K, 2));
    raise.setAttribute('slope', b.raised); // the contrast, as a camera raises it
    svg.set(spot, { cx: x, r: Math.max(b.wide / 2 * K, 1) });
    svg.set(stem, { d: `M${x} ${MID + 15}V${TOP[0] + TALL}M${x} ${TOP[1]}V${TOP[1] + TALL}` });
    for (const g of [halo, grip]) svg.set(g, { cx: x });
  }
  stage.drawn(draw);
  stage.numbers(() => `One wave **${now().wave} nm** | [e:spot] about **${now().about} nm** wide`);
  const put = (v) => { at[beam] = limit(snap(v, 10), 0, END); far[beam] = Math.max(far[beam], at[beam]); };
  stage.handle({ at: () => [X(at[beam]), MID], way: 'sideways', to: (x) => put((x - L) / K), axes: [{ label: 'The spot, in nanometers from the left', min: 0, max: END, step: 10, get: () => at[beam], set: put, say: (v) => `${v} nanometers` }] });
  stage.choice({ label: 'What the spot is made of', options: BEAMS.map((b) => b.name), get: () => beam, set: (i) => { beam = i; } });
  const done = (i) => () => !stage.held && beam === i && far[i] >= END - 20, go = (i) => () => { beam = i; put(END); stage.update(); };
  return { checks: { light: done(0), violet: done(1), electrons: done(2) }, solve: { light: go(0), violet: go(1), electrons: go(2) } };
});
