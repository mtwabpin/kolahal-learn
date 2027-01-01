// x · x = 3 · x as two rectangles with the same width x. They have equal areas at 3, and also at 0, where comparing the heights alone says no.
visual('math-rearrange-areas', (stage) => {
  let x = 4.5, only = 0;
  const U = 27, FLOOR = 168, L = 30, R = 212, FULL = 5;
  const svg = stage.svg(360, 226, 'Two rectangles of the same width: one as high as it is wide, the other 3 high');
  const shapes = svg.group(), grip = svg.group({ class: 'e' });
  svg.add('path', { d: `M14 ${FLOOR}H${R - 24}M${R - 10} ${FLOOR}H352`, class: 'axis' });
  grip.add('circle', { r: 14, class: 'halo' }); grip.add('circle', { r: 8, class: 'grip' });

  function draw() {
    shapes.clear();
    for (const [left, high, c, name] of [[L, x, 'a', 'x'], [R, 3, 'b', '3']]) {
      const wide = x * U, tall = high * U;
      if (!only && x) {
        shapes.add('rect', { x: left, y: FLOOR - tall, width: wide, height: tall, class: `${c} area` });
        // Squares of 1, to count.
        for (let k = 1; k < x; k++) shapes.add('path', { d: `M${left + k * U} ${FLOOR}v${-tall}`, class: c, style: 'stroke-opacity:.35;stroke-width:1' });
        for (let k = 1; k < high; k++) shapes.add('path', { d: `M${left} ${FLOOR - k * U}h${wide}`, class: c, style: 'stroke-opacity:.35;stroke-width:1' });
        if (x >= 2) shapes.add('text', { x: left + wide / 2, y: FLOOR - tall / 2 + 5, class: `${c} strong middle` }, say(x * high));
      }
      // The height: all that is left of a rectangle when its width is divided away.
      if (high) shapes.add('path', { d: `M${left} ${FLOOR}v${-tall}`, class: `${c} heavy` });
      if (only) shapes.add('path', { d: `M${left} ${FLOOR - tall}H${left === L ? 340 : left}`, class: `${c} dashed` });
      if (x || left === R) shapes.add('text', { x: left - 8, y: FLOOR - Math.max(tall, 12) / 2 + 5, class: `${c} strong end` }, name);
      if (left === R && x && !only) shapes.add('text', { x: left + Math.max(wide / 2, 4), y: FLOOR + 22, class: 'e strong middle' }, 'x');
    }
    svg.set(grip.root, { transform: `translate(${L + x * U} ${FLOOR})` });
    shapes.add('text', { x: L + x * U, y: FLOOR + 34, class: 'e strong middle' }, `x = ${say(x)}`);
  }
  stage.drawn(draw);
  const set = (v) => { x = limit(snap(v, 0.5), 0, FULL); };
  stage.handle({ at: () => [L + x * U, FLOOR], way: 'sideways', to: (px) => set((px - L) / U), axes: [{ label: 'Width x', min: 0, max: FULL, step: 0.5, get: () => x, set }] });
  const sign = (p, q) => (p === q ? '=' : p < q ? '<' : '>');
  stage.numbers(() => (only ? `heights: $\\a{${say(x)}} ${sign(x, 3)} \\b{3}$` : `areas: $\\a{${say(x)} \\cdot ${say(x)}} ${sign(x * x, 3 * x)} \\b{3 \\cdot ${say(x)}}$`));
  stage.choice({ label: 'What to compare', options: ['Compare the areas', 'Only the heights'], get: () => only, set: (i) => { only = i; } });
  const to = (...v) => () => { [x, only] = v; stage.update(); };
  return {
    checks: {
      three: () => !stage.held && !only && x === 3,
      zero: () => !stage.held && !only && x === 0,
      heights: () => !stage.held && only === 1 && x === 0,
    },
    solve: { three: to(3, 0), zero: to(0, 0), heights: to(0, 1) },
  };
});
