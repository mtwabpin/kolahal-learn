// The digit sum: a number as beads on four rods. A bead that is moved to another rod changes the number by 9, 90, 99, 900 and so on, so
// the remainder when dividing by 9 stays, and it can only depend on how many beads there are.
visual('math-rem-bead-frame', (stage) => {
  const X = [48, 136, 224, 312], WORTH = [1000, 100, 10, 1], BASE = 254, TALL = 20, FULL = 9, MOST = 18;
  let beads = [2, 1, 3, 1], drag = null, last = null; // drag: { from, x, y } while a finger has a bead; last: how much the last move changed
  const count = (list = beads) => list.reduce((a, b) => a + b), value = (list = beads) => list.reduce((sum, b, i) => sum + b * WORTH[i], 0);
  const top = (i) => [X[i], BASE - (Math.max(beads[i], 1) - 0.5) * TALL];
  const nearest = (x) => X.reduce((best, v, i) => (Math.abs(v - x) < Math.abs(X[best] - x) ? i : best), 0);
  function move(from, to) {
    if (from === to || !beads[from] || beads[to] >= FULL) return;
    beads[from]--;
    beads[to]++;
    last = WORTH[to] - WORTH[from];
  }
  function setCount(n) {
    while (count() < n) beads[[3, 2, 1, 0].find((i) => beads[i] < FULL)]++;
    while (count() > n) beads[[3, 2, 1, 0].find((i) => beads[i] > 0)]--;
    last = null;
  }

  const svg = stage.svg(360, 306, 'Four rods with beads, for thousands, hundreds, tens and ones');
  const change = svg.add('text', { x: 180, y: 18, class: 'b strong middle' });
  for (const x of X) svg.add('line', { x1: x, x2: x, y1: BASE - FULL * TALL - 14, y2: BASE, class: 'f heavy' });
  svg.add('line', { x1: 12, x2: 348, y1: BASE + 3, y2: BASE + 3, class: 'f heavy' });
  const stack = svg.group(), digits = X.map((x) => svg.add('text', { x, y: 278, class: 'a strong middle', style: 'font-size:20px' }));
  X.forEach((x, i) => svg.add('text', { x, y: 298, class: 'middle' }, ['thousands', 'hundreds', 'tens', 'ones'][i]));
  const target = svg.add('rect', { width: 64, height: FULL * TALL + 18, y: BASE - FULL * TALL - 16, rx: 12, class: 'e dashed' });
  const held = svg.add('rect', { width: 56, height: TALL - 2, rx: 9, class: 'e solid' });
  stage.drawn(() => {
    stack.clear();
    beads.forEach((n, i) => {
      const rest = n - (drag?.from === i ? 1 : 0);
      for (let k = 0; k < rest; k++) stack.add('rect', { x: X[i] - 28, y: BASE - (k + 1) * TALL + 1, width: 56, height: TALL - 2, rx: 9, class: 'a', style: 'fill:color-mix(in srgb, var(--info) 55%, var(--card))' });
      // The bead on top is the one that can be taken.
      if (rest) stack.add('path', { d: `M${X[i] - 9} ${BASE - (rest - 0.5) * TALL}h18m-5 -4l5 4l-5 4m-8 0l-5 -4l5 -4`, class: 'a bold' });
      svg.set(digits[i], {}, n);
    });
    svg.show(held, drag);
    svg.show(target, drag && beads[nearest(drag.x)] < FULL);
    if (drag) {
      svg.set(held, { x: drag.x - 28, y: drag.y - TALL / 2 + 1 });
      svg.set(target, { x: X[nearest(drag.x)] - 32 });
    }
    svg.set(change, {}, last === null ? '' : `${last > 0 ? '+' : '−'}${Math.abs(last)} = ${last > 0 ? '' : '−'}9 · ${Math.abs(last) / 9}`);
  });
  stage.numbers(() => { const v = value(); return `[a:${v}] = 9 · ${Math.floor(v / 9)} + [c:${v % 9}] | remainder [c:${v % 9}]`; });
  const handles = X.map((x, i) => stage.handle({
    at: () => (drag?.from === i ? [drag.x, drag.y] : top(i)),
    to: (px, py) => { if (beads[i]) drag = { from: i, x: limit(px, 30, 330), y: limit(py, 40, BASE - 10) }; },
    axes: [{ label: `The top bead of the ${['thousands', 'hundreds', 'tens', 'ones'][i]}, to rod`, min: 1, max: 4, step: 1, get: () => i + 1, set: (v) => move(i, v - 1) }],
  }));
  // Let go: the bead falls onto the nearest rod.
  stage.again.push(() => {
    if (drag && !stage.held) {
      const { from, x } = drag;
      drag = null;
      move(from, nearest(x));
      stage.update();
    } else handles.forEach((h, i) => h.show(beads[i] > 0));
  });
  stage.stepper({ label: 'Beads', color: 'a', min: 1, max: MOST, get: () => count(), set: setCount });
  const steps = (...list) => () => { for (const [from, to] of list) move(from, to); stage.update(); };
  const carry = (...list) => async (film) => { for (const [from, to] of list) await film.move(top(from), [X[to], 60], 0.8); };
  return {
    checks: { ninety: () => last === -90, large: () => value() > 5000 && last !== null && !drag, nine: () => count() % 9 === 0 },
    solve: { ninety: steps([1, 2]), large: steps([2, 0], [2, 0], [2, 0]), nine: () => { setCount(9); stage.update(); } },
    film: { ninety: carry([1, 2]), large: carry([2, 0], [2, 0], [2, 0]) },
  };
});
