// Somebody makes up 25 tosses of a coin. The changes between heads and tails are counted, and set beside those of 400 rows that were really drawn by chance. A finger picks real rows to look at.
visual('people-misjudge-tosses', (stage) => {
  const N = 25, ROWS = 400, FLOOR = 262, X = (k) => 24 + 13 * k, CELL = (i) => 18 + 13.5 * i;
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const changes = (r) => r.reduce((n, v, i) => n + (i && v !== r[i - 1] ? 1 : 0), 0);
  const longest = (r) => { let best = 0, run = 0; r.forEach((v, i) => { run = i && v === r[i - 1] ? run + 1 : 1; best = Math.max(best, run); }); return best; };
  let own = [], rows = null, pick = 7, turn = 0; // the made-up row, the real ones by their number of changes, the number that is looked at, and which of its rows
  const random = draws(2);
  const toss = () => { rows = Array.from({ length: N }, () => []); for (let k = 0; k < ROWS; k++) { const r = Array.from({ length: N }, () => (random() < 0.5 ? 1 : 0)); rows[changes(r)].push(r); } };
  const svg = stage.svg(360, 308, 'A row of 25 tosses made up by you, a real one, and below how many changes 400 real rows have');
  const line = (y) => Array.from({ length: N }, (_, i) => svg.add('circle', { cx: CELL(i), cy: y, r: 5.4 }));
  const names = [svg.add('text', { x: 12, y: 16, class: 'a strong' }), svg.add('text', { x: 12, y: 66, class: 'e strong' })], mine = line(32), real = line(82);
  svg.add('line', { x1: 12, x2: 348, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const axis = [0, 6, 12, 18, 24].map((k) => svg.add('text', { x: X(k), y: FLOOR + 34, class: 'middle' }, k));
  const empty = svg.add('text', { x: 180, y: 190, class: 'middle' }, 'here: how often 400 real rows change');
  const bars = Array.from({ length: N }, (_, k) => svg.add('rect', { x: X(k) - 5.2, width: 10.4, rx: 2, class: 'e area plain' }));
  const mark = svg.add('path', { class: 'a heavy' }), markWord = svg.add('text', { y: 112, class: 'a strong middle' }, 'you');
  const halo = svg.add('circle', { cy: FLOOR, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: FLOOR, r: 8, class: 'e grip' });
  const shown = () => (rows && rows[pick].length ? rows[pick][turn % rows[pick].length] : null);
  const paint = (list, r, c) => list.forEach((e, i) => svg.set(e, { class: r && i < r.length ? (r[i] ? `${c} solid` : c) : 'grid' }));
  stage.drawn(() => {
    paint(mine, own, 'a');
    paint(real, shown(), 'e');
    svg.set(names[0], {}, own.length < N ? `Made up by you: ${own.length} of ${N}` : 'Made up by you');
    svg.set(names[1], {}, !rows ? 'A real coin: not tossed yet' : shown() ? `A real row with ${pick} ${pick === 1 ? 'change' : 'changes'}` : `No real row had ${pick} ${pick === 1 ? 'change' : 'changes'}`);
    const most = rows ? Math.max(...rows.map((r) => r.length)) : 1;
    bars.forEach((e, k) => { const h = rows ? rows[k].length / most * 118 : 0; svg.set(e, { y: FLOOR - h, height: h, style: rows && k === pick ? 'fill-opacity:.9' : null }); });
    const full = own.length === N, x = X(changes(own));
    svg.show(mark, full && !!rows);
    svg.show(markWord, full && !!rows);
    svg.set(mark, { d: `M${x} 118V${FLOOR - 2}` });
    svg.set(markWord, { x: limit(x, 24, 336) });
    for (const e of [halo, grip]) { svg.show(e, !!rows); svg.set(e, { cx: X(pick) }); }
    for (const e of axis) svg.show(e, !!rows);
    svg.show(empty, !rows);
  });
  stage.numbers(() => [own.length === N ? `you: [a:${changes(own)} changes], longest run ${longest(own)}` : 'filled: heads, empty: tails', ...(shown() ? [`real row: longest run [e:${longest(shown())}]`] : [])].join(' | '));
  const add = (v) => () => { if (own.length < N) own.push(v); }, set = (v) => { pick = limit(Math.round(v), 0, N - 1); };
  const pull = stage.handle({ at: () => [X(pick), FLOOR], way: 'sideways', to: (x) => set((x - 24) / 13), axes: [{ label: 'Changes in the real row', min: 0, max: N - 1, step: 1, get: () => pick, set }] });
  stage.again.push(() => pull.show(!!rows));
  pull.show(false);
  const first = stage.buttons([['Heads', add(1)], ['Tails', add(0)]]);
  const second = stage.buttons([['Toss 400 real rows', () => { toss(); turn = 0; }]]), third = stage.buttons([['Another row', () => { turn++; }], ['Start again', () => { own = []; }]]);
  stage.again.push(() => { first.show(own.length < N); second.show(own.length === N); third.show(own.length === N && !!rows); });
  second.show(false);
  third.show(false);
  const EXAMPLE = [1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0]; // a row as people make them up, for the tests and the film
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { made: () => own.length === N, real: () => own.length === N && !!rows, look: () => !stage.held && !!rows && !!shown() && pick >= 11 && pick <= 13 },
    solve: { made: go(() => { own = [...EXAMPLE]; }), real: go(() => { own = own.length === N ? own : [...EXAMPLE]; toss(); }), look: go(() => { pick = 12; turn = 0; }) },
    film: {
      made: async (film) => { for (const v of EXAMPLE.slice(0, 8)) await film.press(v ? 'Heads' : 'Tails', 0.05); own = [...EXAMPLE]; stage.update(); await film.wait(0.8); },
      real: (film) => film.press('Toss 400 real rows', 1), look: (film) => film.set(0, 12),
    },
  };
});
