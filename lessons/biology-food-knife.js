// Reading a label: a finger moves a knife through a pack of 250 g. Each layer is as thick as its share, so the area that is cut off is
// how much of it there is. The table says it in numbers, for 100 g and for the piece.
visual('biology-food-knife', (stage) => {
  const W = 360, H = 322, LEFT = 14, WIDE = 332, TOP = 40, TALL = 112, PACK = 250;
  // In 100 g. The layers in the order of the table: fat, carbohydrate without its sugars, sugars, fiber, protein, and the rest.
  const FOODS = [
    { name: 'Muesli', fat: 8, carbs: 60, sugars: 20, fiber: 10, protein: 12, salt: 0.2 },
    { name: 'Fruit yogurt', fat: 3, carbs: 13, sugars: 12, fiber: 0, protein: 4, salt: 0.1 },
  ];
  let food = 0, grams = PACK;

  const kJ = (f) => f.fat * 37 + (f.carbs + f.protein) * 17 + f.fiber * 8;
  const layers = (f) => [['b', 70, f.fat], ['d', 30, f.carbs - f.sugars], ['d', 85, f.sugars], ['e', 45, f.fiber], ['a', 60, f.protein], ['f', 14, 100 - f.fat - f.carbs - f.fiber - f.protein]];
  const ROWS = [['Energy', kJ, 'kJ', null], ['Fat', (f) => f.fat, 'g', ['b', 70]], ['Carbohydrate', (f) => f.carbs, 'g', ['d', 30]], ['of it sugars', (f) => f.sugars, 'g', ['d', 85]], ['Fiber', (f) => f.fiber, 'g', ['e', 45]], ['Protein', (f) => f.protein, 'g', ['a', 60]], ['Salt', (f) => f.salt, 'g', null]];
  const set = (v) => { grams = limit(snap(v, 5), 5, PACK); };

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A pack of food in layers, a knife in it, and the table of what is in 100 g and in the piece');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const X = (g) => LEFT + g / PACK * WIDE;
  const block = svg.group(), rest = svg.add('rect', { y: TOP, height: TALL, style: 'fill:var(--card);fill-opacity:.72;stroke:none' });
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: TALL, class: 'f', style: 'stroke-width:1.5' });
  const knife = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { cy: 18, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 18, r: 8, class: 'e grip' });
  const weight = svg.add('text', { y: 23, class: 'e strong' });
  svg.add('text', { x: 240, y: 180, class: 'end' }, 'in 100 g');
  svg.add('text', { x: 346, y: 180, class: 'end e' }, 'cut off');
  const cells = ROWS.map(([name, , , layer], k) => {
    const y = 201 + k * 19, inner = name.startsWith('of') ? 14 : 0;
    if (layer) svg.add('rect', { x: LEFT + inner, y: y - 10, width: 11, height: 11, rx: 2, class: layer[0], style: mix(layer[1]) });
    svg.add('text', { x: LEFT + 18 + inner, y, style: 'fill:var(--text)' }, name);
    return [svg.add('text', { x: 240, y, class: 'end', style: 'fill:var(--text)' }), svg.add('text', { x: 346, y, class: 'end', style: 'fill:var(--text);font-weight:600' })];
  });
  stage.drawn(() => {
    const f = FOODS[food], x = X(grams);
    block.clear();
    let y = TOP;
    for (const [c, part, share] of layers(f)) {
      if (!share) continue;
      const high = share / 100 * TALL;
      block.add('rect', { x: LEFT, y, width: WIDE, height: high, class: c, style: `${mix(part)};stroke-width:1` });
      if (c === 'f' && high > 40) block.add('text', { x: LEFT + 10, y: y + high / 2 + 5, style: 'stroke:none;fill:var(--text)' }, 'water');
      y += high;
    }
    svg.set(rest, { x, width: LEFT + WIDE - x });
    svg.set(knife, { d: `M${x} 26V${TOP + TALL + 6}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(weight, { x: grams > 150 ? x - 22 : x + 22, class: grams > 150 ? 'e strong end' : 'e strong' }, `${grams} g`);
    ROWS.forEach(([, of, unit], k) => { svg.set(cells[k][0], {}, `${say(of(f), 1)} ${unit}`); svg.set(cells[k][1], {}, `${say(of(f) * grams / 100, unit === 'kJ' ? 0 : 1)} ${unit}`); });
  });
  stage.handle({ at: () => [X(grams), 18], way: 'sideways', to: (x) => set((x - LEFT) / WIDE * PACK), axes: [{ label: 'How much is cut off', min: 5, max: PACK, step: 5, get: () => grams, set, say: (v) => `${say(v, 0)} g` }] });
  stage.choice({ label: 'The pack', options: FOODS.map((f) => f.name), get: () => food, set: (i) => { food = i; } });
  const go = (f, g) => () => { [food, grams] = [f, g]; stage.update(); };
  return {
    checks: { hundred: () => grams === 100, portion: () => food === 0 && grams === 25, yogurt: () => food === 1 && grams === 200 },
    solve: { hundred: go(0, 100), portion: go(0, 25), yogurt: go(1, 200) },
  };
});
