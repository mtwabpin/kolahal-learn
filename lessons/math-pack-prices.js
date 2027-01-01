// Three packs as rectangles: as wide as the amount and as high as the price of 100 g, so the area is what the pack costs.
visual('math-pack-prices', (stage) => {
  const X0 = 46, W = 29, H = 56, FLOOR = { A: 76, B: 146, C: 254 }, C_AT = 5; // W for 100 g, H for a price of 1.00 each 100 g
  // Amounts in grams, and the price of 100 g in hundredths, so that nothing is rounded.
  const seen = { A: false, B: false }; // whether the price of 100 g was found
  const pack = { A: { g: 200, each: 90 }, B: { g: 500, each: 60 }, C: { g: 800, each: 100 } };
  const found = (k) => seen[k] || pack[k].g === 100;
  const cost = (k) => pack[k].g * pack[k].each / 100, money = (v) => (v / 100).toFixed(2);
  const right = (k) => X0 + pack[k].g / 100 * W, top = (k) => FLOOR[k] - pack[k].each / 100 * H;

  const svg = stage.svg(360, 278, 'Three packs of nuts, A, B and C, drawn as rectangles with their prices');
  const COLOR = { A: 'a', B: 'b', C: 'd' }, shapes = {};
  for (const [k, color] of Object.entries(COLOR)) {
    svg.add('text', { x: 20, y: FLOOR[k] - 10, class: `${color} strong middle`, style: 'font-size:18px' }, k);
    shapes[k] = { box: svg.add('path', { class: `${color} area bold` }), parts: svg.add('path', { class: color, style: 'stroke-opacity:.6' }), price: svg.add('text', { class: `${color} strong` }), grams: svg.add('text', { y: FLOOR[k] + 17, class: 'middle' }), grip: svg.group() };
    shapes[k].grip.add('circle', { r: 14, class: `${color} halo` });
    shapes[k].grip.add('circle', { r: 8, class: `${color} grip` });
  }
  const hold = (k) => (k === 'C' ? [X0 + C_AT * W, top(k)] : [right(k), (FLOOR[k] + top(k)) / 2]);
  stage.drawn(() => {
    for (const k of ['A', 'B']) seen[k] = found(k);
    for (const k of Object.keys(COLOR)) {
      const s = shapes[k], [x, y] = hold(k);
      svg.set(s.box, { d: `M${X0} ${FLOOR[k]}H${right(k)}V${top(k)}H${X0}Z` });
      // A line at each 100 g.
      svg.set(s.parts, { d: Array.from({ length: Math.ceil(pack[k].g / 100) - 1 }, (_, i) => `M${X0 + (i + 1) * W} ${FLOOR[k]}V${top(k)}`).join('') });
      svg.set(s.price, k === 'C' ? { x: right(k) + 10, y: FLOOR[k] - 10 } : { x: right(k) + 20, y: y + 5 }, money(cost(k)));
      svg.set(s.grams, { x: right(k) }, `${pack[k].g} g`);
      svg.set(s.grip.root, { transform: `translate(${x} ${y})` });
    }
  });
  stage.numbers(() => `Price of 100 g: | [a:A ${seen.A ? money(pack.A.each) : '?'}] | [b:B ${seen.B ? money(pack.B.each) : '?'}] | [d:C ${money(pack.C.each)}]`);
  const grams = (k) => (v) => { pack[k].g = limit(Math.round(v / 50) * 50, 100, 800); }, setC = (v) => { pack.C.each = limit(Math.round(v / 5) * 5, 40, 100); };
  for (const k of ['A', 'B']) {
    stage.handle({ at: () => hold(k), to: (x) => grams(k)((x - X0) / W * 100), way: 'sideways',
      axes: [{ label: `Grams from pack ${k}`, min: 100, max: 800, step: 50, get: () => pack[k].g, set: grams(k), say: () => `${pack[k].g} grams for ${money(cost(k))}` }] });
  }
  stage.handle({ at: () => hold('C'), to: (x, y) => setC((FLOOR.C - y) / H * 100), way: 'upright',
    axes: [{ label: 'Price of pack C', min: 40, max: 100, step: 5, get: () => pack.C.each, set: setC, say: () => `${money(cost('C'))} for 800 grams` }] });
  const set = (a, b) => () => { [pack.A.g, pack.B.g] = [a, b]; stage.update(); };
  return {
    checks: { unit: () => found('A') && found('B'), same: () => cost('A') === cost('B'), fair: () => pack.C.each === pack.B.each },
    solve: { unit: set(100, 100), same: set(200, 300), fair: () => { pack.C.each = 60; stage.update(); } },
  };
});
