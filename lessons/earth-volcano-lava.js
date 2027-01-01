// Runny lava and sticky lava build two kinds of mountain. A volcano cut open, drawn to scale: each time it erupts, 5 km³ more lie on it, as steep as this lava
// can lie. The lens shows the gas in the melted rock: it gets out of the runny one, and is held by the sticky one.
visual('earth-volcano-lava', (stage) => {
  const W = 360, H = 268, MID = 180, FLOOR = 208, KM = 19, EACH = 5, MOST = 10, STEP = 0.05, FAR = Math.round(9.4 / STEP);
  let sticky = 0.1, layers = [], last = null; // sticky: from 0 to 1

  // ---- The numbers ----
  const heat = (s) => 1180 - 330 * s; // °C
  const honey = (s) => 10 ** (6 * s); // how many times as sticky as honey, which is about 10 Pa·s
  const steep = (s) => Math.tan((4 + 26 * s ** 1.1) * TAU / 360); // from 4 to 30 degrees, as real shield volcanoes (2 to 10) and stratovolcanoes (10 to 30)
  const flat = () => new Float64Array(FAR + 1);
  const ground = () => layers.at(-1)?.top ?? flat();
  /** The mountain after one more: a cone on the old one that is so high that EACH km³ were added. */
  function erupt() {
    if (layers.length >= MOST) return;
    const old = ground(), slope = steep(sticky), cone = (top) => old.map((h, i) => Math.max(h, top - i * STEP * slope));
    const more = (top) => cone(top).reduce((sum, h, i) => sum + (h - old[i]) * TAU * (i * STEP || STEP / 8) * STEP, 0);
    let a = 0, b = 6;
    for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (more(m) < EACH) a = m; else b = m; }
    layers.push({ top: cone((a + b) / 2), sticky });
    last = sticky;
  }
  const high = () => ground()[0], wide = () => 2 * STEP * Math.max(0, ground().findLastIndex((h) => h > 0.005));

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A volcano cut open, with a chamber of melted rock below it, and a lens that shows the gas bubbles in the rock');
  svg.add('rect', { y: FLOOR, width: W, height: H - FLOOR, class: 'f area plain', style: 'fill-opacity:.22' });
  const cloud = svg.group(), hill = svg.group();
  svg.add('path', { d: `M0 ${FLOOR}H${W}`, class: 'f' });
  svg.add('ellipse', { cx: MID, cy: H - 22, rx: 62, ry: 17, class: 'c area', style: 'fill-opacity:.75' });
  const pipe = svg.add('path', { class: 'c', style: 'stroke-width:5;stroke-linecap:butt' });
  const size = [svg.add('path', { style: 'stroke:var(--text)' }), svg.add('text', { class: 'middle', style: 'fill:var(--text)' })];
  const CX = 58, CY = 62, CR = 50;
  const ring = svg.add('clipPath', { id: 'earth-lava-lens' });
  ring.append(svg.add('circle', { cx: CX, cy: CY, r: CR }));
  const beam = svg.add('path', { class: 'f dashed' });
  svg.add('circle', { cx: CX, cy: CY, r: CR, style: 'fill:color-mix(in srgb, var(--bad) 42%, var(--card));stroke:none' });
  const lens = svg.group({ 'clip-path': 'url(#earth-lava-lens)' });
  svg.add('circle', { cx: CX, cy: CY, r: CR, class: 'f bold' });
  let seed = 5;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const bubbles = Array.from({ length: 46 }, (_, i) => ({ x: CX - CR + ((i * 0.618034 + random() * 0.2) % 1) * CR * 2, y: CY - CR + ((i * 0.381966 + random() * 0.5) % 1) * CR * 2, e: lens.add('circle', { style: 'fill:var(--card);fill-opacity:.85;stroke:var(--bad);stroke-width:1' }) }));
  const lensText = svg.add('text', { x: CX, y: CY + CR + 18, class: 'middle', style: 'fill:var(--text)' });
  const puffs = [[0, 0.2, 9], [-5, 0.34, 12], [7, 0.46, 14], [-8, 0.58, 17], [9, 0.68, 20], [-22, 0.8, 21], [20, 0.84, 23], [0, 0.9, 24], [46, 0.93, 18], [-44, 0.92, 17], [68, 0.97, 13]];

  const mix = (s) => `color-mix(in srgb, var(--warn) ${Math.round(s * 100)}%, var(--muted))`;
  function draw() {
    hill.clear();
    const side = (h) => [...Array.from(h, (v, i) => [MID - i * STEP * KM, FLOOR - v * KM]).filter((_, i) => i % 3 === 0).reverse(), ...Array.from(h, (v, i) => [MID + i * STEP * KM, FLOOR - v * KM]).filter((_, i) => i % 3 === 0)];
    const line = (h) => side(h).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(2)}`).join('');
    for (const l of [...layers].reverse()) {
      const d = `${line(l.top)}V${FLOOR}H${MID - FAR * STEP * KM}Z`;
      hill.add('path', { d, style: `fill:color-mix(in srgb, ${mix(l.sticky)} 55%, var(--card));stroke:${mix(l.sticky)};stroke-width:1` });
    }
    const top = FLOOR - high() * KM;
    svg.set(pipe, { d: `M${MID} ${H - 36}V${top}` });
    // What the last eruption threw up: a low fountain, or a column of ash up to the edge of the picture.
    cloud.clear();
    if (last !== null) {
      const fountain = limit(1 - last * 2, 0, 1), ash = limit((last - 0.25) / 0.45, 0, 1);
      if (fountain > 0.1) for (const a of [-0.5, -0.22, 0, 0.25, 0.52]) cloud.add('path', { d: `M${MID} ${top}q${a * 14} ${-26 * fountain} ${a * 34} ${-4 - 10 * fountain * (1 - Math.abs(a))}`, class: 'c bold' });
      if (ash > 0) for (const [x, y, r] of puffs) { const rise = (top + 4) * ash; if (ash > 0.5 || y < 0.7) cloud.add('circle', { cx: MID + x * (0.4 + 0.6 * ash), cy: Math.max(r * ash, top - y * rise + r * 0.3), r: r * (0.5 + 0.5 * ash), class: 'f solid plain', style: 'fill:color-mix(in srgb, var(--muted) 62%, var(--card))' }); }
    }
    const w = wide(), x1 = MID - w / 2 * KM, x2 = MID + w / 2 * KM;
    svg.set(size[0], { d: w ? `M${x1} ${FLOOR + 10}v6m0 -3H${x2}m0 -3v6` : '' });
    svg.set(size[1], { x: MID + 92, y: FLOOR + 30 }, w ? `${say(w, 1)} km` : '');
    svg.set(beam, { d: `M${CX + CR - 3} ${CY + 18}L${MID - 4} ${FLOOR + 8}` });
    // Runny: few large bubbles, on their way up. Sticky: many small ones that stay where they are.
    const count = Math.round(7 + 39 * sticky), r = 8.5 - 5 * sticky;
    bubbles.forEach((b, i) => { svg.show(b.e, i < count); svg.set(b.e, { cx: b.x, cy: b.y, r: r * (0.75 + 0.5 * ((i * 0.37) % 1)) }); });
    const free = sticky < 0.35, held = sticky > 0.65;
    svg.set(lensText, {}, free ? 'gas gets out' : held ? 'gas is held' : 'some gas is held');
  }
  stage.drawn(draw);
  stage.numbers(() => `Mountain: **${say(high(), 1)} km high**, ${say(wide(), 1)} km wide | eruptions: ${layers.length}`);
  stage.slider({ label: 'Stickiness', color: 'b', min: 0, max: 1, step: 0.05, get: () => sticky, set: (v) => { sticky = v; }, say: (v) => { const h = honey(v); return `${h < 2 ? 'like honey' : `${Number(h.toPrecision(1)).toLocaleString('en').replace(/,/g, ' ')} × honey`}, ${Math.round(heat(v) / 10) * 10} °C`; } });
  const clear = () => { layers = []; last = null; };
  stage.buttons([['Erupt', erupt], ['Start again', clear]]);
  stage.motion((s) => {
    const up = 46 * 10 ** (-2.6 * sticky);
    for (const b of bubbles) { b.y -= up * s * 1.2; if (b.y < CY - CR - 10) b.y += CR * 2 + 20; }
    draw();
  });
  const grow = (s, n) => () => { clear(); sticky = s; for (let i = 0; i < n; i++) erupt(); stage.update(); };
  return {
    checks: {
      shield: () => layers.length >= 4 && wide() >= 9 && layers.every((l) => l.sticky <= 0.3),
      cone: () => layers.length > 0 && layers.length <= 5 && high() >= 1.6,
      ash: () => layers.length === 1 && last >= 0.7,
    },
    solve: { shield: grow(0.1, 4), cone: grow(0.8, 5), ash: grow(0.9, 1) },
    film: {
      shield: async (film) => { for (let i = 0; i < 4; i++) await film.press('Erupt', 0.25); },
      cone: async (film) => { await film.press('Start again', 0.1); await film.set(0, 0.8); for (let i = 0; i < 5; i++) await film.press('Erupt', 0.1); },
      ash: async (film) => { await film.press('Start again', 0.1); await film.set(0, 0.95); await film.press('Erupt', 1); },
    },
  };
});
