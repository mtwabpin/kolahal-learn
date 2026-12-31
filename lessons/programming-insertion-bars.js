// Insertion sort: the next bar is pulled to the left past the higher ones. Dots under a bar count the comparisons it took.
visual('programming-insertion-bars', (stage) => {
  const W = 360, H = 266, N = 8, SLOT = 43, BASE = 158, DOTS = 176;
  const ORDERS = [[5, 2, 7, 1, 8, 4, 3, 6], [1, 2, 3, 4, 5, 6, 7, 8], [8, 7, 6, 5, 4, 3, 2, 1]];
  let which = 0, bars, next, place, made; // next: how many are in order. place: where the bar is that is being put in. made: comparisons for each
  let pulled = null, pullX = 0;
  function start() { bars = [...ORDERS[which]]; next = place = 1; made = Array(N).fill(0); }
  start();
  const total = () => made.reduce((a, b) => a + b, 0), done = () => next >= N;
  const settle = () => { next++; place = next; };
  /** One comparison with the neighbor on the left: past it, or in place. */
  function compare() {
    if (done()) return;
    made[next]++;
    if (bars[place - 1] < bars[place]) { settle(); return; }
    [bars[place - 1], bars[place]] = [bars[place], bars[place - 1]];
    place--;
    if (place === 0) settle();
  }

  const svg = stage.svg(W, H, 'Eight bars of different height. The ones on the left are in order, and the next one is to be put in');
  const X = (i) => 29.5 + i * SLOT, high = (v) => 16 + v * 16;
  const shapes = svg.group();
  const barAt = () => (pulled === next ? pullX : X(place));
  function draw() {
    if (!stage.held) pulled = null;
    shapes.clear();
    shapes.add('line', { x1: 6, x2: W - 6, y1: BASE, y2: BASE, class: 'axis' });
    bars.forEach((v, i) => {
      const now = !done() && i === place, x = now ? barAt() : X(i), sorted = i < next + (place < next ? 1 : 0);
      shapes.add('rect', { x: x - 17, y: BASE - high(v), width: 34, height: high(v), rx: 5, class: now ? 'e area bold' : sorted ? 'd area' : 'f area', style: now || sorted ? '' : 'fill-opacity:.15' });
      shapes.add('text', { x, y: BASE - 9, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, v);
    });
    // The comparisons, under the place where each bar came from.
    made.forEach((count, i) => { for (let k = 0; k < count; k++) shapes.add('circle', { cx: X(i), cy: DOTS + k * 12, r: 4, class: `${i === next ? 'e' : 'b'} solid plain` }); });
    if (!total()) shapes.add('text', { x: W / 2, y: DOTS + 34, class: 'middle' }, 'Each comparison leaves a dot here');
    if (!done()) {
      const x = barAt(), y = BASE - high(bars[place]) / 2 - 8;
      shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
      shapes.add('path', { d: `M${x - 21} ${y - 5}L${x - 27} ${y}L${x - 21} ${y + 5}`, class: 'e bold' });
    }
  }
  stage.drawn(draw);
  const grip = stage.handle({
    at: () => (done() ? [X(N - 1), BASE - 40] : [barAt(), BASE - high(bars[place]) / 2 - 8]), way: 'sideways',
    to: (x) => {
      if (done()) return;
      if (pulled === null) pulled = next;
      if (pulled !== next) return; // it is in its place: the next bar is another pull
      const mine = next;
      while (next === mine && x < X(place) - SLOT / 2) compare();
      pullX = next === mine ? limit(x, X(place) - SLOT / 2, X(place) + SLOT / 2) : 0;
      if (next !== mine) pulled = mine;
    },
    axes: [{ label: 'Comparisons made', min: 0, max: 28, step: 1, get: total, set: (v) => { start(); while (!done() && total() < v) compare(); } }],
  });
  stage.numbers(() => `${total()} ${total() === 1 ? 'comparison' : 'comparisons'} | ${done() ? '**All in order**' : `${next} of ${N} in order`}`);
  stage.again.push(() => grip.show(!done()));
  stage.buttons([['Compare once', compare], ['Start again', start]]);
  stage.choice({ label: 'The order at the start', options: ['Mixed', 'In order', 'Backwards'], get: () => which, set: (i) => { which = i; start(); } });
  const solve = (i) => () => { which = i; start(); while (!done()) compare(); stage.update(); };
  const check = (i) => () => which === i && done();
  return { checks: { mixed: check(0), ordered: check(1), backwards: check(2) }, solve: { mixed: solve(0), ordered: solve(1), backwards: solve(2) } };
});
