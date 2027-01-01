// Limestone in acid, and the gas from it in a tube: a dashed line says how much there can be at most, and a stopper that is
// closed late lets some of it go, so that less is caught.
visual('chemistry-gas-caught', (stage) => {
  // CaCO3 + 2 HCl: 100 g are a mole, which gives a mole of gas, 24 L.
  let grams = 4, acid = 2, late = 0;
  const able = () => Math.min(grams / 100, acid / 20), most = () => able() * 24, share = () => 0.8 ** (late / 3), caught = () => most() * share();
  const left = () => grams - able() * 100;
  const weigh = (v) => { grams = limit(Math.round(v), 1, 20); };

  const BASE = 262, HY = (g) => BASE - g * 9, TY = (v) => BASE - v * 46;
  const svg = stage.svg(360, 290, 'Limestone to weigh out, a flask with acid, and a tube that catches the gas');
  const heap = svg.add('rect', { x: 18, width: 34, rx: 4, class: 'b area' });
  svg.add('line', { x1: 8, x2: 62, y1: BASE, y2: BASE, class: 'bold' });
  const weight = svg.add('text', { x: 64, class: 'b strong' });
  const halo = svg.add('circle', { cx: 35, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: 35, r: 8, class: 'b grip' });
  const liquid = svg.add('path', { class: 'c area plain' }), stones = svg.group(), bubbles = svg.group();
  svg.add('path', { d: `M141 128V160L102 ${BASE - 8}Q99 ${BASE} 107 ${BASE}H205Q213 ${BASE} 210 ${BASE - 8}L171 160V128`, class: 'bold' });
  svg.add('path', { d: 'M156 128V16H258V28', class: 'f', style: 'stroke-width:7;stroke-opacity:.35' });
  const stopper = svg.add('rect', { x: 139, width: 34, height: 14, rx: 3, class: 'f solid plain' });
  const gone = svg.add('text', { x: 178, y: 95 }), gone2 = svg.add('text', { x: 178, y: 110 }, 'got away');
  const gas = svg.add('rect', { x: 235, width: 46, class: 'd area plain' }), lid = svg.add('rect', { x: 236, width: 44, height: 7, rx: 3, class: 'd solid plain' });
  svg.add('path', { d: `M234 ${TY(5) - 8}V${BASE}H282V${TY(5) - 8}`, class: 'bold' });
  for (const v of [0, 1, 2, 3, 4, 5]) {
    svg.add('line', { x1: 228, x2: 234, y1: TY(v), y2: TY(v), class: 'axis' });
    svg.add('text', { x: 225, y: TY(v) + 5, class: 'end' }, v);
  }
  svg.add('text', { x: 258, y: BASE + 20, class: 'middle' }, 'liters of CO₂');
  svg.add('text', { x: 156, y: BASE + 20, class: 'middle' }, 'acid');
  svg.add('text', { x: 35, y: BASE + 20, class: 'middle' }, 'limestone');
  const ceiling = svg.add('path', { class: 'e bold dashed' }), name = svg.add('text', { x: 292, class: 'e' }, 'at most'), amount = svg.add('text', { x: 292, class: 'e strong' });
  function draw() {
    svg.set(heap, { y: HY(grams), height: BASE - HY(grams) });
    for (const e of [halo, grip]) svg.set(e, { cy: HY(grams) });
    svg.set(weight, { y: HY(grams) + 5 }, `${grams} g`);
    const y = BASE - 12 - acid * 14, half = 54 - (BASE - y) * 0.38;
    svg.set(liquid, { d: `M${156 - half} ${y}H${156 + half}L209 ${BASE - 6}Q211 ${BASE} 205 ${BASE}H107Q101 ${BASE} 103 ${BASE - 6}Z` });
    stones.clear();
    bubbles.clear();
    for (let i = 0; i < left() - 1e-9; i++) stones.add('circle', { cx: 116 + (i % 9) * 10, cy: BASE - 6 - Math.floor(i / 9) * 9, r: 4.5, class: 'b dot', style: 'stroke-width:1' });
    for (let i = 0; i < Math.round(able() * 60); i++) bubbles.add('circle', { cx: 120 + (i * 29) % 72, cy: BASE - 22 - (i * 17) % Math.max(8, acid * 14 - 14), r: 2.5 + i % 3 * 0.7, class: 'd' });
    svg.set(stopper, { y: late ? 104 : 120 });
    svg.set(gone, {}, late ? `${say((1 - share()) * 100, 0)}%` : '');
    svg.show(gone2, late > 0);
    svg.set(gas, { y: TY(caught()), height: BASE - TY(caught()) });
    svg.set(lid, { y: TY(caught()) - 7 });
    svg.set(ceiling, { d: `M230 ${TY(most())}H346` });
    svg.set(name, { y: TY(most()) - 8 });
    svg.set(amount, { y: TY(most()) + 19 }, `${say(most(), 1)} L`);
  }
  stage.drawn(draw);
  const over = () => (left() > 1e-9 ? `${say(left(), 0)} g limestone left` : acid / 10 - grams / 50 > 1e-9 ? `${say(acid / 10 - grams / 50)} mol acid left` : 'nothing left over');
  stage.numbers(() => `${over()} | caught ${is(caught(), 1)} L | yield ${is(share() * 100, 0)}%`);
  stage.handle({
    at: () => [35, HY(grams)], way: 'upright', to: (x, y) => weigh((BASE - y) / 9),
    axes: [{ label: 'Limestone', min: 1, max: 20, step: 1, get: () => grams, set: weigh, say: (v) => `${v} grams` }],
  });
  stage.stepper({ label: 'Acid, in moles', color: 'c', min: 1, max: 4, get: () => acid, set: (v) => { acid = v; }, say: (v) => say(v / 10) });
  stage.slider({ label: 'Stopper put on after', min: 0, max: 10, step: 1, get: () => late, set: (v) => { late = v; }, say: (v) => `${v} s` });
  const set = (g, a, t) => () => { [grams, acid, late] = [g, a, t]; stage.update(); };
  return {
    checks: { more: () => acid === 2 && grams >= 12, fit: () => acid === 3 && grams === 15 && !late, late: () => acid === 3 && grams === 15 && late === 3 },
    solve: { more: set(13, 2, 0), fit: set(15, 3, 0), late: set(15, 3, 3) },
  };
});
