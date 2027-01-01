// Everything moves apart: the finger pulls one galaxy away, and all the others go along, as the space between them stretches. A
// tap on any galaxy makes it the home from which it is seen.
visual('physics-space-stretch', (stage) => {
  // The galaxies, in millions of light-years from the left and from the top, as they were.
  const ALL = [[178, 112], [218, 142], [122, 96], [150, 160], [206, 60], [262, 78], [84, 146], [142, 50], [274, 140], [84, 70], [212, 182], [104, 184]];
  const MOST = 1.55, SPEED = 22; // km/s for each million light-years, today
  let home = 0, stretch = 1.1;
  const pulled = () => (home === 8 ? 5 : 8), MARK = 9; // MARK: the galaxy that is called A
  const apart = (i, k = home) => Math.hypot(ALL[i][0] - ALL[k][0], ALL[i][1] - ALL[k][1]);
  const farthest = () => ALL.reduce((best, _, i) => (apart(MARK, i) > apart(MARK, best) ? i : best), 0);
  // The picture is stretched from its middle, so that nothing leaves it. For what is seen from home that makes no difference.
  const [MX, MY] = ALL[0];
  const at = (i) => [MX + (ALL[i][0] - MX) * stretch, MY + (ALL[i][1] - MY) * stretch];
  /** Where a galaxy was, with home at its place of now. */
  const was = (i) => { const [x, y] = at(home); return [x + ALL[i][0] - ALL[home][0], y + ALL[i][1] - ALL[home][1]]; };

  const W = 360, H = 304, TALL = 240;
  const svg = stage.svg(W, H, 'Galaxies in space, where they were and where they are now, seen from one of them');
  const cut = svg.add('clipPath', { id: 'space-stretch' });
  cut.append(svg.add('rect', { width: W, height: TALL, rx: 14 }));
  const space = svg.group({ 'clip-path': 'url(#space-stretch)' });
  space.add('rect', { width: W, height: TALL, style: 'fill:#0d1024;stroke:none' });
  const net = space.add('path', { style: 'stroke:#fff;stroke-opacity:.13;stroke-width:1' });
  const were = ALL.map(() => space.add('circle', { r: 5, style: 'stroke:#fff;stroke-opacity:.5;stroke-width:1' }));
  const moves = ALL.map(() => { const a = space.arrow(); a.line.setAttribute('style', 'stroke:#ffb86b;stroke-width:2'); a.head.setAttribute('style', 'stroke:#ffb86b;fill:#ffb86b'); return a; });
  const now = ALL.map((_, i) => space.add('ellipse', { rx: 8, ry: 3.5, style: 'fill:#dfe6ff;stroke:none' }));
  const ring = space.add('circle', { r: 14, style: 'stroke:#fff;stroke-opacity:.8' }), house = space.add('circle', { r: 14, style: 'stroke:#7fe3b0;stroke-width:2.5' });
  const homeName = space.add('text', { class: 'middle strong', style: 'fill:#7fe3b0;stroke:#0d1024' }, 'home'), a = space.add('text', { class: 'middle strong', style: 'fill:#fff;stroke:#0d1024' }, 'A');

  // Light on its way through this space: its waves are stretched as well.
  svg.add('rect', { y: TALL + 10, width: W, height: H - TALL - 10, rx: 14, style: 'fill:#0d1024;stroke:none' });
  const wave = svg.add('path', { style: 'stroke-width:3' }), said = svg.add('text', { x: 344, y: TALL + 42, class: 'end strong', style: 'fill:#fff;stroke:none' });
  const SENT = 450;
  /** The color of light of a wavelength in nm, roughly. */
  function color(nm) {
    const stops = [[440, 70, 90, 255], [480, 40, 170, 255], [510, 40, 230, 120], [570, 230, 230, 50], [600, 255, 165, 40], [640, 255, 80, 50], [720, 225, 40, 45]];
    const i = limit(stops.findIndex((s) => s[0] >= nm), 1, stops.length - 1), p = stops[i - 1], q = stops[i], f = limit((nm - p[0]) / (q[0] - p[0]), 0, 1);
    return `rgb(${[1, 2, 3].map((n) => Math.round(p[n] + (q[n] - p[n]) * f)).join(' ')})`;
  }

  function draw() {
    let d = '';
    for (let k = -14; k <= 14; k++) { const x = MX + k * 40 * stretch, y = MY + k * 40 * stretch; if (x > 0 && x < W) d += `M${x} 0V${TALL}`; if (y > 0 && y < TALL) d += `M0 ${y}H${W}`; }
    svg.set(net, { d });
    ALL.forEach((_, i) => {
      const p = was(i), [x, y] = at(i), l = Math.hypot(x - p[0], y - p[1]), g = i === home ? 0 : 1;
      svg.set(were[i], { cx: p[0], cy: p[1] });
      svg.show(were[i], g && l > 4);
      if (g && l > 13) moves[i].to(p[0] + (x - p[0]) * 5 / l, p[1] + (y - p[1]) * 5 / l, x - (x - p[0]) * 8 / l, y - (y - p[1]) * 8 / l, 8); else moves[i].show(false);
      svg.set(now[i], { transform: `translate(${x} ${y}) rotate(${i * 47 % 180})` });
    });
    const [px, py] = at(pulled()), [hx, hy] = at(home), [ax, ay] = at(MARK);
    svg.set(ring, { cx: px, cy: py });
    svg.set(house, { cx: hx, cy: hy });
    svg.set(homeName, { x: limit(hx, 24, W - 24), y: hy > TALL - 40 ? hy - 20 : hy + 29 });
    svg.show(a, home !== MARK);
    svg.set(a, { x: limit(ax, 14, W - 14), y: limit(ay - 11, 16, TALL - 8) });
    const long = 26 * stretch, ends = 196, Y = TALL + 37;
    let w = `M14 ${Y}`;
    for (let x = 14; x < ends; x += long / 2) w += `q${long / 4} ${(Math.round((x - 14) / (long / 2)) % 2 ? 1 : -1) * 24} ${long / 2} 0`;
    svg.set(wave, { d: w, style: `stroke:${color(SENT * stretch)};stroke-width:3` });
    svg.set(said, {}, `light ≈ ${say(SENT * stretch, 0)} nm`);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const d = apart(pulled());
    return `Space: **${say(stretch, 2)} ×** as wide | with a ring: ≈ ${say(d * stretch, 0)} million light-years, was ≈ ${say(d, 0)}${home !== MARK ? ` | A moves away at ≈ ${say(round(apart(MARK) * stretch * SPEED / 100, 0) * 100, 0)} km/s` : ''}`;
  });
  stage.handle({
    at: () => at(pulled()),
    // How far the finger has it from the middle, along the line to it.
    to: (x, y) => { const [gx, gy] = [ALL[pulled()][0] - MX, ALL[pulled()][1] - MY]; stretch = snap(limit(((x - MX) * gx + (y - MY) * gy) / (gx * gx + gy * gy), 1, MOST), 0.01); },
    axes: [{ label: 'How far space is stretched', min: 1, max: MOST, step: 0.05, get: () => stretch, set: (v) => { stretch = v; }, say: (v) => `${say(v)} times` }],
  });
  const near = (x, y) => ALL.reduce((best, _, i) => { const [px, py] = at(i), d = Math.hypot(px - x, py - y); return d < best[1] ? [i, d] : best; }, [-1, 30])[0];
  stage.tap((x, y) => { const i = y < TALL ? near(x, y) : -1; if (i >= 0 && i !== home) { home = i; stage.update(); } });
  // The galaxy with the ring lies under its handle, which takes the tap: so a short touch there, without a pull, makes it home.
  const knob = stage.parts.at(-1).box;
  let touched = null;
  knob.addEventListener('pointerdown', (e) => { touched = [e.clientX, e.clientY, e.timeStamp]; });
  knob.addEventListener('pointerup', (e) => {
    if (touched && Math.hypot(e.clientX - touched[0], e.clientY - touched[1]) < 6 && e.timeStamp - touched[2] < 400) { home = pulled(); stage.update(); }
    touched = null;
  });
  // The same as a tap, for a keyboard.
  stage.stepper({ label: 'Home galaxy', min: 1, max: ALL.length, get: () => home + 1, set: (v) => { home = v - 1; } });
  const go = (i) => () => { home = i; stage.update(); }, tapOn = (i) => async (film) => { await film.wait(0.4); await film.tap(...at(i())); await film.wait(1); };
  return {
    checks: { half: () => stretch >= 1.48 && stretch <= 1.52, other: () => home === MARK, fastest: () => home === farthest() },
    solve: { half: () => { stretch = 1.5; stage.update(); }, other: go(MARK), fastest: () => go(farthest())() },
    film: { other: tapOn(() => MARK), fastest: tapOn(farthest) },
  };
});
