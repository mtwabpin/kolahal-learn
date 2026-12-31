// The fundamental theorem: above a curve f with the area from 0 to x, below that area as a curve A that the finger draws.
// Both have the same scale, so the height of f above is the same piece as the rise of A over one step to the side.
visual('math-area-so-far', (stage) => {
  const END = 6, UNIT = 19;
  const f = (t) => (t - 2) * (t - 5) / 2;
  const A = (x) => x ** 3 / 6 - 7 * x ** 2 / 4 + 5 * x;
  let x = 0.8, seen = x;
  const svg = stage.svg(360, 320, 'Above the curve f with the area from 0 to x filled, below the area so far as a curve A');
  const top = stage.plot({ svg, x: [0, END], y: [-1.6, 5.4], box: [34, 8, 340, 8 + 7 * UNIT], xName: 't', xStep: 1, yStep: 2 });
  const low = stage.plot({ svg, x: [0, END], y: [0, 5.6], box: [34, 192, 340, 192 + 5.6 * UNIT], xName: 'x', xStep: 1, yStep: 2 });
  const plus = top.area((t) => Math.max(f(t), 0), 0, x, 'd area plain'), minus = top.area((t) => Math.min(f(t), 0), 0, x, 'c area plain');
  top.curve(f, 'a bold');
  const drawn = low.curve(A, 'd bold', 0, x);
  const link = svg.add('line', { class: 'dashed' });
  const height = svg.add('line', { class: 'b heavy' });
  const run = svg.add('line', { class: 'f' }), slope = svg.add('line', { class: 'b bold' }), rise = svg.add('line', { class: 'b heavy' });
  const words = svg.group();
  words.add('text', { x: 58, y: 34, class: 'a strong' }, 'f');
  const nameA = words.add('text', { class: 'd strong' }, 'A');
  const letter = [0, 1].map(() => words.add('text', { class: 'b strong' }, 'f(x)')), one = words.add('text', { class: 'middle' }, '1');
  const spot = svg.add('circle', { r: 5, class: 'd dot' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  function draw() {
    seen = Math.max(seen, x);
    // Near the right end the step goes to the left, so that it stays in the picture.
    const side = x > 4.6 ? -1 : 1, h = f(x), px = top.X(x), y = low.Y(A(x)), far = low.X(x + side), tip = y - side * h * UNIT;
    plus.redo(undefined, 0, x);
    minus.redo(undefined, 0, x);
    drawn.redo(A, 0, seen);
    svg.set(link, { x1: px, x2: px, y1: top.top, y2: low.bottom });
    svg.set(height, { x1: px, x2: px, y1: top.Y(0), y2: top.Y(h) });
    svg.set(run, { x1: px, x2: far, y1: y, y2: y });
    svg.set(rise, { x1: far, x2: far, y1: y, y2: tip });
    svg.set(slope, { x1: px, y1: y, x2: far, y2: tip });
    const tall = Math.abs(h) > 0.9;
    svg.set(letter[0], { x: px + (h < 0 ? 16 : 8), y: h < 0 ? top.Y(0) - 8 : top.Y(h / 2) + 5 });
    svg.set(letter[1], { x: far + side * 8, y: (y + tip) / 2 + 5, class: `b strong ${side < 0 ? 'end' : ''}` });
    svg.show(letter[0], tall && x < 5.4);
    svg.show(letter[1], tall);
    svg.set(one, { x: (px + far) / 2, y: side * h >= 0 ? y + 15 : y - 6 });
    svg.set(nameA, { x: low.X(0.35) + 14, y: low.Y(A(0.35)) + 8 });
    svg.show(nameA, x > 1.2 || x < 0.2);
    for (const c of [halo, grip]) svg.set(c, { cx: px, cy: top.Y(0) });
    svg.set(spot, { cx: px, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => `$x$ ${is(x, 1)} | [d:Area so far] ${is(A(x), 1)} | [b:f(x)] ${is(f(x), 1)}`);
  const set = (v) => { x = limit(snap(v, 0.05), 0, END); };
  stage.handle({
    at: () => [top.X(x), top.Y(0)], way: 'sideways', to: (px) => set(top.xAt(px)),
    axes: [{ label: 'x, where the area ends', min: 0, max: END, step: 0.05, get: () => x, set }],
  });
  const go = (v) => () => { set(v); stage.update(); };
  return {
    checks: { whole: () => x > 5.9, top: () => Math.abs(x - 2) < 0.08, steep: () => Math.abs(x - 3.5) < 0.13 },
    solve: { whole: go(6), top: go(2), steep: go(3.5) },
  };
});
