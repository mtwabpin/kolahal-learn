// Four times the data, half the spread: the people of a sample stand in a square, whose corner is pulled. The standard error goes
// with the side of the square, and the work with its area. The bell below shows how far the average of such a sample may be off.
visual('statistics-averages-square', (stage) => {
  const W = 360, H = 318, SPREAD = 60, MIDDLE = 250, LEFT = 14, TOP = 10, STEP = 14, MOST = 12, LOW = 284, HIGH = 206, X = (v) => W / 2 + (v - MIDDLE) * 1.36;
  let side = 2;
  const people = () => side * side, error = () => SPREAD / side;
  const svg = stage.svg(W, H, 'A square of dots, one for each person, and below it a bell curve that shows how far their average may be off');
  for (const k of [2, 4, 8, 12]) {
    svg.add('rect', { x: LEFT, y: TOP, width: k * STEP, height: k * STEP, rx: 4, class: 'f dashed', style: 'stroke-opacity:.7' });
  }
  const box = svg.add('rect', { x: LEFT, y: TOP, rx: 4, class: 'a area' }), dots = svg.add('path', { class: 'a', style: 'stroke-width:7' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const words = ['a strong', '', 'c strong'].map((c, i) => svg.add('text', { x: 212, y: [54, 84, 114][i], class: c }));
  for (let v = 150; v <= 350; v += 50) {
    svg.add('line', { x1: X(v), x2: X(v), y1: HIGH, y2: LOW, class: 'grid' });
    svg.add('text', { x: X(v), y: LOW + 18, class: 'middle' }, v === 350 ? '350 ms' : v);
  }
  const curve = svg.add('path', { class: 'e area' }), bar = svg.add('path', { class: 'c heavy' });
  svg.add('line', { x1: 14, x2: 346, y1: LOW, y2: LOW, class: 'axis' });

  function draw() {
    const end = side * STEP, se = error();
    svg.set(box, { width: end, height: end });
    svg.set(dots, { d: Array.from({ length: people() }, (_, i) => `M${LEFT + (i % side + 0.5) * STEP} ${TOP + (Math.floor(i / side) + 0.5) * STEP}h0`).join('') });
    for (const c of [halo, grip]) svg.set(c, { cx: LEFT + end, cy: TOP + end });
    svg.set(words[0], {}, `${people()} ${people() === 1 ? 'person' : 'people'}`);
    svg.set(words[1], {}, `side of the square: ${side}`);
    svg.set(words[2], {}, `60 ÷ ${side} ${is(se, 1)} ms`);
    // Every bell is drawn equally tall, so that only its width changes.
    const reach = Math.min(3.6 * se, 166 / 1.36);
    svg.set(curve, { d: Array.from({ length: 61 }, (_, k) => { const v = (k / 30 - 1) * reach; return `${k ? 'L' : `M${round(X(MIDDLE - reach), 1)} ${LOW}L`}${round(X(MIDDLE + v), 1)} ${round(LOW - (LOW - HIGH) * Math.exp(-((v / se) ** 2) / 2), 1)}`; }).join('') + `V${LOW}Z` });
    svg.set(bar, { d: `M${X(MIDDLE - se)} ${LOW - 8}H${X(MIDDLE + se)}` });
  }
  stage.drawn(draw);
  stage.numbers(() => `Single people: ± ${SPREAD} ms | average of ${people()}: [c:± ${say(error(), 1)} ms]`);
  const set = (v) => { side = limit(Math.round(v), 1, MOST); };
  stage.handle({
    at: () => [LEFT + side * STEP, TOP + side * STEP], to: (x, y) => set((x - LEFT + y - TOP) / 2 / STEP),
    axes: [{ label: 'Side of the square of people', min: 1, max: MOST, step: 1, get: () => side, set, say: (v) => `${v}, so ${v * v} people` }],
  });
  const go = (v) => () => { side = v; stage.update(); };
  return { checks: { half: () => side === 4, again: () => side === 8, five: () => side === MOST }, solve: { half: go(4), again: go(8), five: go(MOST) } };
});
