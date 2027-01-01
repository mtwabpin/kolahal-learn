// Two things at once: two signals, each with an answer. Seeing and doing can overlap, choosing can't, so the second choice waits for the first. A finger
// pulls the second signal toward the first, and shortens the first choice, as practice does. Below, how long the second answer takes.
visual('people-attention-two-things', (stage) => {
  const W = 360, H = 326, SEE = 100, DO = 100, SECOND = 200, LEFT = 14, SCALE = 0.3, X = (ms) => LEFT + ms * SCALE, ROWS = [58, 128];
  const UPPER = ROWS[0] - 22, LOWER = ROWS[1] + 24; // where the two points for the finger are
  let gap = 200, first = 300; // gap: from the first signal to the second. first: how long the first choice takes. All in ms
  const wait = () => Math.max(0, SEE + first - (gap + SEE)), answer = (g = gap) => SEE + Math.max(0, first - g) + SECOND + DO;
  const svg = stage.svg(W, H, 'Two rows of bars along time, seeing, choosing and doing, and below the time that the second answer takes');
  const shapes = svg.group(), name = (x, y, t) => svg.add('text', { x, y }, t);
  name(LEFT, 12, 'a light: press with the left hand');
  name(LEFT, 97, 'a tone: press with the right hand');
  const plot = stage.plot({ svg, x: [0, 800], y: [0, 800], box: [44, 194, 348, 290], xStep: 200, yStep: 400 });
  name(44, 186, 'time to the second answer, in ms');
  name(112, 322, 'ms between the two signals');
  const line = plot.curve((g) => answer(g), 'b bold'), dot = svg.add('circle', { r: 6, class: 'b dot' });
  const grips = ['b', 'a'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  function draw() {
    shapes.clear();
    const bar = (row, from, long, c, word, part) => {
      const y = ROWS[row];
      if (long <= 0) return;
      shapes.add('rect', { x: X(from), y: y - 15, width: Math.max(1, long * SCALE - 1.5), height: 30, rx: 6, class: c, style: `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))${word === 'waits' ? ';stroke-dasharray:3 5' : ''}` });
      if (long * SCALE > word.length * 7.2) shapes.add('text', { x: X(from + long / 2) - 1, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600;font-size:12px' }, word);
    };
    const w = wait(), free = SEE + first;
    // The time in which the first choice is made goes through both rows.
    shapes.add('rect', { x: X(SEE), y: 40, width: first * SCALE, height: 104, rx: 6, class: 'a area plain', style: 'fill-opacity:.1' });
    bar(0, 0, SEE, 'f', 'see', 20); bar(0, SEE, first, 'a', 'choose', 48); bar(0, free, DO, 'f', 'do', 20);
    bar(1, gap, SEE, 'f', 'hear', 20); bar(1, gap + SEE, w, 'c', 'waits', 12); bar(1, gap + SEE + w, SECOND, 'b', 'choose', 48); bar(1, gap + SEE + w + SECOND, DO, 'f', 'do', 20);
    for (const c of grips[0]) svg.set(c, { cx: X(gap), cy: LOWER });
    for (const c of grips[1]) svg.set(c, { cx: X(free), cy: UPPER });
    line.redo((g) => answer(g));
    svg.set(dot, { cx: plot.X(gap), cy: plot.Y(answer()) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Between the signals: ${gap} ms | the second waits [c:${wait()} ms]`);
  const setGap = (v) => { gap = limit(snap(v, 10), 0, 700); }, setFirst = (v) => { first = limit(snap(v, 10), 50, 400); };
  stage.handle({ at: () => [X(gap), LOWER], way: 'sideways', to: (x) => setGap((x - LEFT) / SCALE), axes: [{ label: 'Time between the two signals', min: 0, max: 700, step: 10, get: () => gap, set: setGap, say: (v) => `${v} milliseconds` }] });
  stage.handle({ at: () => [X(SEE + first), UPPER], way: 'sideways', to: (x) => setFirst((x - LEFT) / SCALE - SEE), axes: [{ label: 'How long the first choice takes', min: 50, max: 400, step: 10, get: () => first, set: setFirst, say: (v) => `${v} milliseconds` }] });
  const go = (g, f) => () => { gap = g; first = f; stage.update(); }, still = () => !stage.held;
  return {
    checks: { apart: () => still() && wait() === 0 && gap >= 250, close: () => still() && gap <= 30 && first > 120, practice: () => still() && gap <= 30 && first <= 120 },
    solve: { apart: go(450, 300), close: go(0, 300), practice: go(0, 100) },
  };
});
