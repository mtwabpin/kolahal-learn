// A boat should follow a dotted way, but one of its eight steps is another one than it should be. A finger pulls a mark down the list, and the boat is where the steps up to there bring it.
visual('primary-coding-find-fault', (stage) => {
  const CELL = 43, COLUMNS = 5, ROWS = 7, LEFT = 3, TOP = 12, SIDE = 232, ROW = 36, LIST = 24, WIDE = 124;
  const GO = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }, WORDS = { U: 'up', D: 'down', L: 'left', R: 'right' }, TURN = { U: 0, R: 90, D: 180, L: 270 }, KEYS = [...'UDLR'];
  const MAPS = [{ from: [0, 6], way: 'UURRUURU', fault: 'UURUUURU', land: [[4, 3], [0, 1], [3, 5]] }, { from: [4, 6], way: 'LLUULUUR', fault: 'LLUURUUR', land: [[4, 4], [0, 5], [1, 0]] }];
  const state = MAPS.map(({ fault }) => ({ steps: [...fault], at: 0 }));
  let which = 0;
  const S = () => state[which], M = () => MAPS[which];
  /** The places of the boat, one more than there are steps. At the edge of the map it stays. */
  const places = (steps, from) => steps.reduce((out, s) => { const [x, y] = out.at(-1); out.push([limit(x + GO[s][0], 0, COLUMNS - 1), limit(y + GO[s][1], 0, ROWS - 1)]); return out; }, [from]);

  const svg = stage.svg(360, 318, 'A map of the sea with a boat and a dotted way to a flag, and beside it a list of eight steps');
  const X = (x) => LEFT + (x + 0.5) * CELL, Y = (y) => TOP + (y + 0.5) * CELL, line = (list) => list.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
  svg.add('rect', { x: LEFT - 3, y: TOP - 3, width: COLUMNS * CELL + 6, height: ROWS * CELL + 6, rx: 12, class: 'a area plain', style: 'fill-opacity:.16' });
  for (let i = 1; i < COLUMNS; i++) svg.add('path', { d: `M${LEFT + i * CELL} ${TOP}v${ROWS * CELL}`, class: 'grid' });
  for (let i = 1; i < ROWS; i++) svg.add('path', { d: `M${LEFT} ${TOP + i * CELL}h${COLUMNS * CELL}`, class: 'grid' });
  const land = svg.group(), dots = svg.add('polyline', { style: 'stroke:var(--text);stroke-width:5;stroke-dasharray:.1 10.75' }), been = svg.add('polyline', { class: 'd', style: 'stroke-width:7;stroke-opacity:.5' });
  const off = svg.add('polyline', { class: 'c', style: 'stroke-width:7;stroke-opacity:.6' }), flag = svg.group();
  flag.add('path', { d: 'M-7 14V-15', class: 'd heavy' });
  flag.add('path', { d: 'M-7 -15L14 -8L-7 -1Z', class: 'd solid' });
  const boat = svg.group(), hull = boat.add('path', { d: 'M0 -18Q12 -6 9 13H-9Q-12 -6 0 -18Z', class: 'e solid', style: 'stroke:var(--card);stroke-width:2' });
  boat.add('path', { d: 'M-5 1H5V9H-5Z', class: 'plain', style: 'fill:var(--card)' });
  const list = svg.group(), markY = () => LIST + (S().at - 0.5) * ROW;
  stage.drawn(() => {
    const { steps, at } = S(), { from, way, land: islands } = M(), should = places([...way], from), is = places(steps, from).slice(0, at + 1);
    land.clear();
    for (const [x, y] of islands) { land.add('path', { d: `M${X(x) - 15} ${Y(y) + 4}Q${X(x) - 14} ${Y(y) - 15} ${X(x) + 2} ${Y(y) - 13}Q${X(x) + 18} ${Y(y) - 9} ${X(x) + 14} ${Y(y) + 7}Q${X(x)} ${Y(y) + 18} ${X(x) - 15} ${Y(y) + 4}Z`, class: 'b area bold' }); }
    svg.set(dots, { points: line(should) });
    svg.set(flag.root, { transform: `translate(${X(should.at(-1)[0])} ${Y(should.at(-1)[1])})` });
    // Green as long as it is on the dots, and from the first wrong step on red.
    const first = is.findIndex(([x, y], i) => x !== should[i][0] || y !== should[i][1]), good = first < 0 ? is : is.slice(0, first);
    svg.set(been, { points: line(good) });
    svg.set(off, { points: first < 0 ? '' : line(is.slice(first - 1)) });
    svg.set(hull, { class: first < 0 ? 'd solid' : 'c solid' });
    const [x, y] = is.at(-1);
    svg.set(boat.root, { transform: `translate(${X(x)} ${Y(y)}) rotate(${at ? TURN[steps[at - 1]] : TURN[way[0]]})` });
    list.clear();
    steps.forEach((s, i) => {
      const y0 = LIST + i * ROW, on = i === at - 1, done = i < at;
      list.add('rect', { x: SIDE, y: y0 + 2, width: WIDE, height: ROW - 4, rx: 9, class: on ? 'e area bold' : 'f area', style: on ? 'fill-opacity:.4' : `fill-opacity:${done ? 0.3 : 0.12};stroke:none` });
      list.add('text', { x: SIDE + 16, y: y0 + ROW / 2 + 5, class: 'middle', style: 'stroke:none' }, i + 1);
      list.add('path', { d: 'M0 7V-7m-5 5l5 -5l5 5', transform: `translate(${SIDE + 37} ${y0 + ROW / 2}) rotate(${TURN[s]})`, class: 'bold', style: 'stroke:var(--text)' });
      list.add('text', { x: SIDE + 52, y: y0 + ROW / 2 + 5, style: 'stroke:none;fill:var(--text);font-size:15px' }, WORDS[s]);
    });
    list.add('circle', { cx: SIDE + WIDE - 17, cy: markY(), r: 14, class: 'e halo' });
    list.add('circle', { cx: SIDE + WIDE - 17, cy: markY(), r: 8, class: 'e grip' });
  });
  const go = (v) => { S().at = limit(Math.round(v), 0, 8); };
  stage.handle({
    at: () => [SIDE + WIDE - 17, markY()], way: 'upright', to: (_, y) => go((y - LIST) / ROW + 0.5),
    axes: [{ label: 'Steps done', min: 0, max: 8, step: 1, get: () => S().at, set: go, say: (v) => (v ? `step ${v}: ${WORDS[S().steps[v - 1]]}` : 'at the start') }],
  });
  stage.choice({ label: 'The step at the mark', options: KEYS.map((k) => WORDS[k]), get: () => (S().at ? KEYS.indexOf(S().steps[S().at - 1]) : -1), set: (i) => { if (S().at) S().steps[S().at - 1] = KEYS[i]; } });
  stage.choice({ label: 'The map', options: ['Map 1', 'Map 2'], get: () => which, set: (i) => { which = i; } });
  const right = (m) => () => which === m && !stage.held && S().at === 8 && S().steps.join('') === M().way;
  const repair = (m) => () => { which = m; S().steps = [...M().way]; S().at = 8; stage.update(); };
  const show = (m) => async (film) => {
    if (which !== m) await film.press(`Map ${m + 1}`);
    for (let i = 0; i < 8; i++) if (S().steps[i] !== M().way[i]) { await film.set(0, i + 1); await film.press(WORDS[M().way[i]], 0.5); }
    await film.set(0, 8);
  };
  return {
    checks: { find: () => !which && !stage.held && S().at === 4 && S().steps.join('') === M().fault, repair: right(0), second: right(1) },
    solve: { find: () => { which = 0; S().steps = [...M().fault]; S().at = 4; stage.update(); }, repair: repair(0), second: repair(1) },
    film: { find: async (film) => { await film.set(0, 4); }, repair: show(0), second: show(1) },
  };
});
