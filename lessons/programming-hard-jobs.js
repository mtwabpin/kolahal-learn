// Good enough, with a promise: jobs wait in a row, and each goes to the machine that is free first. Pulling a job to another place in the row changes the end for all.
visual('programming-hard-jobs', (stage) => {
  const W = 360, H = 306, M = 3, JOBS = [['A', 2], ['B', 3], ['C', 1], ['D', 4], ['E', 6], ['F', 2]], STEP = 59, WIDE = 48, FLOOR = 92, LEFT = 26, HOUR = 32, ROW = 48, TOP = 126, BEST = 6;
  let row = [0, 1, 2, 3, 4, 5], drag = null;
  const middle = (k) => 32 + k * STEP, tall = (i) => 18 + JOBS[i][1] * 9;
  /** Each job in turn goes to the machine that is free first: { i, m, from, to } for each. */
  function plan() {
    const free = Array(M).fill(0);
    return row.map((i) => { const m = free.indexOf(Math.min(...free)), from = free[m]; free[m] += JOBS[i][1]; return { i, m, from, to: free[m] }; });
  }
  const end = () => Math.max(...plan().map((p) => p.to));
  const svg = stage.svg(W, H, 'Six jobs in a row, and three machines that take them one after the other'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text);font-weight:600';
  const X = (h) => LEFT + h * HOUR;
  stage.drawn(() => {
    if (!stage.held) drag = null;
    shapes.clear();
    const all = plan(), last = end(), late = all.find((p) => p.to === last);
    const kind = (i) => (i === late.i && last > BEST ? 'c' : 'b');
    shapes.add('line', { x1: 4, x2: W - 4, y1: FLOOR + 2, y2: FLOOR + 2, class: 'grid bold' });
    shapes.add('text', { x: 4, y: FLOOR + 18 }, 'first');
    shapes.add('text', { x: W - 4, y: FLOOR + 18, class: 'end' }, 'last');
    for (const i of [...row].sort((a, b) => (drag?.i === a) - (drag?.i === b))) {
      const on = drag?.i === i, x = on ? limit(drag.x, 26, W - 26) : middle(row.indexOf(i)), h = tall(i);
      shapes.add('rect', { x: x - WIDE / 2, y: FLOOR - h, width: WIDE, height: h, rx: 7, style: 'fill:var(--card);stroke:none' });
      shapes.add('rect', { x: x - WIDE / 2, y: FLOOR - h, width: WIDE, height: h, rx: 7, class: on ? 'e area bold' : `${kind(i)} area` });
      shapes.add('text', { x, y: FLOOR - h / 2 + 5, class: 'middle', style: INK }, `${JOBS[i][0]} ${JOBS[i][1]} h`);
    }
    for (let m = 0; m < M; m++) {
      shapes.add('rect', { x: LEFT, y: TOP + m * ROW, width: 10 * HOUR, height: 40, rx: 6, class: 'f area', style: 'stroke:none;fill-opacity:.1' });
      shapes.add('text', { x: 12, y: TOP + m * ROW + 25, class: 'middle strong' }, m + 1);
    }
    for (const p of all) {
      shapes.add('rect', { x: X(p.from) + 1, y: TOP + p.m * ROW + 1, width: (p.to - p.from) * HOUR - 2, height: 38, rx: 6, class: `${drag?.i === p.i ? 'e' : kind(p.i)} area` });
      shapes.add('text', { x: X(p.from) + 15, y: TOP + p.m * ROW + 25, class: 'middle', style: INK }, JOBS[p.i][0]);
    }
    const foot = TOP + M * ROW;
    shapes.add('line', { x1: X(BEST), x2: X(BEST), y1: TOP - 6, y2: foot, class: 'd bold dashed' });
    if (last > BEST) shapes.add('line', { x1: X(last), x2: X(last), y1: TOP - 6, y2: foot, class: 'c bold' });
    shapes.add('text', { x: X(BEST), y: foot + 15, class: 'd middle strong' }, `best: ${BEST}`);
    if (last > BEST) shapes.add('text', { x: last === 7 ? X(7) + 8 : X(last) + (last === 10 ? 10 : 0), y: last === 7 ? foot + 32 : foot + 15, class: `c ${last === 10 ? 'end' : last === 7 ? '' : 'middle'} strong` }, last === 7 ? 'end: 7' : last === 8 ? ' end: 8' : `end: ${last}`);
  });
  const put = (i, k) => { const was = row.indexOf(i); if (k !== was) { row.splice(was, 1); row.splice(k, 0, i); } };
  JOBS.forEach(([name, h], i) => stage.handle({
    at: () => [middle(row.indexOf(i)), FLOOR - 24], way: 'sideways',
    to: (x) => { drag = { i, x }; put(i, limit(Math.round((x - 32) / STEP), 0, 5)); },
    axes: [{ label: `Job ${name}, ${h} hours: place in the row`, min: 1, max: 6, step: 1, get: () => row.indexOf(i) + 1, set: (v) => put(i, v - 1) }],
  }));
  stage.numbers(() => { const e = end(), more = (e / BEST - 1) * 100; return `all done after [${e > BEST ? 'c' : 'd'}:${e} hours] | ${e > BEST ? `${say(more, 0)}% longer than the best` : 'no plan is shorter'}`; });
  const GOAL = { nine: [1, 2, 3, 0, 4, 5], ten: [3, 1, 0, 5, 2, 4], best: [4, 3, 1, 0, 5, 2] };
  const set = (name) => () => { row = [...GOAL[name]]; stage.update(); };
  const film = (name) => async (film) => { for (let k = 0; k < 6; k++) { const i = GOAL[name][k], was = row.indexOf(i); if (was !== k) await film.move([middle(was), FLOOR - 24], [middle(k), FLOOR - 24], 0.7); } };
  return {
    checks: { nine: () => !stage.held && end() >= 9, ten: () => !stage.held && end() === 10, best: () => !stage.held && end() === BEST },
    solve: { nine: set('nine'), ten: set('ten'), best: set('best') },
    film: { nine: film('nine'), ten: film('ten'), best: film('best') },
  };
});
