// Three pictures of a street, in the order they are shown. A finger moves the tram in the second and in the third, and each block of the second has the color of where it can be taken from.
visual('programming-video-between', (stage) => {
  const COLS = 16, ROWS = 4, CELL = 20, W = 360, H = 318, L = 36, TOPS = [4, 110, 216], LONG = 5, FIRST = 1;
  let middle = 3, later = 10, ahead = 0; // the tram's first column in pictures 2 and 3, and whether picture 2 may look at picture 3
  const tram = () => [FIRST, middle, later], covers = (at, x, y) => y >= 1 && y <= 2 && x >= at && x < at + LONG;
  /** Where block x, y of the second picture can be taken from: 'a' the first, 'd' the third, 'c' none of them. */
  function source(x, y) {
    if (covers(middle, x, y) || !covers(FIRST, x, y)) return 'a'; // the tram itself is in the first picture too, moved
    return ahead && !covers(later, x, y) ? 'd' : 'c';
  }
  const blocks = Array.from({ length: COLS * ROWS }, (_, i) => [i % COLS, Math.floor(i / COLS)]), count = (c) => blocks.filter(([x, y]) => source(x, y) === c).length;
  const svg = stage.svg(W, H, 'Three pictures of a street with a tram, one below the other. The blocks of the second one are marked by where they come from');
  const fill = (color) => `fill:${color};stroke:none`;
  const HOUSES = [[0, 3, '#c98a6b', 0.5], [3, 2, '#8aa39b', 1], [5, 3, '#d9b36c', 0.2], [8, 2, '#a98fb5', 0.8], [10, 3, '#7f9cb8', 0.4], [13, 3, '#c77f7f', 1]];
  function street(g) {
    g.add('rect', { x: 0, y: 0, width: COLS * CELL, height: ROWS * CELL, style: fill('#b9cfdc') });
    HOUSES.forEach(([x, wide, color, low], k) => {
      const top = low * CELL;
      g.add('rect', { x: x * CELL, y: top, width: wide * CELL, height: 3 * CELL - top, style: fill(color) });
      for (let i = 0; i < wide * 2; i++) for (let j = 0; j < 2; j++) if ((i + j + k) % 5) g.add('rect', { x: x * CELL + 3 + i * 10, y: top + 7 + j * 16, width: 5, height: 9, style: fill((i * 3 + j + k) % 4 ? '#3b3a4f' : '#ffe9a8') });
    });
    g.add('rect', { x: 0, y: 3 * CELL, width: COLS * CELL, height: CELL, style: fill('#6e6a7d') });
    g.add('rect', { x: 0, y: 3 * CELL + 5, width: COLS * CELL, height: 2, style: fill('#c9c5d6') });
  }
  function car(g) {
    g.add('rect', { x: 1, y: 2, width: LONG * CELL - 2, height: 2 * CELL - 6, rx: 7, style: fill('#f2efe6') });
    g.add('rect', { x: 1, y: 23, width: LONG * CELL - 2, height: 8, style: fill('#b4375c') });
    for (const x of [7, 25, 59, 77]) g.add('rect', { x, y: 8, width: 15, height: 13, rx: 2, style: fill('#35425a') });
    for (const x of [22, 78]) g.add('circle', { cx: x, cy: 36, r: 4, style: fill('#2b2938') });
  }
  const cars = TOPS.map((top, i) => {
    svg.add('text', { x: 14, y: top + 34, class: 'strong middle', style: 'font-size:20px' }, i + 1);
    const g = svg.group({ transform: `translate(${L} ${top})` });
    street(g);
    const c = g.group();
    car(c);
    return c;
  });
  const marks = svg.group({ transform: `translate(${L} ${TOPS[1]})` }), from = [svg.add('path', { class: 'a bold' }), svg.add('path', { class: 'd bold' })];
  const grips = [1, 2].map(() => [svg.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.5' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const middleAt = () => [L + (middle + LONG / 2) * CELL, TOPS[1] + 41], laterAt = () => [L + (later + LONG / 2) * CELL, TOPS[2] + 41];
  // The links between the pictures: what comes down from the first, and up from the third.
  const links = [svg.arrow('a bold'), svg.arrow('d bold')], said = [svg.add('text', { x: L + 34, y: 101, class: 'a' }), svg.add('text', { x: L + 34, y: 207, class: 'd' }), svg.add('text', { x: L + COLS * CELL, y: 207, class: 'c end strong' })];
  function draw() {
    tram().forEach((x, i) => svg.set(cars[i].root, { transform: `translate(${x * CELL} ${CELL})` }));
    marks.clear();
    for (const [x, y] of blocks) {
      const c = source(x, y);
      marks.add('rect', { x: x * CELL + 1, y: y * CELL + 1, width: CELL - 2, height: CELL - 2, class: `${c} ${c === 'a' ? '' : 'bold'}`, style: c === 'a' ? 'stroke-opacity:.9' : `fill:var(--${c === 'c' ? 'bad' : 'good'});fill-opacity:.45` });
      if (c === 'c') marks.add('path', { d: `M${x * CELL + 5} ${y * CELL + 5}l10 10m0 -10l-10 10`, class: 'c bold' });
      if (c === 'd') marks.add('path', { d: `M${x * CELL + 5} ${y * CELL + 9}l5 -5l5 5m-5 -5v12`, class: 'd bold', transform: `rotate(180 ${x * CELL + 10} ${y * CELL + 10})` });
    }
    [middleAt(), laterAt()].forEach(([x, y], i) => { for (const e of grips[i]) svg.set(e, { cx: x, cy: y }); });
    links[0].to(L + 20, 87, L + 20, 107, 10);
    links[1].show(false);
    if (ahead) links[1].to(L + 20, 213, L + 20, 193, 10);
    svg.set(said[0], {}, `${count('a')} blocks from picture 1`);
    svg.set(said[1], {}, ahead ? `${count('d')} from picture 3` : '');
    svg.set(said[2], {}, `${count('c')} new`);
  }
  stage.drawn(draw);
  const setMiddle = (v) => { middle = limit(Math.round(v), 1, 11); }, setLater = (v) => { later = limit(Math.round(v), 1, 11); };
  stage.handle({ at: middleAt, way: 'sideways', to: (x) => setMiddle((x - L) / CELL - LONG / 2), axes: [{ label: 'The tram in picture 2', min: 1, max: 11, step: 1, get: () => middle, set: setMiddle }] });
  stage.handle({ at: laterAt, way: 'sideways', to: (x) => setLater((x - L) / CELL - LONG / 2), axes: [{ label: 'The tram in picture 3', min: 1, max: 11, step: 1, get: () => later, set: setLater }] });
  stage.numbers(() => `shown 1, 2, 3 | sent ${ahead ? '**1, 3, 2**' : '1, 2, 3'}`);
  stage.choice({ label: 'Picture 2 may look', options: ['Only back', 'Back and ahead'], get: () => ahead, set: (i) => { ahead = i; } });
  const put = (m, l, a) => () => { [middle, later, ahead] = [m, l, a]; stage.update(); };
  return {
    checks: { out: () => !stage.held && !ahead && middle >= FIRST + LONG, ahead: () => !stage.held && ahead === 1 && count('d') > 0 && !count('c'), both: () => !stage.held && ahead === 1 && count('c') > 0 },
    solve: { out: put(7, 10, 0), ahead: put(7, 10, 1), both: put(7, 3, 1) },
    test: { count, put },
  };
});
