// Recall beats reading again: four rounds with one text, and a border between reading and recalling that a finger pulls. Below, what was left of the
// text after five minutes and after a week, as it was measured. The lines cross.
visual('people-learn-recall-beats', (stage) => {
  // Roediger and Karpicke (2006), experiment 2: the share of the text's ideas that was recalled, by how many of the four rounds were reading.
  const LEFT_OVER = { 4: [83, 40], 3: [78, 56], 1: [71, 61] }, KINDS = [1, 3, 4];
  const W = 360, H = 318, BLOCK = 82, X0 = 14, TOP = 26, HIGH = 46, COLUMN = [96, 272], PLOT = [110, 252], Y = (v) => PLOT[1] - v / 100 * (PLOT[1] - PLOT[0]), BOTTOM = 280;
  let reads = 3, when = 0;
  const svg = stage.svg(W, H, 'Four rounds of reading or recalling, and two columns with what is left after five minutes and after a week');
  svg.add('text', { x: X0, y: 14 }, 'four rounds with one text, 5 to 10 minutes each');
  const blocks = [0, 1, 2, 3].map((i) => [svg.add('rect', { x: X0 + i * BLOCK + 2, y: TOP, width: BLOCK - 4, height: HIGH, rx: 10 }), svg.add('text', { x: X0 + (i + 0.5) * BLOCK, y: TOP + 28, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600;font-size:15px' })]);
  const edge = svg.add('line', { y1: TOP - 4, y2: TOP + HIGH + 4, class: 'e heavy' }), halo = svg.add('circle', { cy: TOP + HIGH + 4, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: TOP + HIGH + 4, r: 8, class: 'e grip' });
  for (const v of [0, 50, 100]) {
    svg.add('line', { x1: 40, x2: 346, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'axis' });
    svg.add('text', { x: 34, y: Y(v) + 4, class: 'end' }, v === 100 ? '100%' : v);
  }
  const band = svg.add('rect', { width: 76, y: PLOT[0], height: PLOT[1] - PLOT[0], rx: 10, class: 'b area plain', style: 'fill-opacity:.16' });
  const others = svg.group(), line = svg.add('path', { class: 'e bold' }), dots = COLUMN.map((x) => svg.add('circle', { cx: x, r: 6, class: 'e dot' })), said = COLUMN.map((x, i) => svg.add('text', { class: `strong e${i ? '' : ' end'}`, x: x + (i ? 13 : -13) }));
  const track = svg.add('line', { x1: COLUMN[0], x2: COLUMN[1], y1: BOTTOM, y2: BOTTOM, class: 'axis' }), whenHalo = svg.add('circle', { cy: BOTTOM, r: 14, class: 'b halo' }), whenGrip = svg.add('circle', { cy: BOTTOM, r: 8, class: 'b grip' });
  const names = ['after 5 minutes', 'after a week'].map((t, i) => svg.add('text', { x: COLUMN[i], y: 312, class: 'middle' }, t));
  function draw() {
    blocks.forEach(([r, t], i) => { const read = i < reads; svg.set(r, { class: read ? 'a area' : 'd area' }); svg.set(t, {}, read ? 'read' : 'recall'); });
    const x = X0 + reads * BLOCK;
    svg.set(edge, { x1: x, x2: x });
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    others.clear();
    for (const k of KINDS) if (k !== reads) others.add('path', { d: `M${COLUMN[0]} ${Y(LEFT_OVER[k][0])}L${COLUMN[1]} ${Y(LEFT_OVER[k][1])}`, class: 'f', style: 'stroke-opacity:.45' });
    const now = LEFT_OVER[reads];
    svg.set(line, { d: `M${COLUMN[0]} ${Y(now[0])}L${COLUMN[1]} ${Y(now[1])}` });
    dots.forEach((c, i) => svg.set(c, { cy: Y(now[i]), r: i === when ? 7 : 5 }));
    said.forEach((t, i) => svg.set(t, { y: Y(now[i]) + 5 }, `${now[i]}%`));
    svg.set(band, { x: COLUMN[when] - 38 });
    for (const c of [whenHalo, whenGrip]) svg.set(c, { cx: COLUMN[when] });
    names.forEach((t, i) => svg.set(t, { class: `middle${i === when ? ' b strong' : ''}` }));
  }
  stage.drawn(draw);
  stage.numbers(() => `Rounds: [a:${reads} reading], [d:${4 - reads} recalling] | left [b:${when ? 'after a week' : 'after 5 minutes'}]: [e:${LEFT_OVER[reads][when]}%]`);
  // Two readings and two recalls weren't tried in that study, so the border doesn't stop there.
  const near = (v) => KINDS.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
  stage.handle({ at: () => [X0 + reads * BLOCK, TOP + HIGH + 4], way: 'sideways', to: (x) => { reads = near((x - X0) / BLOCK); }, axes: [{ label: 'Rounds of reading, before the recalling', min: 1, max: 4, step: 1, get: () => reads, set: (v) => { reads = v === 2 ? (reads === 1 ? 3 : 1) : near(v); }, say: (v) => `${v} of 4` }] });
  stage.handle({ at: () => [COLUMN[when], BOTTOM], way: 'sideways', to: (x) => { when = x > (COLUMN[0] + COLUMN[1]) / 2 ? 1 : 0; }, axes: [{ label: 'When the test is', min: 0, max: 1, step: 1, get: () => when, set: (v) => { when = Math.round(v); }, say: (v) => (v ? 'after a week' : 'after 5 minutes') }] });
  const still = () => !stage.held, go = (r, w) => () => { reads = r; when = w; stage.update(); };
  return { checks: { soon: () => still() && when === 0 && reads === 4, week: () => still() && when === 1 && reads === 1 }, solve: { soon: go(4, 0), week: go(1, 1) } };
});
