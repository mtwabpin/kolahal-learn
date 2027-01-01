// A seed is pulled up out of molten silicon. The speed sets how thick the crystal gets, and the faults of the first moment run out of it only where it is thin.
visual('computers-chip-crystal', (stage) => {
  const MOST = 165, SEED = 7, SLOPE = 0.5, WIDEST = 90, FAULTS = [[-4, -1], [-1, 1], [2, -1], [5, 1]]; // SLOPE: how far to the side a fault gets for each unit down
  let speed = 1, rows = []; // speed in mm a minute. rows: half the crystal's width, from the seed down to the melt
  /** The heat of freezing has to get out through the crystal: so a thick one grows slowly. A model: the radius goes with 1/v². */
  const wanted = (v) => Math.min(WIDEST, 2.4 * (6 / v) ** 2);
  const step = (w) => { const to = wanted(speed); return to > w ? Math.min(to, w + Math.max(0.5, Math.min(1.5, w * 0.12))) : Math.max(to, w - 0.9); };
  const pull = (n) => { const to = limit(Math.round(n), 0, MOST); while (rows.length < to) rows.push(step(rows.at(-1) ?? SEED)); rows.length = to; };
  /** How far each fault goes: until it reaches the side, or to the melt. */
  const faults = () => FAULTS.map(([x, s]) => { let k = 0; while (k < rows.length && Math.abs(x + s * SLOPE * k) < rows[k]) k++; return { x, s, k, on: k >= rows.length }; });
  const left = () => faults().filter((f) => f.on).length, width = () => rows.at(-1) ?? SEED;

  const W = 360, H = 320, CX = 180, MELT = 250;
  const svg = stage.svg(W, H, 'A crystal on a seed, pulled out of a pot of molten silicon, with red faults in it');
  svg.add('path', { d: `M70 ${MELT}H290V288Q290 306 272 306H88Q70 306 70 288Z`, class: 'b area plain' });
  svg.add('path', { d: 'M64 232V290Q64 312 86 312H274Q296 312 296 290V232', class: 'f heavy', style: 'fill:none' });
  svg.add('text', { x: CX, y: 290, class: 'middle strong' }, 'molten silicon');
  const body = svg.add('path', { class: 'a area bold' }), cracks = svg.add('path', { class: 'c bold', style: 'fill:none' });
  const rod = svg.add('path', { class: 'f heavy' }), seed = svg.add('rect', { x: CX - SEED, width: SEED * 2, height: 34, rx: 2, class: 'a solid plain' });
  const halo = svg.add('circle', { cx: CX, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: CX, r: 8, class: 'e grip' }), name = svg.add('text', { x: CX + 24 }, 'seed');
  const size = svg.add('text', { x: 352, y: 226, class: 'end' });
  const top = () => MELT - rows.length;
  stage.drawn(() => {
    const y = top(), n = rows.length, side = (s) => rows.map((w, k) => `${round(CX + s * w, 1)} ${y + k}`);
    svg.set(body, { d: n > 1 ? `M${side(-1).join('L')}L${side(1).reverse().join('L')}Z` : '' });
    svg.set(cracks, { d: faults().map((f) => `M${CX + f.x} ${y - 6}V${y}l${round(f.s * SLOPE * f.k, 1)} ${f.k}`).join('') });
    svg.set(seed, { y: y - 34 });
    svg.set(rod, { d: `M${CX} 0V${Math.max(0, y - 34)}` });
    for (const c of [halo, grip]) svg.set(c, { cy: y - 20 });
    svg.set(name, { y: y - 15 });
    svg.set(size, {}, n ? (width() < 6 ? 'thin' : width() > 45 ? 'thick' : '') : '');
  });
  stage.numbers(() => `Speed [e:${say(speed, 1)} mm/min] | ${rows.length ? (left() ? `[c:${left()} of 4 faults] still grow along` : '**no fault** grows on') : 'The seed touches the melt'}`);
  stage.handle({ at: () => [CX, top() - 20], to: (x, y) => pull(MELT - y - 20), way: 'upright', axes: [{ label: 'Height of the seed over the melt', min: 0, max: MOST, step: 1, get: () => rows.length, set: pull }] });
  stage.slider({ label: 'Speed of pulling', color: 'e', min: 1, max: 6, step: 0.5, get: () => speed, set: (v) => { speed = v; }, say: (v) => `${say(v, 1)} mm a minute` });
  const neck = () => { speed = 6; pull(0); pull(40); }, clean = () => rows.length && !left();
  return {
    checks: { slow: () => !stage.held && rows.length >= 90 && left() > 0 && width() > 40, neck: () => !stage.held && rows.length >= 15 && clean() && width() < 6, body: () => !stage.held && clean() && width() > 60 },
    solve: { slow: () => { speed = 1; pull(0); pull(140); stage.update(); }, neck: () => { neck(); stage.update(); }, body: () => { neck(); speed = 1; pull(160); stage.update(); } },
    film: {
      slow: async (film) => { await film.set(0, 140); await film.wait(0.8); },
      neck: async (film) => { await film.set(0, 0); await film.set(1, 6); await film.set(0, 40); await film.wait(0.8); },
      body: async (film) => { if (!clean()) { await film.set(0, 0); await film.set(1, 6); await film.set(0, 40); await film.wait(0.5); } await film.set(1, 1); await film.set(0, 160); await film.wait(1); },
    },
  };
});
