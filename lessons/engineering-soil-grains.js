// Layers of equal balls between two plates. A finger pushes the upper plate sideways: the balls climb over each other, and the room between them grows.
visual('engineering-soil-grains', (stage) => {
  // Each layer is shifted by [a] balls against the one below: 0 stands on top of it, a half lies in its hollows. The grains are 100 cm³, [water] is in cm³.
  const LAYERS = 6, ROW = 6;
  let a = -0.3, water = 40, filled = false;
  /** How far apart two layers are, in balls. A ball fills π / 6 of its cube, and so of a cell of this height a little more. */
  const rise = () => Math.sqrt(1 - a * a), pores = () => (6 / Math.PI * rise() - 1) * 100;
  const dense = () => Math.abs(a) > 0.495, loose = () => a === 0;
  /** What doesn't find room runs out. Remembered is whether the water filled the closest packing and is still the same. */
  function settle() {
    if (water > pores()) water = pores();
    if (dense() && water >= pores() - 1) filled = true;
  }

  const D = 24, LEFT = 70, BASE = 216, svg = stage.svg(360, 256, 'Six layers of round grains between two plates, with water between them, and a bar for the volumes of grains, water and air');
  const wet = svg.add('path', { class: 'a area plain' }), sides = svg.add('path', { class: 'f bold' });
  const balls = Array.from({ length: LAYERS * ROW }, () => svg.add('circle', { r: D / 2, class: 'b area', style: 'fill:color-mix(in srgb, var(--warn) 38%, var(--card))' }));
  svg.add('rect', { x: LEFT - 18, y: BASE, width: ROW * D + 36, height: 9, rx: 3, class: 'f solid plain' });
  const lid = svg.add('rect', { width: ROW * D + 12, height: 9, rx: 3, class: 'f solid plain' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const BX = 304, BW = 52, UNIT = 0.9, PARTS = [['grains', 'b'], ['water', 'a'], ['air', 'f']];
  const bars = PARTS.map(([, c]) => svg.add('rect', { x: BX, width: BW, class: `${c} area` })), names = PARTS.map(([n, c]) => svg.add('text', { x: BX + BW / 2, class: `${c} strong middle` }, n));
  const top = () => BASE - ((LAYERS - 1) * rise() + 1) * D, lidX = () => LEFT + ROW * D / 2 + (LAYERS - 1) * a * D;
  function draw() {
    const h = rise(), t = top(), lean = a / h, side = (x, y) => x + (BASE - D / 2 - y) * lean;
    balls.forEach((b, k) => { const i = Math.floor(k / ROW); svg.set(b, { cx: LEFT + D / 2 + (k % ROW) * D + i * a * D, cy: BASE - D / 2 - i * h * D }); });
    const [l, r] = [LEFT, LEFT + ROW * D], full = water / pores(), y = BASE - full * (BASE - t), p = (x, v) => `${round(side(x, v), 1)} ${round(v, 1)}`;
    svg.set(wet, { d: `M${p(l, BASE)}L${p(r, BASE)}L${p(r, y)}L${p(l, y)}Z` });
    svg.set(sides, { d: `M${p(l, BASE)}L${p(l, t)}M${p(r, BASE)}L${p(r, t)}` });
    svg.set(lid, { x: lidX() - ROW * D / 2 - 6, y: t - 9 });
    for (const e of [halo, grip]) svg.set(e, { cx: lidX(), cy: t - 24 });
    let at = BASE + 9;
    [100, water, pores() - water].forEach((v, i) => {
      const high = Math.max(0, v * UNIT);
      svg.set(bars[i], { y: at - high, height: high });
      svg.set(names[i], { y: at - high / 2 + 5 });
      svg.show(names[i], high >= 17);
      at -= high;
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Grains] 100 cm³ | Pores ${say(pores(), 0)} cm³ | [a:Water] ${say(water, 0)} cm³, fills ${say(water / pores() * 100, 0)}% of them`);
  const push = (v) => { a = limit(snap(v, 0.01), -0.5, 0.5); if (Math.abs(a) < 0.035) a = 0; if (Math.abs(a) > 0.48) a = Math.sign(a) * 0.5; settle(); };
  // The last notch fills the pores to the top, whatever is left of a cm³.
  const pour = (v) => { water = v >= pores() - 1 ? pores() : v; filled = false; settle(); };
  stage.handle({
    at: () => [lidX(), top() - 24], way: 'sideways', to: (x) => push((x - LEFT - ROW * D / 2) / D / (LAYERS - 1)),
    axes: [{ label: 'How far each layer is shifted, in balls', min: -0.5, max: 0.5, step: 0.05, get: () => a, set: push, say: (v) => `${say(v, 2)} of a ball` }],
  });
  stage.slider({ label: 'Water', color: 'a', min: 0, max: 91, step: 1, get: () => Math.round(water), set: pour, say: (v) => `${say(v)} cm³` });
  const put = (v) => () => { push(v); stage.update(); };
  return {
    checks: { dense: () => !stage.held && dense(), loose: () => !stage.held && loose(), beach: () => !stage.held && loose() && filled },
    solve: { dense: put(0.5), loose: put(0), beach: () => { push(0.5); pour(91); push(0); stage.update(); } },
    film: { beach: async (film) => { await film.set(0, 0.5); await film.set(1, 65); await film.wait(0.5); await film.set(0, 0); } },
  };
});
