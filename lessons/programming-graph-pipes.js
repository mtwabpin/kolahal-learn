// As much as fits through: pipes from a lake to a town. The largest flow is found by pushing water along free ways, and the narrowest cut shows itself (Ford-Fulkerson).
visual('programming-graph-pipes', (stage) => {
  const W = 360, H = 286, U = 3, MOST = 9; // a pipe is U units wide for each bucket a second
  const AT = { Lake: [34, 142], A: [132, 48], B: [132, 236], C: [250, 48], D: [250, 236], Town: [326, 142] };
  const PIPES = [['Lake', 'A'], ['Lake', 'B'], ['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'Town'], ['D', 'Town']];
  const START = [7, 4, 2, 3, 2, 5, 6, 6], wide = [...START];
  /** The largest flow: as long as there is a way with room from the lake to the town, one bucket more goes along it. Water in a pipe can also be sent back. */
  function flow(widths = wide) {
    const through = widths.map(() => 0);
    for (let sum = 0; ; sum++) {
      const from = { Lake: null }, list = ['Lake'];
      while (list.length) {
        const here = list.shift();
        PIPES.forEach(([a, b], i) => {
          if (a === here && !(b in from) && through[i] < widths[i]) { from[b] = [i, 1, a]; list.push(b); }
          if (b === here && !(a in from) && through[i] > 0) { from[a] = [i, -1, b]; list.push(a); }
        });
      }
      // No way is left: the pipes that lead out of what can still be reached are the narrowest cut.
      if (!from.Town) return { sum, through, cut: PIPES.map(([a, b], i) => i).filter((i) => PIPES[i][0] in from && !(PIPES[i][1] in from)) };
      for (let p = 'Town'; from[p]; p = from[p][2]) through[from[p][0]] += from[p][1];
    }
  }
  const middle = (i) => [0, 1].map((k) => (AT[PIPES[i][0]][k] + AT[PIPES[i][1]][k]) / 2);
  const svg = stage.svg(W, H, 'Pipes of different widths from a lake over four places to a town, with the water that flows in them'), shapes = svg.group();
  stage.drawn(() => {
    shapes.clear();
    const { through, cut } = flow();
    PIPES.forEach(([a, b], i) => {
      const [[x1, y1], [x2, y2]] = [AT[a], AT[b]], line = (w, more) => shapes.add('line', { x1, y1, x2, y2, ...more, style: `stroke-width:${w};stroke-linecap:butt${more.style ?? ''}` });
      line(wide[i] * U + 4, { class: cut.includes(i) ? 'c' : 'f' });
      line(wide[i] * U, { style: ';stroke:var(--card)' });
      if (through[i]) line(through[i] * U, { class: 'a', 'stroke-opacity': 0.75 });
    });
    PIPES.forEach(([a, b], i) => {
      const [x, y] = middle(i), red = cut.includes(i), [[x1, y1], [x2, y2]] = [AT[a], AT[b]], l = Math.hypot(x2 - x1, y2 - y1), [u, v] = [(x2 - x1) / l, (y2 - y1) / l];
      // A small arrow shows which way the pipe leads.
      const p = (t, s) => `${round(x + u * t - v * s, 1)} ${round(y + v * t + u * s, 1)}`;
      shapes.add('circle', { cx: x, cy: y, r: 11, class: 'e grip' });
      shapes.add('path', { d: `M${p(-4, -5)}L${p(5, 0)}L${p(-4, 5)}`, style: 'stroke:var(--card);stroke-width:2.5' });
      // The numbers stand on the outer side of the pipe.
      const [tx, ty, side] = [[x - 12, y - 14, 'end'], [x - 12, y + 24, 'end'], [x - 20, y + 5, 'end'], [x, y - 24, 'middle'], [x + 17, y + 3, ''], [x, y + 34, 'middle'], [x + 12, y - 14, ''], [x + 12, y + 24, '']][i];
      shapes.add('text', { x: tx, y: ty, class: `${red ? 'c' : ''} strong ${side}` }, `${through[i]}/${wide[i]}`);
    });
    for (const [name, [cx, cy]] of Object.entries(AT)) {
      const end = name.length > 1, r = end ? 27 : 15;
      shapes.add('circle', { cx, cy, r, style: 'fill:var(--card);stroke:none' });
      shapes.add('circle', { cx, cy, r, class: `${end ? 'a' : 'f'} area bold` });
      shapes.add('text', { x: cx, y: cy + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, name);
    }
  });
  PIPES.forEach(([a, b], i) => {
    let from = null; // how wide it was when the finger came
    stage.handle({
      at: () => middle(i), way: 'upright',
      to: (x, y) => { if (!from || !from.held) from = { held: true, w: wide[i] }; wide[i] = limit(from.w + Math.round((middle(i)[1] - y) / 9), 1, MOST); },
      axes: [{ label: `Width of the pipe from ${a} to ${b}`, min: 1, max: MOST, step: 1, get: () => wide[i], set: (v) => { wide[i] = v; } }],
    });
    stage.again.push(() => { if (!stage.held) from = null; });
  });
  stage.numbers(() => { const { sum, cut } = flow(); return `[a:${sum} ${sum === 1 ? 'bucket' : 'buckets'} a second arrive] | [c:narrowest cut: ${cut.length > 1 ? `${cut.map((i) => wide[i]).join(' + ')} = ` : ''}${sum}]`; });
  stage.buttons([['Start again', () => { wide.splice(0, 8, ...START); }]]);
  const SUM = flow(START).sum;
  /** A pipe that got wider by 2 or more, and nothing came of it. */
  const useless = () => wide.some((w, i) => w >= START[i] + 2 && !flow().cut.includes(i) && flow().sum === flow(wide.map((v, k) => (k === i ? START[i] : v))).sum);
  const set = (list) => () => { wide.splice(0, 8, ...list); stage.update(); };
  const GOAL = { more: [7, 4, 2, 5, 2, 5, 6, 6], useless: [7, 4, 2, 5, 2, 8, 6, 6], twelve: [8, 4, 2, 6, 2, 6, 6, 6] };
  const film = (name) => async (film) => { for (const [i, w] of GOAL[name].entries()) if (wide[i] !== w) await film.set(i, w); };
  return {
    checks: { more: () => !stage.held && flow().sum > SUM, useless: () => !stage.held && useless(), twelve: () => !stage.held && flow().sum >= 12 },
    solve: { more: set(GOAL.more), useless: set(GOAL.useless), twelve: set(GOAL.twelve) },
    film: { more: film('more'), useless: film('useless'), twelve: film('twelve') },
  };
});
