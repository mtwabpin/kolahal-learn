// What a p-value doesn't say: 1000 ideas are tested, a dot for each. The border between the true ones and the others is pulled. Of those
// without an effect, 5 in 100 are "found" all the same. The bar below shows how large their share of all finds is, which is another number.
visual('statistics-p-value-thousand-ideas', (stage) => {
  const W = 360, H = 300, COLS = 50, ROWS = 20, EACH = COLS * ROWS, STEP = 6.8, LEFT = 10, TOP = 56, FLOOR = TOP + ROWS * 7, BORDERS = [0.05, 0.01, 0.005], X = (c) => LEFT + c * STEP, BAR = 252;
  let real = 25, power = 80, border = 0; // real: the columns of ideas with an effect. power: how many of 100 of them are found
  const counts = () => { const yes = real * ROWS, no = EACH - yes, hits = Math.round(yes * power / 100), alarms = Math.round(no * BORDERS[border]); return { yes, no, hits, alarms, share: alarms / (hits + alarms) }; };

  const svg = stage.svg(W, H, 'A thousand dots, one for each tested idea, in a part with an effect and a part without, and below a bar with the finds of both');
  const field = ['d', 'f'].map((c) => svg.add('rect', { y: TOP - 3, height: FLOOR - TOP + 6, rx: 4, class: `${c} area plain`, style: 'fill-opacity:.12' }));
  const dots = [['d', 0.35, 2.6], ['f', 0.5, 2.6], ['d', 1, 5.4], ['c', 1, 5.4]].map(([c, o, w]) => svg.add('path', { class: c, style: `stroke-width:${w};stroke-opacity:${o}` }));
  const names = ['d', ''].map((c) => svg.add('text', { y: 16, class: `${c} strong` })), line = svg.add('line', { y1: 40, y2: FLOOR + 3, class: 'a bold' });
  const halo = svg.add('circle', { cy: 38, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: 38, r: 8, class: 'a grip' });
  svg.add('text', { x: LEFT, y: BAR - 10 }, 'all finds, side by side:');
  const bar = ['d', 'c'].map((c) => svg.add('rect', { y: BAR, height: 22, class: `${c} solid plain` })), says = ['d', 'c'].map((c, i) => svg.add('text', { x: i ? W - LEFT : LEFT, y: BAR + 40, class: `${c} strong${i ? ' end' : ''}` }));

  /** Dots number [from] to [to] of the ideas from column [first] to [last], row by row from the bottom. */
  const some = (first, last, from, to) => { let d = ''; const wide = last - first; for (let k = from; k < to; k++) d += `M${round(X(first + k % wide + 0.5), 1)} ${FLOOR - (Math.floor(k / wide) + 0.5) * 7}h0`; return d; };
  function draw() {
    const { yes, no, hits, alarms, share } = counts(), x = X(real), all = W - 2 * LEFT;
    svg.set(field[0], { x: LEFT, width: x - LEFT });
    svg.set(field[1], { x, width: W - LEFT - x });
    svg.set(dots[0], { d: some(0, real, hits, yes) });
    svg.set(dots[1], { d: some(real, COLS, alarms, no) });
    svg.set(dots[2], { d: some(0, real, 0, hits) });
    svg.set(dots[3], { d: some(real, COLS, 0, alarms) });
    svg.set(names[0], { x: LEFT }, `${yes} with an effect`);
    svg.set(names[1], { x: W - LEFT, class: 'strong end' }, `${no} without`);
    svg.set(line, { x1: x, x2: x });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    svg.set(bar[0], { x: LEFT, width: all * (1 - share) });
    svg.set(bar[1], { x: LEFT + all * (1 - share), width: all * share });
    svg.set(says[0], {}, `${hits} real`);
    svg.set(says[1], {}, `${alarms} false alarms`);
  }
  stage.drawn(draw);
  stage.numbers(() => `False alarms among the finds: [c:${is(counts().share * 100, 0)}%]`);
  const set = (v) => { real = limit(Math.round(v), 1, COLS - 1); };
  stage.handle({ at: () => [X(real), 38], way: 'sideways', to: (x) => set((x - LEFT) / STEP), axes: [{ label: 'How many of the 1000 ideas have an effect', min: 1, max: COLS - 1, step: 1, get: () => real, set, say: (v) => `${v * ROWS} of ${EACH}` }] });
  stage.slider({ label: 'Of those with an effect, found', color: 'd', min: 10, max: 95, step: 5, get: () => power, set: (v) => { power = v; }, say: (v) => `${v}%` });
  stage.choice({ label: 'A find is p below', options: BORDERS.map((b) => `p < ${b}`), get: () => border, set: (v) => { border = v; } });
  const go = (...v) => () => { [real, power, border] = v; stage.update(); };
  return {
    checks: { rare: () => border === 0 && power === 80 && counts().share >= 1 / 3, weak: () => border === 0 && real === 5 && counts().share > 0.5, strict: () => real <= 5 && counts().share < 0.1 },
    solve: { rare: go(5, 80, 0), weak: go(5, 30, 0), strict: go(5, 80, 2) },
  };
});
