// Four calls in a row. A finger changes their order: a pure function gives each call the same result as before, and one that uses a count from outside doesn't.
visual('programming-fn-swap-calls', (stage) => {
  const W = 360, H = 306, NUMS = [2, 5, 2, 3], Y = (k) => 46 + k * 59, CARD = 64, LANE = 306;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  let mode = 0, order = [0, 1, 2, 3], pull = null; // mode 1: f counts its calls in a variable outside. order: the cards from first to last
  const result = (k, list = order) => NUMS[list[k]] * (mode ? k + 1 : 2), sum = () => order.reduce((t, _, k) => t + result(k), 0);
  function move(i, k) {
    order = order.filter((c) => c !== i);
    order.splice(k, 0, i);
  }
  const svg = stage.svg(W, H, 'Four calls of a function, one below the other, each with its result'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) pull = null;
    shapes.clear();
    if (mode) {
      shapes.add('path', { d: `M${LANE} 14V${Y(3) + 20}`, class: 'b heavy' });
      for (let k = 0; k < 4; k++) {
        shapes.arrow('b bold').to(LANE - 4, Y(k) - 9, 210, Y(k) - 9);
        shapes.arrow('b bold').to(210, Y(k) + 9, LANE - 4, Y(k) + 9);
      }
      for (let k = 0; k <= 4; k++) {
        const y = Y(k) - 29;
        shapes.add('rect', { x: LANE - 46, y: y - 12, width: 92, height: 24, rx: 12, class: 'b bold', style: 'fill:color-mix(in srgb, var(--c) 22%, var(--card))' });
        shapes.add('text', { x: LANE, y: y + 5, class: 'middle', style: `${MONO};font-size:13px` }, `count ${k}`);
      }
    }
    const first = [...order].sort((a, b) => (a === pull?.i) - (b === pull?.i));
    for (const i of first) {
      const k = order.indexOf(i), held = pull?.i === i, y = held ? pull.y : Y(k), c = NUMS[i] === 5 ? 'e' : 'a';
      shapes.add('rect', { x: CARD - 58, y: y - 22, width: 116, height: 44, rx: 12, class: c, style: `fill:color-mix(in srgb, var(--c) ${held ? 42 : 24}%, var(--card));stroke-width:${held ? 3 : 1.5}` });
      for (const d of [-5, 0, 5]) shapes.add('path', { d: `M${CARD - 46} ${y + d}H${CARD - 32}`, class: 'f' });
      shapes.add('text', { x: CARD + 10, y: y + 6, class: 'middle', style: `${MONO};font-size:17px;font-weight:700` }, `f(${NUMS[i]})`);
      shapes.add('text', { x: 132, y: y + 6, style: `${MONO};font-size:17px` }, '→');
      shapes.add('text', { x: 178, y: y + 7, class: 'd middle', style: `${MONO};fill:var(--c);font-size:19px;font-weight:700` }, result(k));
    }
    if (mode) shapes.add('text', { x: 6, y: 278, style: MONO }, 'count += 1');
    shapes.add('text', { x: 6, y: mode ? 298 : 288, style: MONO }, mode ? 'return n * count' : 'return n * 2');
  });
  NUMS.forEach((n, i) => stage.handle({
    at: () => [CARD, pull?.i === i ? pull.y : Y(order.indexOf(i))], way: 'upright',
    to: (x, y) => { if (pull && pull.i !== i) return; pull = { i, y: limit(y, 24, Y(3) + 12) }; move(i, limit(Math.round((pull.y - Y(0)) / 59), 0, 3)); },
    axes: [{ label: `Place of the call f(${n})`, min: 1, max: 4, step: 1, get: () => order.indexOf(i) + 1, set: (v) => move(i, Math.round(v) - 1) }],
  }));
  stage.numbers(() => `all four together: [d:${sum()}]`);
  stage.choice({ label: 'What f does', options: ['Only the input', 'With a count'], get: () => mode, set: (v) => { mode = v; } });
  const nums = () => order.map((i) => NUMS[i]).join(''), set = (m, ...list) => () => { mode = m; order = list; stage.update(); };
  const drag = async (film, i, k) => { if (order.indexOf(i) !== k) await film.move([CARD, Y(order.indexOf(i))], [CARD, Y(k)], 1); };
  return {
    checks: { pure: () => !stage.held && !mode && NUMS[order[0]] === 5, last: () => !stage.held && mode === 1 && NUMS[order[3]] === 5, small: () => !stage.held && mode === 1 && nums() === '5322' },
    solve: { pure: set(0, 1, 0, 2, 3), last: set(1, 0, 2, 3, 1), small: set(1, 1, 3, 0, 2) },
    film: {
      pure: (film) => drag(film, 1, 0),
      last: async (film) => { await film.press('With a count', 0.5); await drag(film, 1, 3); await film.wait(0.4); },
      small: async (film) => { if (!mode) await film.press('With a count', 0.4); await drag(film, 1, 0); await drag(film, 3, 1); await film.wait(0.4); },
    },
  };
});
