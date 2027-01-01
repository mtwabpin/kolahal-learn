// A frame that says how many times: what is in it is done again and again, what is below it once. A finger pulls the frame over one, two or three steps, and a snail does them.
visual('primary-coding-repeat-frame', (stage) => {
  const CELL = 37, N = 6, LEFT = 4, TOP = 6, SIDE = 242, WIDE = 114, HEAD = 44, ROW = 52, FIRST = 56, MOST = 5;
  const STEPS = ['go up', 'go right', 'plant it'], FLAG = [5, 5];
  let times = 3, inside = 1, at = 0, clock = 0; // inside: how many of the steps are in the frame
  let pace = 1; // pace: the film goes quicker than a child needs to follow
  /** All steps one after another: [step, round], the round from 1, or 0 for one below the frame. */
  const program = () => [...Array.from({ length: times }, (_, r) => STEPS.slice(0, inside).map((_s, s) => [s, r + 1])).flat(), ...STEPS.slice(inside).map((_, s) => [s + inside, 0])];
  function follow(count) {
    let [x, y] = [0, 0];
    const trail = [[0, 0]], flowers = [];
    for (const [s] of program().slice(0, count)) { if (s === 2) flowers.push([x, y]); else { if (s) x++; else y++; trail.push([x, y]); } }
    return { x, y, trail, flowers };
  }
  const over = () => at > 0 && at >= program().length;
  const changed = () => { at = 0; run.rest(); };

  const svg = stage.svg(360, 236, 'A snail on a field of squares, and beside it three steps. A frame around some of them says how many times they are done');
  const X = (x) => LEFT + (x + 0.5) * CELL, Y = (y) => TOP + (N - y - 0.5) * CELL;
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) svg.add('rect', { x: X(x) - CELL / 2 + 1.5, y: Y(y) - CELL / 2 + 1.5, width: CELL - 3, height: CELL - 3, rx: 6, class: 'grid' });
  svg.add('path', { d: `M${X(FLAG[0]) - 8} ${Y(FLAG[1]) + 13}V${Y(FLAG[1]) - 14}`, class: 'd heavy' });
  svg.add('path', { d: `M${X(FLAG[0]) - 8} ${Y(FLAG[1]) - 14}L${X(FLAG[0]) + 12} ${Y(FLAG[1]) - 7}L${X(FLAG[0]) - 8} ${Y(FLAG[1])}Z`, class: 'd solid' });
  const trail = svg.add('polyline', { class: 'e', style: 'stroke-width:7;stroke-opacity:.45' }), garden = svg.group(), snail = svg.group();
  snail.add('path', { d: 'M-15 13Q-13 9 -5 9H6Q10 8 10 1Q10 -6 15 -5Q20 -4 18 3Q16 13 8 13Z', class: 'e area' });
  snail.add('path', { d: 'M15 -5L14 -12M17 -4L20 -10', class: 'e' });
  snail.add('circle', { cx: -2, cy: 0, r: 11, class: 'e solid', style: 'stroke:var(--card)' });
  snail.add('path', { d: 'M-2 0Q2 -4 4 1Q4 6 -3 6Q-9 4 -7 -3Q-4 -8 2 -7', style: 'stroke:var(--card);stroke-width:2' });
  const list = svg.group();
  function flower(into, x, y) {
    for (let i = 0; i < 5; i++) into.add('circle', { cx: x + 5 * Math.sin(i * TAU / 5), cy: y - 5 * Math.cos(i * TAU / 5), r: 3.6, class: 'c solid plain' });
    into.add('circle', { cx: x, cy: y, r: 2.8, class: 'b solid plain' });
  }
  /** Where a step stands in the list: those below the frame are a little lower, so that its edge has room. */
  const rowY = (i) => FIRST + i * ROW + (i >= inside ? 20 : 0), edge = () => FIRST + inside * ROW + 4;
  stage.drawn(() => {
    const { x, y, trail: been, flowers } = follow(at), lit = at ? program()[Math.min(at, program().length) - 1] : null;
    svg.set(trail, { points: been.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ') });
    garden.clear();
    for (const [a, b] of flowers) flower(garden, X(a) - 10, Y(b) - 10);
    snail.root.style.cssText = `transition:transform .2s;transform:translate(${X(x)}px,${Y(y)}px)`;
    list.clear();
    list.add('path', { d: `M${SIDE} 18Q${SIDE} 8 ${SIDE + 10} 8H${SIDE + WIDE - 10}Q${SIDE + WIDE} 8 ${SIDE + WIDE} 18V${edge() - 10}Q${SIDE + WIDE} ${edge()} ${SIDE + WIDE - 10} ${edge()}H${SIDE + 10}Q${SIDE} ${edge()} ${SIDE} ${edge() - 10}Z`, class: 'e bold', style: 'fill:var(--accent);fill-opacity:.1' });
    list.add('text', { x: SIDE + WIDE / 2, y: 36, class: 'e strong middle' }, lit?.[1] ? `${lit[1]} of ${times} times` : times === 1 ? '1 time' : `${times} times`);
    STEPS.forEach((words, i) => {
      const on = lit?.[0] === i, y0 = rowY(i);
      list.add('rect', { x: SIDE + 7, y: y0 - 4, width: WIDE - 14, height: HEAD - 4, rx: 9, class: on ? 'e area bold' : 'f area', style: on ? 'fill-opacity:.5' : 'fill-opacity:.15;stroke:none' });
      list.add('text', { x: SIDE + 18, y: y0 + 21, style: 'stroke:none;fill:var(--text);font-size:15px' }, words);
      if (i === 2) flower(list, SIDE + WIDE - 24, y0 + 16);
      else list.add('path', { d: i ? `M${SIDE + WIDE - 33} ${y0 + 16}h16m-6 -6l6 6l-6 6` : `M${SIDE + WIDE - 24} ${y0 + 24}v-16m-6 6l6 -6l6 6`, class: 'bold', style: 'stroke:var(--text)' });
    });
    list.add('circle', { cx: SIDE + WIDE / 2, cy: edge(), r: 14, class: 'e halo' });
    list.add('circle', { cx: SIDE + WIDE / 2, cy: edge(), r: 8, class: 'e grip' });
  });
  const run = stage.motion((s) => {
    clock += s * pace;
    if (clock < 0.36) return;
    clock = 0;
    if (over()) run.rest(); else { at++; stage.update(); }
  }, { go: false });
  const frame = (v) => { v = limit(Math.round(v), 1, 3); if (v !== inside) { inside = v; changed(); } };
  stage.handle({
    at: () => [SIDE + WIDE / 2, edge()], way: 'upright', to: (_, y) => frame((y - 4 - FIRST) / ROW),
    axes: [{ label: 'Steps in the frame', min: 1, max: 3, step: 1, get: () => inside, set: frame, say: (v) => `in the frame: ${STEPS.slice(0, v).join(', ')}` }],
  });
  stage.stepper({ label: 'Times', color: 'e', min: 1, max: MOST, get: () => times, set: (v) => { times = v; changed(); } });
  stage.buttons([['Run', () => { at = 0; if (stage.calm) { at = program().length; return; } clock = 0.2; run.go(); }]]);
  const put = (k, n) => () => { inside = k ?? inside; times = n ?? times; changed(); at = program().length; stage.update(); };
  const show = (k, n) => async (film) => {
    if (n && times !== n) await film.set(1, n);
    if (inside !== k) await film.set(0, k);
    pace = 2;
    await film.press('Run', program().length * 0.19 + 0.5);
  };
  return {
    checks: { stairs: () => !stage.held && over() && inside > 1 && times > 1, flag: () => !stage.held && over() && inside > 1 && times === 5, flowers: () => !stage.held && over() && inside === 3 && times > 1 },
    solve: { stairs: () => put(inside > 1 ? inside : 2, times > 1 ? times : 3)(), flag: () => put(inside > 1 ? inside : 2, 5)(), flowers: () => put(3, times > 1 ? times : 5)() },
    film: { stairs: show(2, 3), flag: show(2, 5), flowers: show(3) },
  };
});
