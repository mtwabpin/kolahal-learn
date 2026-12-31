// A slide rule whose equal steps are × 2. Two lengths laid end to end add up, and the numbers written at them are multiplied.
visual('math-slide-rule', (stage) => {
  const LEFT = 24, STEP = 52, SLIDE = 112, RULE = 160, DEEP = 48, BAR = 48, KNOB = 88, GRIP = 240;
  const LABELS = [1, 2, 3, 4, 5, 6, 8, 12, 16, 24, 32, 48, 64];
  const range = (from, to, by) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);
  const PLACES = [...range(1, 4, 0.5), ...range(5, 16, 1), ...range(18, 32, 2), ...range(36, 64, 4)]; // the marks, where things catch
  let a = 2, b = 6;
  const near = (v, most) => PLACES.filter((p) => p <= most + 1e-9).reduce((best, p) => (Math.abs(Math.log2(p / v)) < Math.abs(Math.log2(best / v)) ? p : best), 1);
  const X = (v) => LEFT + STEP * Math.log2(v), back = (x) => 2 ** ((x - LEFT) / STEP);

  const svg = stage.svg(360, 262, 'A slide rule: a scale that can be slid along another one, and a line across both');
  svg.add('text', { x: 6, y: 14 }, 'How many times × 2');
  for (let k = 0; k <= 6; k++) {
    svg.add('line', { x1: LEFT + k * STEP, x2: LEFT + k * STEP, y1: BAR - 8, y2: BAR + 20, class: 'grid' });
    svg.add('text', { x: LEFT + k * STEP, y: 34, class: 'middle' }, k);
  }
  const lengths = ['a', 'b'].map((c) => [svg.add('rect', { y: BAR - 6, height: 22, class: `${c} area` }), svg.add('text', { y: BAR + 10, class: `${c} strong middle` })]);
  svg.add('rect', { x: 4, y: RULE, width: 352, height: DEEP, rx: 4, class: 'f' });
  /** The marks of one scale, upward from its edge or downward. */
  function scale(into, edge, way) {
    const texts = [];
    for (const v of PLACES) {
      const named = LABELS.includes(v);
      into.add('line', { x1: X(v), x2: X(v), y1: edge, y2: edge + way * (named ? 12 : 7), class: 'axis' });
      if (named) texts.push([v, into.add('text', { x: X(v), y: edge + (way > 0 ? 30 : -20), class: 'middle', style: 'fill:var(--text)' }, v)]);
    }
    return texts;
  }
  // Under the scales, so that the numbers stay readable.
  const stem = svg.add('line', { y1: KNOB, y2: RULE, class: 'a bold' }), hair = svg.add('line', { y1: BAR + 18, y2: GRIP, class: 'b bold' });
  const cut = svg.add('clipPath', { id: 'slide-rule-cut' });
  cut.append(svg.add('rect', { x: 0, y: SLIDE - 2, width: 360, height: DEEP + 4 }));
  const window_ = svg.group({ 'clip-path': 'url(#slide-rule-cut)' }), slide = window_.group();
  slide.add('rect', { x: 4, y: SLIDE, width: 352, height: DEEP, rx: 4, class: 'a area' });
  const onSlide = scale(slide, RULE, -1);
  scale(svg, RULE, 1);
  const knobs = [[KNOB, 'a'], [GRIP, 'b']].map(([cy, c]) => [svg.add('circle', { cy, r: 14, class: `${c} halo` }), svg.add('circle', { cy, r: 8, class: `${c} grip` })]);

  stage.drawn(() => {
    const [la, lb] = [Math.log2(a), Math.log2(b)];
    [[LEFT, la], [LEFT + la * STEP, lb]].forEach(([x, long], i) => {
      svg.set(lengths[i][0], { x, width: long * STEP });
      svg.set(lengths[i][1], { x: x + long * STEP / 2 }, `${exact(long) ? '' : '≈ '}${say(long, 1)}`);
      svg.show(lengths[i][0], long > 0);
      svg.show(lengths[i][1], long * STEP > 38);
    });
    svg.set(slide.root, { transform: `translate(${la * STEP} 0)` });
    for (const [v, text] of onSlide) svg.show(text, X(v) + la * STEP < 348);
    svg.set(stem, { x1: X(a), x2: X(a) });
    svg.set(hair, { x1: X(a * b), x2: X(a * b) });
    knobs.forEach((two, i) => { for (const c of two) svg.set(c, { cx: X(i ? a * b : a) }); });
  });
  const log = (v) => `log₂ ${say(v)} ${is(Math.log2(v), 1)}`;
  stage.numbers(() => `**[a:${say(a)}] · [b:${say(b)}] = ${say(a * b)}** | [a:${log(a)}] | [b:${log(b)}] | ${log(a * b)}`);
  // The line stays on the rule: a slide that is pulled far out takes it to a smaller number.
  const setA = (v) => { a = near(v, 32); b = near(b, 64 / a); }, setB = (v) => { b = near(v, 64 / a); };
  stage.handle({ at: () => [X(a), KNOB], to: (x) => setA(back(x)), way: 'sideways', axes: [{ label: 'The slide: where its 1 is', min: 0, max: PLACES.indexOf(32), step: 1, get: () => PLACES.indexOf(a), set: (i) => setA(PLACES[Math.round(i)]), say: () => say(a) }] });
  stage.handle({ at: () => [X(a * b), GRIP], to: (x) => setB(back(x) / a), way: 'sideways', axes: [{ label: 'The line: its number on the slide', min: 0, max: PLACES.length - 1, step: 1, get: () => PLACES.indexOf(b), set: (i) => setB(PLACES[Math.round(i)]), say: () => say(b) }] });
  const set = (...to) => () => { [a, b] = to; stage.update(); };
  return {
    checks: { whole: () => a === 4 && b === 8, between: () => (a === 3 && b === 5) || (a === 5 && b === 3), divide: () => a === 8 && b === 6 },
    solve: { whole: set(4, 8), between: set(3, 5), divide: set(8, 6) },
  };
});
