// Bubble sort: a frame around two neighbors is pulled up a column of bubbles, and the larger one goes up. Each pass is a column of its own, with a line for the way of each bubble.
visual('programming-bubble-passes', (stage) => {
  const W = 360, H = 304, N = 6, STEP = 44, ORDERS = [[4, 6, 2, 5, 1, 3], [6, 1, 2, 3, 4, 5], [2, 3, 4, 5, 6, 1]];
  const INK = 'stroke:none;fill:var(--text);font-size:15px;font-weight:600';
  let which = 0, rows, pass, at, swapped, over, looks; // rows[0] is the start, rows[pass] the column being worked on. at: the lower one of the two in the frame
  let pulled = null, pullY = 0; // the pass a finger began in: the next one is another pull
  function start() { rows = [[...ORDERS[which]], [...ORDERS[which]]]; [pass, at, swapped, over, looks, pulled] = [1, 0, 0, false, 0, null]; }
  start();
  const end = (p = pass) => N - p; // the last place that pass p compares
  /** One comparison. At the top of the pass the next one begins, unless nothing was swapped or nothing is left to compare. */
  function compare() {
    if (over) return;
    const row = rows[pass];
    looks++;
    if (row[at] > row[at + 1]) { [row[at], row[at + 1]] = [row[at + 1], row[at]]; swapped++; }
    if (++at < end()) return;
    if (!swapped || end() === 1) { over = true; return; }
    rows.push([...row]);
    [pass, at, swapped] = [pass + 1, 0, 0];
  }
  const passes = () => (over ? pass : pass - 1);

  const svg = stage.svg(W, H, 'A column of six bubbles with the numbers 1 to 6, and beside it a column for each pass, with lines that show where each bubble went');
  const X = (p) => 30 + p * 58, Y = (i) => 266 - i * STEP, size = (v) => 9.5 + v * 1.5, shapes = svg.group();
  const middle = () => Y(at + 0.5), tint = (v) => (v === N ? 'b' : v === 1 ? 'a' : 'f');
  stage.drawn(() => {
    if (!stage.held) pulled = null;
    shapes.clear();
    rows.forEach((row, p) => {
      shapes.add('text', { x: X(p), y: 300, class: 'middle' }, p ? `pass ${p}` : 'start');
      if (!p) return;
      // What is in its place for good: what the passes before have brought up, and this one when it is through.
      const safe = over && p === pass ? N : p < pass ? p : p - 1;
      if (safe) shapes.add('rect', { x: X(p) - 23, y: Y(N - 1) - 21, width: 46, height: safe * STEP - 2, rx: 12, class: 'd area plain', style: 'fill-opacity:.2' });
      for (const v of [2, 3, 4, 5, 1, N]) {
        const from = Y(rows[p - 1].indexOf(v)), to = Y(row.indexOf(v));
        shapes.add('path', { d: `M${X(p - 1)} ${from}C${X(p - 1) + 29} ${from} ${X(p) - 29} ${to} ${X(p)} ${to}`, class: `${tint(v)} ${tint(v) === 'f' ? '' : 'bold'}`, style: tint(v) === 'f' ? 'stroke-opacity:.5' : '' });
      }
    });
    rows.forEach((row, p) => row.forEach((v, i) => {
      shapes.add('circle', { cx: X(p), cy: Y(i), r: size(v), class: 'plain', style: 'fill:var(--card)' });
      shapes.add('circle', { cx: X(p), cy: Y(i), r: size(v), class: `${tint(v)} area` });
      shapes.add('text', { x: X(p), y: Y(i) + 5, class: 'middle', style: INK }, v);
    }));
    if (!over) {
      shapes.add('rect', { x: X(pass) - 22, y: middle() - STEP + 2, width: 44, height: STEP * 2 - 4, rx: 14, class: 'e bold' });
      const y = pulled === pass ? pullY : middle(), x = X(pass) + 22;
      shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
      shapes.add('path', { d: `M${x + 13} ${y - 1}l5 -6l5 6`, class: 'e bold' });
    }
  });
  const grip = stage.handle({
    at: () => (over ? [X(pass), Y(2)] : [X(pass) + 22, pulled === pass ? pullY : middle()]), way: 'upright',
    to: (x, y) => {
      if (over) return;
      pulled ??= pass;
      const mine = pulled;
      while (!over && pass === mine && y < middle() - STEP / 2) compare();
      pullY = pass === mine ? limit(y, middle() - STEP / 2, middle() + STEP / 2) : 0;
    },
    axes: [{ label: 'Comparisons made', min: 0, max: 15, step: 1, get: () => looks, set: (v) => { start(); while (!over && looks < v) compare(); } }],
  });
  stage.again.push(() => grip.show(!over));
  stage.numbers(() => `${looks} ${looks === 1 ? 'comparison' : 'comparisons'} | ${over ? '**All in order**' : `pass ${pass}: ${swapped} ${swapped === 1 ? 'swap' : 'swaps'}`}`);
  stage.buttons([['Compare once', compare], ['Start again', start]]);
  stage.choice({ label: 'The order at the start', options: ['Mixed', '6 first', '1 last'], get: () => which, set: (i) => { which = i; start(); } });
  const sort = (i) => () => { which = i; start(); while (!over) compare(); stage.update(); };
  return {
    checks: { once: () => passes() >= 1, mixed: () => which === 0 && over, large: () => which === 1 && over, small: () => which === 2 && over },
    solve: { once: () => { which = 0; start(); while (pass === 1) compare(); stage.update(); }, mixed: sort(0), large: sort(1), small: sort(2) },
  };
});
