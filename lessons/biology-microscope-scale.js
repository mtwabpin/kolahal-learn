// How large is it really? A finger lays the scale bar of a picture along a thing, again and again. Another pulls the picture larger or smaller: the bar goes
// with it, and the printed "250×" doesn't.
visual('biology-microscope-scale', (stage) => {
  // 1 unit of the drawing is taken as 0.2 mm of a printed page. k: units for 1 µm at the printed size. from, long: where the thing begins, and how long it is, in µm.
  const MM = 0.2, WIDE = 330, TALL = 206, ROW = 132;
  const KINDS = [
    { name: 'Paramecium', k: 1.25, bar: 50, from: 28, long: 200, start: 60, step: 5 },
    { name: 'Onion', k: 0.5, bar: 100, from: 90, long: 350, start: 100, step: 10 },
    { name: 'Red cells', k: 20, bar: 5, from: 4.5, long: 7.5, start: 2.5, step: 0.25 },
  ];
  let kind = 0, size = 1;
  const measured = KINDS.map((k) => k.start), now = () => KINDS[kind], printed = (k) => Math.round(k.k * 1000 * MM), most = (k) => 276 / k.k - k.from;

  const W = 360, H = 262, X0 = 8, Y0 = 8;
  const svg = stage.svg(W, H, 'A picture from a microscope with a scale bar, and a strip made of such bars laid along the thing');
  const frame = svg.add('rect', { x: X0, y: Y0, rx: 3, class: 'f', style: 'fill:color-mix(in srgb, var(--warn) 7%, var(--card))' });
  const clip = svg.add('clipPath', { id: 'micro-frame' }), cut = svg.add('rect', { x: X0, y: Y0 });
  clip.append(cut);
  const photo = svg.group({ 'clip-path': 'url(#micro-frame)' }).group(), pictures = KINDS.map(() => photo.group());

  // ---- The three pictures, at the printed size ----
  {
    const g = pictures[0], L = 250, x = 35, y = 78, p = (a, b) => `${round(x + a * L, 1)} ${round(y + b * L, 1)}`;
    g.add('path', { d: `M${p(0, 0.01)}C${p(0.02, -0.17)} ${p(0.3, -0.2)} ${p(0.56, -0.17)}C${p(0.8, -0.15)} ${p(0.98, -0.09)} ${p(1, 0.03)}C${p(0.95, 0.13)} ${p(0.8, 0.09)} ${p(0.66, 0.13)}C${p(0.45, 0.2)} ${p(0.11, 0.21)} ${p(0, 0.01)}Z`, class: 'd area bold' });
    let hairs = '';
    for (let n = 0; n < 60; n++) { const a = n / 60 * TAU, c = Math.cos(a), s = Math.sin(a), e = 0.17 * s * (s > 0 && c > 0.1 ? 0.85 : 1); hairs += `M${p(0.5 + 0.49 * c, 0.01 + e)}L${p(0.5 + 0.525 * c - 0.012, 0.01 + e * 1.22)}`; }
    g.add('path', { d: hairs, class: 'd' });
    g.add('path', { d: `M${p(0.7, 0.115)}Q${p(0.62, 0.02)} ${p(0.52, 0.06)}`, class: 'd bold' });
    g.add('ellipse', { cx: x + 0.45 * L, cy: y - 0.03 * L, rx: 30, ry: 16, class: 'd solid plain', style: 'fill-opacity:.8' });
    for (const a of [0.15, 0.83]) { let star = ''; for (let n = 0; n < 8; n++) star += `M${p(a + 0.012 * Math.cos(n * TAU / 8), 0.012 * Math.sin(n * TAU / 8))}L${p(a + 0.045 * Math.cos(n * TAU / 8), 0.045 * Math.sin(n * TAU / 8))}`; g.add('path', { d: star, class: 'd bold' }); }
    for (const [a, b, r] of [[0.27, 0.06, 7], [0.33, -0.09, 6], [0.62, -0.08, 7], [0.25, -0.05, 5]]) g.add('circle', { cx: x + a * L, cy: y + b * L, r, class: 'b solid plain', style: 'fill-opacity:.7' });
  }
  {
    // Bricks of cells. The one that is measured begins at 90 µm and is 350 µm long.
    const g = pictures[1], k = KINDS[1].k;
    const row = (y, high, ends, here) => ends.slice(1).forEach((e, i) => {
      const [a, b] = [ends[i] * k, e * k];
      g.add('path', { d: `M${a + 5} ${y}H${b - 6}L${b - 1} ${y + high / 2}L${b - 6} ${y + high - 2}H${a + 5}L${a + 1} ${y + high / 2}Z`, class: `a ${i === here ? 'area bold' : ''}`, style: i === here ? '' : 'stroke-opacity:.6' });
      g.add('ellipse', { cx: a + (b - a) * (i % 2 ? 0.3 : 0.62), cy: y + high * 0.5, rx: 7, ry: 5, class: 'a solid plain' });
    });
    row(-12, 40, [-40, 210, 520, 700]);
    row(29, 42, [-120, 60, 330, 640, 800]);
    row(72, 46, [-200, 90, 440, 720], 1);
    row(119, 42, [-60, 200, 520, 690]);
    row(162, 44, [-120, 130, 400, 700]);
  }
  {
    const g = pictures[2], r = 75;
    for (const [x, y] of [[165, 76], [12, 20], [318, 40], [20, 196], [255, 226]]) {
      g.add('circle', { cx: x, cy: y, r, class: 'c area bold' });
      g.add('circle', { cx: x, cy: y, r: r * 0.52, class: 'plain', style: 'fill:var(--card);fill-opacity:.5' });
      g.add('circle', { cx: x, cy: y, r: r * 0.36, class: 'plain', style: 'fill:var(--card);fill-opacity:.5' });
    }
  }
  const barPlate = svg.add('rect', { class: 'plain', rx: 4, style: 'fill:var(--card);fill-opacity:.85' }), bar = svg.add('path', { class: 'e', style: 'stroke-width:5;stroke-linecap:butt' }), barName = svg.add('text', { class: 'e strong middle' });
  const strip = svg.group(), caption = svg.add('text', { x: X0 });
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const corner = [svg.add('circle', { r: 14, class: 'f halo' }), svg.add('circle', { r: 8, class: 'f grip' })];

  const line = () => X0 + now().from * now().k * size, end = () => [line() + measured[kind] * now().k * size, Y0 + ROW * size], foot = () => [X0 + WIDE * size + 4, Y0 + TALL * size + 4];
  function draw() {
    const k = now(), one = k.bar * k.k * size, [x, y] = end();
    for (const f of [frame, cut]) svg.set(f, { width: WIDE * size, height: TALL * size });
    svg.set(photo.root, { transform: `translate(${X0} ${Y0}) scale(${round(size, 3)})` });
    pictures.forEach((p, i) => svg.show(p, i === kind));
    // The scale bar at the lower left: part of the picture, and as large as it.
    const bx = X0 + 12, by = Y0 + TALL * size - 11;
    svg.set(bar, { d: `M${bx} ${by}h${round(one, 1)}` });
    svg.set(barName, { x: bx + one / 2, y: by - 9 }, `${k.bar} µm`);
    svg.set(barPlate, { x: bx - 5, y: by - 24, width: one + 10, height: 31 });
    strip.clear();
    strip.add('path', { d: `M${line()} ${y - 12}V${y + 8}`, class: 'e' });
    for (let n = 0; n * k.bar < measured[kind] - 1e-6; n++) {
      const a = line() + n * one, b = Math.min(a + one, x);
      strip.add('rect', { x: a, y: y - 5, width: b - a, height: 10, class: 'e', style: `fill:${n % 2 ? 'var(--card)' : 'var(--c)'}` });
    }
    svg.set(grip[0], { cx: x, cy: y });
    svg.set(grip[1], { cx: x, cy: y });
    const [fx, fy] = foot();
    for (const c of corner) svg.set(c, { cx: fx, cy: fy });
    svg.set(caption, { y: Y0 + TALL * size + 22 }, `Printed below it: ${printed(k)}×`);
  }
  stage.drawn(draw);
  stage.numbers(() => { const k = now(), v = measured[kind]; return `[e:Strip] ${say(v / k.bar, 2)} × ${k.bar} µm = **${say(v)} µm** | this picture is now **${say(printed(k) * size, 0)}×**`; });
  const measure = (v) => { const k = now(); measured[kind] = limit(snap(v, k.step), k.step * 2, snap(most(k), k.step)); }, scale = (v) => { size = limit(snap(v, 0.02), 0.6, 1); };
  stage.handle({
    at: end, to: (x) => measure((x - line()) / now().k / size), way: 'sideways',
    axes: [{ label: 'The end of the strip, in steps', min: 2, max: 50, step: 1, get: () => measured[kind] / now().step, set: (v) => measure(v * now().step), say: () => `${say(measured[kind])} micrometers` }],
  });
  stage.handle({ at: foot, to: (x, y) => scale(((x - 4 - X0) / WIDE + (y - 4 - Y0) / TALL) / 2), axes: [{ label: 'The size of the picture', min: 0.6, max: 1, step: 0.02, get: () => size, set: scale, say: (v) => `${round(v * 100)}%` }] });
  stage.choice({ label: 'Which picture', options: KINDS.map((k) => k.name), get: () => kind, set: (i) => { kind = i; } });
  const fits = (i) => !stage.held && kind === i && Math.abs(measured[i] - KINDS[i].long) <= KINDS[i].step + 1e-6, go = (i, s) => () => { [kind, size] = [i, s ?? size]; measured[i] = KINDS[i].long; stage.update(); };
  return { checks: { whole: () => fits(0), small: () => fits(0) && size <= 0.66, red: () => fits(2) }, solve: { whole: go(0, 1), small: go(0, 0.6), red: go(2) } };
});
