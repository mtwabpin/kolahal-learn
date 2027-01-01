// Two glasses under one bell: water goes as vapor to the glass with more particles for its water, until both are alike. So the levels count the particles.
// A finger pushes units of a substance out of a tube into the right glass.
visual('chemistry-solution-count', (stage) => {
  // What one unit (a millimole) becomes in water, and what it weighs in grams.
  const KINDS = [
    { name: 'Sugar', one: 'table sugar', parts: [['b', 7]], gram: 0.342 }, { name: 'Salt', one: 'table salt', parts: [['b', 4.5], ['a', 5]], gram: 0.0584 },
    { name: 'Calcium chloride', one: 'calcium chloride', parts: [['c', 5], ['a', 5], ['a', 5]], gram: 0.111 },
  ];
  const LEFT = 6, GRAM = 0.18, WATER = 116, MOST = 9;
  let kind = 0, units = 2, high = null;
  const right = () => units * KINDS[kind].parts.length;
  /** The height of the water at the right, when nothing changes any more: as many particles for each bit of water as at the left. */
  const goal = () => WATER * right() / (right() + LEFT);
  const W = 360, H = 328, GLASS = [[92, 176, 306], [252, 176, 306]], WIDE = 44, FLOOR = 306, TUBE = 252, TOP = 20, EACH = 13;
  const svg = stage.svg(W, H, 'Two glasses of water under one bell, with particles in both, and a tube with more of them');
  svg.add('path', { d: `M10 ${FLOOR + 8}V158Q10 138 30 138H${TUBE - 13}M${TUBE + 13} 138H330Q350 138 350 158V${FLOOR + 8}`, class: 'f' });
  const waters = GLASS.map(([x]) => svg.add('rect', { x: x - WIDE, width: 2 * WIDE, class: 'a area plain' }));
  const tops = GLASS.map(([x]) => svg.add('line', { x1: x - WIDE, x2: x + WIDE, class: 'a bold' }));
  for (const [x, top] of GLASS) svg.add('path', { d: `M${x - WIDE} ${top}V${FLOOR}H${x + WIDE}V${top}`, class: 'f bold' });
  const mate = svg.add('line', { x1: 92 + WIDE + 4, x2: TUBE - WIDE - 4, class: 'a dashed' });
  const inside = svg.group();
  const vapor = svg.arrow('a bold'), vaporText = svg.add('text', { x: 172, y: 158, class: 'a middle' }, 'water vapor');
  const counts = GLASS.map(([x]) => svg.add('text', { x, y: 324, class: 'strong middle' }));
  // The tube, with what is still in it, and the plunger.
  svg.add('path', { d: `M${TUBE - 13} ${TOP}V150M${TUBE + 13} ${TOP}V150`, class: 'f' });
  const store = svg.group(), plunger = svg.add('line', { x1: TUBE - 12, x2: TUBE + 12, class: 'e heavy' });
  const halo = svg.add('circle', { cx: TUBE, r: 16, class: 'e halo' }), grip = svg.add('circle', { cx: TUBE, r: 9, class: 'e grip' });
  const P = () => TOP - 4 + units * EACH;
  const head = svg.add('text', { x: 14, y: 24, class: 'strong' }), legend = svg.group(), means = svg.add('text', { x: 14, y: 88 });
  svg.add('text', { x: 14, y: 116 }, 'left glass: 6 of glucose');
  /** One unit with its parts close together, as it is before it dissolves. */
  const unit = (into, x, y, k, scale = 1) => k.parts.forEach(([color, r], i) => into.add('circle', { cx: x + (i - (k.parts.length - 1) / 2) * 7 * scale, cy: y, r: r * scale * (k.parts.length > 2 ? 0.8 : 1) * (into === store ? 0.72 : 1), class: `${color} dot`, style: 'stroke-width:1' }));
  /** Places in a glass that are spread evenly, whatever the level. */
  const place = ([x], i, h) => [x - WIDE + 9 + ((i * 0.7549 + 0.3) % 1) * (2 * WIDE - 18), FLOOR - 8 - ((i * 0.5698 + 0.15) % 1) * Math.max(h - 16, 0)];
  function draw() {
    if (high === null || stage.calm) high = goal();
    const k = KINDS[kind], hs = [WATER - high, high], n = right(), now = goal() - high;
    hs.forEach((h, i) => { svg.set(waters[i], { y: FLOOR - h, height: h }); svg.set(tops[i], { y1: FLOOR - h, y2: FLOOR - h }); svg.show(tops[i], h > 1); });
    svg.set(mate, { y1: FLOOR - hs[0], y2: FLOOR - hs[0] });
    inside.clear();
    for (let i = 0; i < LEFT; i++) { const [cx, cy] = place(GLASS[0], i, hs[0]); inside.add('circle', { cx, cy, r: 5.5, class: 'd dot', style: 'stroke-width:1' }); }
    for (let i = 0; i < n; i++) { const [cx, cy] = place(GLASS[1], i, hs[1]), [color, r] = k.parts[i % k.parts.length]; inside.add('circle', { cx, cy, r, class: `${color} dot`, style: 'stroke-width:1' }); }
    store.clear();
    for (let i = units; i < MOST; i++) unit(store, TUBE, P() + 20 + (i - units) * EACH, k);
    svg.set(plunger, { y1: P() + 9, y2: P() + 9 });
    for (const e of [halo, grip]) svg.set(e, { cy: P() });
    const moving = Math.abs(now) > 1.5;
    if (moving) vapor.to(now > 0 ? 130 : 214, 168, now > 0 ? 214 : 130, 168); else vapor.show(false);
    svg.show(vaporText, moving);
    svg.set(counts[0], {}, `${LEFT} particles`);
    svg.set(counts[1], {}, `${n} particle${n === 1 ? '' : 's'}`);
    svg.set(head, {}, `1 unit of ${k.one}`);
    legend.clear();
    unit(legend, 34, 52, k, 1.15);
    legend.add('text', { x: 62, y: 57 }, 'gives in water');
    k.parts.forEach(([color, r], i) => legend.add('circle', { cx: 160 + i * 17, cy: 52, r: r * 1.15, class: `${color} dot`, style: 'stroke-width:1' }));
    svg.set(means, {}, `${k.parts.length} particle${k.parts.length > 1 ? 's' : ''} for each unit`);
    if (moving) flow?.go();
  }
  let flow = null;
  stage.drawn(draw);
  stage.numbers(() => `left: ${say(LEFT * GRAM, 2)} g | right: **${units} units, ${say(units * KINDS[kind].gram, 2)} g**`);
  const set = (v) => { units = limit(Math.round(v), 0, MOST); };
  stage.handle({
    at: () => [TUBE, P()], way: 'upright', to: (x, y) => set((y - TOP + 4) / EACH),
    axes: [{ label: 'Units in the right glass', min: 0, max: MOST, step: 1, get: () => units, set }],
  });
  stage.choice({ label: 'What goes into the right glass', options: KINDS.map((k) => k.name), get: () => kind, set: (i) => { kind = i; } });
  flow = stage.motion((s) => {
    high += (goal() - high) * Math.min(1, s * 2.2);
    if (Math.abs(goal() - high) < 0.3) { high = goal(); flow.rest(); }
    draw();
  }, { go: false, held: false });
  const put = (k, n) => () => { kind = k; units = n; stage.update(); }, same = (k) => () => !stage.held && kind === k && right() === LEFT;
  return {
    checks: { sugar: same(0), salt: same(1), calcium: same(2), double: () => !stage.held && kind === 2 && right() === 2 * LEFT },
    solve: { sugar: put(0, 6), salt: put(1, 3), calcium: put(2, 2), double: put(2, 4) },
  };
});
