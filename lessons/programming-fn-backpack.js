// A function that is made in a call, and takes the box n of this call along. A finger pulls it out of the call, by a name of its own each time.
visual('programming-fn-backpack', (stage) => {
  const W = 360, H = 274, IN = [286, 78], BOXIN = [170, 78], Y = [174, 238], NAMES = ['a', 'b'], COLORS = ['a', 'd'], STEP = 128, BOX = 226;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  let n, gave, pull, line, last; // n: what is in the box of a and of b, null without a function. gave: what the last call gave back
  const start = () => { [n, gave, pull, line, last] = [[null, null], [null, null], null, 'make() runs, and has made n and step', -1]; };
  start();
  const over = (x, y) => (y > 142 ? (y < 206 ? 0 : 1) : -1);
  function take(i) {
    if (i < 0) return;
    n[i] = 0;
    gave[i] = null;
    last = i;
    line = `${NAMES[i]} = make()`;
  }
  function call(i) {
    if (n[i] === null) { line = `there is no ${NAMES[i]} yet`; return; }
    gave[i] = ++n[i];
    line = `${NAMES[i]}() gave ${n[i]}`;
  }
  const svg = stage.svg(W, H, 'A call of the function make with a box n and a function step in it, and below it places for the names a and b'), shapes = svg.group();
  const card = (x, y, c, held) => {
    shapes.add('rect', { x: x - 36, y: y - 20, width: 72, height: 40, rx: 11, class: c, style: `fill:color-mix(in srgb, var(--c) ${held ? 44 : 28}%, var(--card));stroke-width:${held ? 3 : 2}` });
    shapes.add('text', { x, y: y + 5, class: 'middle', style: `${MONO};font-weight:700` }, 'step');
  };
  const box = (x, y, value, c) => {
    shapes.add('rect', { x: x - 30, y: y - 20, width: 60, height: 40, rx: 4, class: `${c} bold`, style: 'fill:var(--card)' });
    shapes.add('text', { x, y: y + 6, class: 'middle', style: `${MONO};font-size:16px;font-weight:600` }, `n ${value}`);
  };
  stage.drawn(() => {
    if (pull && !stage.held) { take(over(pull.x, pull.y)); pull = null; }
    shapes.clear();
    const aim = pull ? over(pull.x, pull.y) : -1, out = pull && pull.y > 128;
    shapes.add('rect', { x: 4, y: 6, width: 352, height: 118, rx: 16, class: `f ${out ? 'dashed' : 'bold'}`, style: out ? null : 'fill:var(--tile)' });
    shapes.add('text', { x: 16, y: 30, style: `${MONO};font-weight:700` }, out ? 'make()  is over' : last < 0 ? 'make()' : 'make()  once more');
    NAMES.forEach((name, i) => {
      const y = Y[i], c = COLORS[i];
      shapes.add('rect', { x: 4, y: y - 27, width: 352, height: 54, rx: 14, class: aim === i ? 'e heavy' : 'f dashed' });
      shapes.add('text', { x: 24, y: y + 6, class: 'middle', style: `${MONO};font-size:18px;font-weight:700` }, name);
      if (n[i] === null || aim === i) return;
      shapes.arrow(`${c} bold`).to(40, y, STEP - 38, y);
      shapes.add('path', { d: `M${STEP + 36} ${y}H${BOX - 30}`, class: 'b heavy' });
      card(STEP, y, c);
      box(BOX, y, n[i], 'b');
      if (gave[i] !== null) shapes.add('text', { x: 348, y: y + 6, class: `${c} end strong` }, `gave ${gave[i]}`);
    });
    // The one that the next pull takes, with its box on a string: the box comes along once the function is far enough.
    const [x, y] = pull ? [pull.x, pull.y] : IN, far = Math.hypot(BOXIN[0] - x, BOXIN[1] - y), long = Math.min(far, IN[0] - BOXIN[0]);
    const [bx, by] = far ? [x + (BOXIN[0] - x) * long / far, y + (BOXIN[1] - y) * long / far] : BOXIN;
    shapes.add('path', { d: `M${x} ${y}L${bx} ${by}`, class: 'b heavy' });
    box(limit(bx, 34, W - 34), by, 0, 'b');
    card(x, y, 'e', !!pull);
  });
  stage.handle({
    at: () => (pull ? [pull.x, pull.y] : IN), to: (x, y) => { pull = { x: limit(x, 40, W - 40), y: limit(y, 28, H - 24) }; },
    axes: [{ label: 'Take the function out: 1 by the name a, 2 by the name b', min: 0, max: 2, step: 1, get: () => last + 1, set: (v) => take(Math.round(v) - 1), say: (v) => (v ? `by the name ${NAMES[v - 1]}` : 'in the call') }],
  });
  stage.numbers(() => `\`${line}\``.replace(/^`(make\(\) runs.*|there is.*)`$/, '$1'));
  stage.buttons([['a()', () => call(0)], ['b()', () => call(1)], ['Start again', start]]);
  const drag = (film, i) => film.move(IN, [STEP, Y[i]], 1.2);
  return {
    checks: { out: () => !stage.held && n[0] !== null, three: () => n[0] >= 3, second: () => !stage.held && n[0] !== null && n[1] >= 2 },
    solve: {
      out: () => { start(); take(0); stage.update(); },
      three: () => { start(); take(0); for (let k = 0; k < 3; k++) call(0); stage.update(); },
      second: () => { if (n[0] === null) { n[0] = 3; gave[0] = 3; } take(1); call(1); call(1); stage.update(); },
    },
    film: {
      out: (film) => drag(film, 0),
      three: async (film) => { if (n[0] === null) await drag(film, 0); while (n[0] < 3) await film.press('a()', 0.25); },
      second: async (film) => { if (n[0] === null) { await drag(film, 0); await film.press('a()', 0.2); } await drag(film, 1); await film.press('b()', 0.3); await film.press('b()', 0.5); },
    },
  };
});
