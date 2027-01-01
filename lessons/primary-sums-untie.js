// Borrowing: 52 sticks, in bundles of ten and two single ones. A ribbon is pulled and ten sticks come loose, then 27 are pushed off the table.
visual('primary-sums-untie', (stage) => {
  const TALL = 84, TOP = 48, DOWN = 128, SLOT = 10, SINGLES = 140, BUNDLE = 24, FIRST = 20, RIBBON = 24, GATE = TOP + TALL + 18;
  let loose = 0, gone = { tens: 0, ones: 0 }; // how far the last bundle is open, 0 to 1, and what was taken away
  const mix = (a, b, p) => a + (b - a) * p, open = () => loose >= 0.5;
  const have = () => ({ tens: open() ? 4 : 5, ones: open() ? 12 : 2 }), left = () => (have().tens - gone.tens) * 10 + have().ones - gone.ones;
  const most = () => ({ tens: have().tens, ones: open() ? 9 : 2 });
  const middle = (i) => FIRST + i * BUNDLE, slot = (i) => SINGLES + i * SLOT;
  const ribbon = () => [mix(middle(4), middle(4) + 112, loose), RIBBON];
  const gate = { tens: () => [middle(have().tens - gone.tens) - BUNDLE / 2, GATE], ones: () => [slot(12 - gone.ones) - SLOT / 2 + 2, GATE] };

  const svg = stage.svg(360, 290, 'Sticks on a table, in bundles of ten and single ones, a place for those taken away, and the written subtraction');
  svg.add('rect', { x: 2, y: 2, width: 264, height: 166, rx: 14, class: 'f area plain', style: 'fill-opacity:.1' });
  svg.add('rect', { x: 2, y: 172, width: 264, height: 114, rx: 14, class: 'f dashed' });
  const names = [['a', 52], ['b', 200]].map(([c, x]) => svg.add('text', { x, y: 20, class: `${c} middle` }));
  svg.add('text', { x: 313, y: 276, class: 'middle' }, 'taken away');
  const sticks = svg.group(), hands = svg.group(), paper = svg.group();
  const stick = (x, y, color) => sticks.add('line', { x1: round(x, 1), x2: round(x, 1), y1: y, y2: y + TALL, class: `${color} heavy` });
  function bundle(i, y) {
    const x = middle(i);
    for (let k = 0; k < 5; k++) stick(x - 7 + k * 3.5, y + (k % 2 ? 0 : 3), 'a');
    sticks.add('rect', { x: x - 10, y: y + 34, width: 20, height: 9, rx: 3, class: 'c solid', style: 'stroke:var(--card);stroke-width:1' });
  }
  const grip = ([x, y], color) => { hands.add('circle', { cx: x, cy: y, r: 14, class: `${color} halo` }); hands.add('circle', { cx: x, cy: y, r: 8, class: `${color} grip` }); };
  const write = (x, y, text, color, size = 28) => paper.add('text', { x, y, class: `${color} middle`, style: `font-size:${size}px;font-weight:600;stroke:none` }, String(text));
  const strike = (x, y) => paper.add('line', { x1: x - 11, x2: x + 11, y1: y - 2, y2: y - 17, class: 'c bold' });
  stage.drawn(() => {
    if (!stage.held) loose = Math.round(loose);
    sticks.clear();
    hands.clear();
    paper.clear();
    const all = have();
    for (let i = 0; i < 4; i++) bundle(i, i >= all.tens - gone.tens ? TOP + DOWN : TOP);
    if (loose === 0) bundle(4, TOP);
    else for (let k = 0; k < 10; k++) stick(mix(middle(4) - 8 + k * 1.8, slot(k), loose), k >= 12 - gone.ones ? TOP + DOWN : TOP, loose === 1 ? 'b' : 'a');
    for (let k = 10; k < 12; k++) stick(slot(k), k >= 12 - gone.ones ? TOP + DOWN : TOP, 'b');
    svg.set(names[0], {}, `tens: ${all.tens - gone.tens}`);
    svg.set(names[1], { x: open() ? 196 : 236 }, `ones: ${all.ones - gone.ones}`);
    svg.show(names[1], loose === 0 || loose === 1);
    if (canPull()) {
      const [x] = ribbon();
      if (loose < 1) hands.add('path', { d: `M${middle(4)} ${TOP + 36}Q${round(mix(middle(4), x, 0.3), 1)} ${RIBBON + 18} ${round(x, 1)} ${RIBBON}`, class: 'c bold' });
      if (loose < 1) grip(ribbon(), 'c');
    }
    if (open()) grip(gate.tens(), 'a');
    grip(gate.ones(), 'b');
    // The sum as it is written on paper.
    const T = 314, O = 344;
    write(T, 78, 5, 'a');
    write(O, 78, 2, 'b');
    write(286, 116, '−', 'f');
    write(T, 116, 2, 'a');
    write(O, 116, 7, 'b');
    paper.add('line', { x1: 276, x2: 356, y1: 130, y2: 130, class: 'f bold' });
    if (open()) { strike(T, 78); strike(O, 78); write(T, 48, 4, 'c', 19); write(O, 48, 12, 'c', 19); }
    if (gone.ones === 7) write(O, 164, 5, 'b');
    if (gone.tens === 2 && open()) write(T, 164, 2, 'a');
  });
  stage.numbers(() => `on the table: **${left()}** | taken away: **${gone.tens * 10 + gone.ones}**`);
  /** Sticks can't be tied again when some of them are gone. */
  function canPull() { return !open() || (gone.ones <= 2 && !gone.tens); }
  /** Single sticks that were taken come back while the ribbon is pulled: the sum begins with all 52. */
  const back = () => { gone.ones = 0; };
  const pull = stage.handle({
    at: ribbon, way: 'sideways', to: (x) => { back(); loose = limit((x - middle(4)) / 112, 0, 1); },
    axes: [{ label: 'The ribbon', min: 0, max: 1, step: 1, get: () => Math.round(loose), set: (v) => { back(); loose = Math.round(v); }, say: (v) => (v ? 'open' : 'tied') }],
  });
  const tens = stage.handle({
    at: gate.tens, way: 'sideways', to: (x) => { gone.tens = limit(Math.round(have().tens - (x + BUNDLE / 2 - FIRST) / BUNDLE), 0, most().tens); },
    axes: [{ label: 'Bundles taken away', min: 0, max: 5, step: 1, get: () => gone.tens, set: (v) => { if (open()) gone.tens = limit(Math.round(v), 0, most().tens); } }],
  });
  stage.handle({
    at: gate.ones, way: 'sideways', to: (x) => { gone.ones = limit(Math.round(12 - (x - 2 + SLOT / 2 - SINGLES) / SLOT), 0, most().ones); },
    axes: [{ label: 'Single sticks taken away', min: 0, max: 9, step: 1, get: () => gone.ones, set: (v) => { gone.ones = limit(Math.round(v), 0, most().ones); } }],
  });
  const hand = () => { pull.show(canPull()); tens.show(open()); }; // the ones come first
  stage.again.push(hand);
  hand();
  const set = (l, t, o) => () => { loose = l; gone = { tens: t, ones: o }; stage.update(); };
  return {
    checks: { untie: () => !stage.held && loose === 1, ones: () => open() && gone.ones === 7, tens: () => open() && gone.ones === 7 && gone.tens === 2 },
    solve: { untie: set(1, 0, 0), ones: set(1, 0, 7), tens: set(1, 2, 7) },
    film: { untie: async (f) => { const [x, y] = ribbon(); await f.move([x, y], [x + 112, y], 1.5); await f.wait(0.5); } },
  };
});
