// How near an eye can see: a page is pulled toward an eye. Near light spreads more, so the lens has to be stronger, and each age has its limit.
visual('physics-page-near', (stage) => {
  // The nearest sharp place for each age, in cm. Typical values, people differ.
  const AGES = [[10, 7], [20, 10], [50, 40], [60, 100]], NEAR = 7, FAR = 100;
  let age = 1, page = 60;
  /** In diopters: what the lens has to add for the page, and the most that this eye can. */
  const needed = () => 100 / page, most = () => 100 / AGES[age][1];
  const short = () => Math.max(0, needed() - most()), sharp = () => short() < 1e-9;

  const W = 360, H = 306, AXIS = 82, LENS = 250, CX = 296, R = 50, RETINA = CX + R, CM = 2.3, X = (cm) => LENS - 8 - cm * CM, FOOT = 152;
  const svg = stage.svg(W, H, 'A page in front of an eye, seen from the side. Below, how strong the lens has to be, and what is seen');
  const blur = svg.add('filter', { id: 'near-blur', x: '-60%', y: '-60%', width: '220%', height: '220%' }), soft = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  blur.append(soft);
  // The ruler that the page stands on.
  svg.add('line', { x1: X(FAR), x2: X(0), y1: FOOT, y2: FOOT, class: 'axis' });
  for (let cm = 0; cm <= 100; cm += 10) svg.add('line', { x1: X(cm), x2: X(cm), y1: FOOT, y2: FOOT + (cm % 50 ? 5 : 9), class: 'axis' });
  for (const cm of [100, 50, 0]) svg.add('text', { x: cm === 100 ? 2 : X(cm), y: FOOT + 24, class: cm === 100 ? '' : 'middle' }, cm === 0 ? '0' : `${cm} cm`);
  // The eye.
  svg.add('circle', { cx: CX, cy: AXIS, r: R, class: 'f bold', style: 'fill:var(--tile)' });
  svg.add('path', { d: `M${CX + R * 0.6} ${AXIS - R * 0.8}A${R} ${R} 0 0 1 ${CX + R * 0.6} ${AXIS + R * 0.8}`, class: 'e', style: 'stroke-width:6' });
  const light = svg.add('path', { class: 'a area plain' }), edges = svg.add('path', { class: 'a bold' });
  const lens = svg.add('path', { class: 'd area bold' });
  svg.add('text', { x: CX - 4, y: AXIS + 40, class: 'middle' }, 'eye');
  const sheet = svg.add('line', { y1: 26, y2: FOOT, class: 'b heavy' });
  const grip = [svg.add('circle', { cy: FOOT, r: 14, class: 'b halo' }), svg.add('circle', { cy: FOOT, r: 8, class: 'b grip' })];

  // What the lens has to add, on a line of diopters.
  const LEFT = 12, D = 13.4, BAR = 242;
  svg.add('text', { x: LEFT, y: 206, class: 'strong' }, 'The lens has to add');
  const can = svg.add('rect', { x: LEFT, y: BAR - 11, height: 22, rx: 4, class: 'd area' });
  svg.add('line', { x1: LEFT, x2: LEFT + 15 * D, y1: BAR + 11, y2: BAR + 11, class: 'axis' });
  for (const v of [0, 5, 10, 15]) svg.add('text', { x: LEFT + v * D, y: BAR + 28, class: v ? 'middle' : '' }, v === 15 ? '15 D' : v);
  svg.add('text', { x: LEFT, y: BAR + 50, class: 'd' }, 'green: this eye can');
  const mark = svg.add('path', { class: 'b solid' });

  // What is seen: a page of letters, as large as it looks.
  const BOX = 104, BX = 250, BY = 198, clip = svg.add('clipPath', { id: 'near-box' });
  clip.append(svg.add('rect', { x: BX, y: BY, width: BOX, height: BOX, rx: 8 }));
  svg.add('rect', { x: BX, y: BY, width: BOX, height: BOX, rx: 8, class: 'f', style: 'fill:var(--tile)' });
  const seen = svg.group({ 'clip-path': 'url(#near-box)' }).group({ filter: 'url(#near-blur)' });
  const letters = seen.add('path', { style: 'stroke:none;fill:var(--text)', d: Array.from({ length: 35 }, (_, i) => {
    const x = (i % 5 - 2) * 1.25 - 0.4, y = (Math.floor(i / 5) - 3) * 1.6 - 0.5;
    return `M${x} ${y}h.8v.2h-.58v.2h.5v.2h-.5v.2h.58v.2h-.8z`;
  }).join('') });

  function draw() {
    const x = X(page), tall = 13, spot = Math.min(12, short() * 2.4);
    svg.set(light, { d: `M${x} ${AXIS}L${LENS} ${AXIS - tall}L${RETINA - 1} ${AXIS - spot}V${AXIS + spot}L${LENS} ${AXIS + tall}Z` });
    svg.set(edges, { d: `M${RETINA - 1} ${AXIS - spot}L${LENS} ${AXIS - tall}L${x} ${AXIS}L${LENS} ${AXIS + tall}L${RETINA - 1} ${AXIS + spot}` });
    const half = 4 + Math.min(needed(), most()) * 0.55;
    svg.set(lens, { d: `M${LENS} ${AXIS - 22}Q${LENS + half * 2} ${AXIS} ${LENS} ${AXIS + 22}Q${LENS - half * 2} ${AXIS} ${LENS} ${AXIS - 22}Z` });
    svg.set(sheet, { x1: x, x2: x });
    for (const g of grip) svg.set(g, { cx: x });
    svg.set(can, { width: most() * D });
    const m = LEFT + needed() * D;
    svg.set(mark, { d: `M${m} ${BAR - 6}l-7 -13h14zM${m - 1.5} ${BAR - 8}h3v19h-3z`, class: `${sharp() ? 'b' : 'c'} solid` });
    svg.set(letters, { transform: `translate(${BX + BOX / 2} ${BY + BOX / 2}) scale(${round(Math.min(420 / page, 60), 2)})` });
    soft.setAttribute('stdDeviation', round(Math.min(short() * 2.2, 9), 2));
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Page] ${page} cm | needs ${is(needed(), 1).replace('= ', '')} D | ${sharp() ? 'Sharp' : '[c:Blurred]'}`);
  const put = (cm) => { page = Math.round(limit(cm, NEAR, FAR)); };
  stage.handle({
    at: () => [X(page), FOOT], way: 'sideways', to: (x) => put((X(0) - x) / CM),
    axes: [{ label: 'How far the page is from the eye', min: NEAR, max: FAR, step: 1, get: () => page, set: put, say: (n) => `${n} cm` }],
  });
  stage.choice({ label: 'Age', options: AGES.map(([a], i) => (i ? `${a}` : `Age ${a}`)), get: () => age, set: (i) => { age = i; } });
  const solve = (a, cm) => () => { age = a; put(cm); stage.update(); };
  return {
    checks: { near: () => !stage.held && age === 1 && page === 10, four: () => !stage.held && page === 25 && sharp(), older: () => !stage.held && age === 2 && page === 40 },
    solve: { near: solve(1, 10), four: solve(1, 25), older: solve(2, 40) },
  };
});
