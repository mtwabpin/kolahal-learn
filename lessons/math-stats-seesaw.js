// Mean, median and mode: seven weights on a beam, and the support always stands where the beam is level. Pulling one weight far
// out takes the support along, and leaves the weight in the middle of the row as it is.
visual('math-stats-seesaw', (stage) => {
  const FIXED = [3, 4, 4, 5, 7], END = 18, LEFT = 18, UNIT = 18, BEAM = 176, R = 8.5, GRIPS = [80, 26]; // how high the two grips are, so that they never meet
  let pulled = [2, 10];
  const all = () => [...FIXED, ...pulled].sort((a, b) => a - b);
  const sum = () => all().reduce((s, v) => s + v, 0), mean = () => sum() / 7, median = () => all()[3];
  /** What comes up most often: one number or more. */
  function modes() {
    const list = all(), times = (v) => list.filter((w) => w === v).length, most = Math.max(...list.map(times));
    return [...new Set(list.filter((v) => times(v) === most))];
  }
  const X = (v) => LEFT + v * UNIT;

  const svg = stage.svg(360, 240, 'Seven weights on a beam with a scale from 0 to 18. A support under the beam stands at their mean');
  for (let v = 0; v <= END; v++) svg.add('line', { x1: X(v), x2: X(v), y1: BEAM + 4, y2: BEAM + (v % 2 ? 8 : 12), class: 'axis' });
  svg.add('rect', { x: LEFT - 12, y: BEAM, width: END * UNIT + 24, height: 5, rx: 2.5, class: 'f solid plain' });
  for (let v = 0; v <= END; v += 2) svg.add('text', { x: X(v), y: BEAM + 26, class: 'middle' }, v);
  const under = svg.group(), balls = svg.group();
  function draw() {
    under.clear();
    balls.clear();
    const list = all(), m = X(mean()), mid = X(median()), stack = {}, place = [];
    // The two that can be pulled lie on top of the others.
    for (const v of [...FIXED, ...pulled]) { stack[v] = (stack[v] ?? 0) + 1; place.push([X(v), BEAM - R - (stack[v] - 1) * R * 2]); }
    const tall = (v) => BEAM - stack[v] * R * 2;
    // The mode: a bracket around the highest stack.
    for (const v of modes()) if (stack[v] > 1) balls.add('rect', { x: X(v) - R - 3, y: tall(v) - 3, width: 2 * R + 6, height: stack[v] * R * 2 + 3, rx: 6, class: 'd bold' });
    // The middle one in the row, counted from below in its stack.
    const one = place.filter((_, i) => [...FIXED, ...pulled][i] === median())[3 - list.indexOf(median())];
    pulled.forEach((v, i) => {
      const [x, y] = place[5 + i];
      balls.add('line', { x1: x, x2: x, y1: GRIPS[i], y2: y - R, class: 'e' });
    });
    place.forEach(([cx, cy], i) => balls.add('circle', { cx, cy, r: R, class: `${i < 5 ? 'f' : 'e'} dot` }));
    balls.add('circle', { cx: one[0], cy: one[1], r: R - 2, class: 'b heavy', style: 'fill:var(--card)' });
    pulled.forEach((_, i) => {
      const [cx] = place[5 + i];
      balls.add('circle', { cx, cy: GRIPS[i], r: 14, class: 'e halo' });
      balls.add('circle', { cx, cy: GRIPS[i], r: 8, class: 'e grip' });
    });
    under.add('path', { d: `M${m} ${BEAM + 6}L${m + 15} ${BEAM + 56}H${m - 15}Z`, class: 'a area bold', style: 'fill-opacity:.55' });
    under.add('text', { x: m + 24, y: BEAM + 52, class: 'a strong' }, `mean ${is(mean()).replace('= ', '')}`);
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:mean] ${is(mean())} | [b:median] = ${median()} | [d:mode] = ${modes().join(' and ')}`);
  pulled.forEach((_, i) => {
    const set = (v) => { pulled[i] = limit(Math.round(v), 0, END); };
    stage.handle({ at: () => [X(pulled[i]), GRIPS[i]], way: 'sideways', to: (x) => set((x - LEFT) / UNIT), axes: [{ label: `Weight ${i + 1}`, min: 0, max: END, step: 1, get: () => pulled[i], set }] });
  });
  const go = (...list) => () => { pulled = list; stage.update(); };
  return {
    checks: { far: () => sum() === 42 && median() === 4, middle: () => median() === 5, often: () => modes().join() === '7' },
    solve: { far: go(2, 17), middle: go(8, 17), often: go(7, 7) },
  };
});
