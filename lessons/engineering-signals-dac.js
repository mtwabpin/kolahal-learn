// Four switches on a ladder of resistors make a voltage, and it is compared with one that isn't known. By hand first, and then as a converter does it: the largest bit first.
visual('engineering-signals-dac', (stage) => {
  const TOP = 3.2, BITS = 4, INPUTS = [2.3, 1.3];
  let bit = [1, 1, 0, 0], which = 0, tried = []; // bit: from the one worth 1. tried: { level, kept } for each step of the converter
  const code = () => bit.reduce((n, b, i) => n + b * 2 ** i, 0), input = () => INPUTS[which];
  /** The voltages at the four nodes of the ladder, from the currents at each: R = 1 between nodes, 2 to each switch and at the left end. */
  function nodes() {
    const up = [], give = [];
    for (let i = 0; i < BITS; i++) { // each node is joined to the one before, so it is solved in one pass and back
      const own = 0.5 + (i ? 1 : 0.5) + (i < BITS - 1 ? 1 : 0), k = i ? 1 / up[i - 1] : 0;
      up.push(own - k);
      give.push(bit[i] * TOP / 2 + (i ? give[i - 1] * k : 0));
    }
    const v = [];
    for (let i = BITS - 1; i >= 0; i--) v[i] = (give[i] + (i < BITS - 1 ? v[i + 1] : 0)) / up[i];
    return v;
  }
  const out = () => round(nodes()[BITS - 1], 6);

  const W = 360, H = 322, X = (i) => 76 + i * 70, LINE = 34, svg = stage.svg(W, H, 'A ladder of resistors with four switches, and below it its voltage beside the one that is measured');
  stage.view.root.setAttribute('role', 'group');
  const wires = svg.group(), box = (x, y, w, h) => wires.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 2, class: 'f bold', style: 'fill:var(--card)' });
  wires.add('path', { d: `M20 78V${LINE}H336`, class: 'f bold' });
  wires.add('path', { d: 'M10 78H30M14 83H26M18 88H22', class: 'f bold' });
  box(20, 56, 14, 26);
  wires.add('text', { x: 32, y: 61 }, '2R');
  for (let i = 0; i < BITS; i++) {
    wires.add('path', { d: `M${X(i)} ${LINE}V98`, class: 'f bold' });
    box(X(i), 60, 14, 26);
    wires.add('text', { x: X(i) + 12, y: 65 }, '2R');
    wires.add('circle', { cx: X(i), cy: LINE, r: 4, class: 'f solid' });
    if (i) { box(X(i) - 35, LINE, 32, 14); wires.add('text', { x: X(i) - 35, y: 20, class: 'middle' }, 'R'); }
  }
  // The two rails that a switch can lead to.
  wires.add('path', { d: `M52 122H${X(3) + 24}`, class: 'b bold' });
  wires.add('text', { x: 46, y: 127, class: 'b end strong' }, '3.2 V');
  const arms = [0, 1, 2, 3].map((i) => ({ arm: svg.add('path'), foot: svg.add('path', { class: 'f' }), name: svg.add('text', { x: X(i), y: 146, class: 'middle strong' }) }));
  arms.forEach((_, i) => {
    const key = svg.add('rect', { x: X(i) - 30, y: 46, width: 60, height: 106, rx: 8, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': `Bit worth ${2 ** i}`, style: 'pointer-events:all;cursor:pointer' });
    key.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); stage.update(); } });
  });
  function flip(i) { tried = []; bit[i] = 1 - bit[i]; }
  stage.tap((x, y) => { const i = Math.round((x - 76) / 70); if (y > 44 && y < 156 && i >= 0 && i < BITS) { flip(i); stage.update(); } });
  const total = svg.add('text', { x: 356, y: 20, class: 'd strong end' });
  const plot = stage.plot({ svg, x: [0, 4], y: [0, TOP], box: [36, 172, 300, 312], xStep: 9, yStep: 0.8, grid: false, xSay: () => '' });
  for (let k = 1; k < 16; k++) plot.inside.add('line', { x1: 36, x2: 300, y1: plot.Y(k * 0.2), y2: plot.Y(k * 0.2), class: 'grid' });
  const moves = plot.inside.add('path', { class: 'd heavy' }), dropped = plot.inside.add('path', { class: 'c heavy', style: 'stroke-dasharray:2 7' }), marks = svg.group();
  const aim = svg.add('path', { class: 'a bold', style: 'stroke-dasharray:8 6' }), aimed = svg.add('text', { x: 356, class: 'a strong end' });

  stage.drawn(() => {
    const v = out();
    arms.forEach(({ arm, foot, name }, i) => {
      const x = X(i), on = bit[i];
      svg.set(arm, { d: on ? `M${x} 98V122` : `M${x} 98L${x + 16} 112`, class: on ? 'b heavy' : 'f heavy' });
      svg.set(foot, { d: on ? '' : `M${x + 16} 104V114M${x + 9} 114H${x + 23}`, style: 'stroke-width:2.5' });
      svg.set(name, { class: `middle strong ${on ? 'b' : 'f'}` }, `${2 ** i}: ${on}`);
    });
    svg.set(total, {}, `${say(v, 1)} V`);
    marks.clear();
    let d = '', c = '';
    tried.forEach(({ level, kept }, i) => {
      const y = plot.Y(level * 0.2);
      if (kept) d += `M${plot.X(i)} ${y}H${plot.X(i + 1)}`; else c += `M${plot.X(i)} ${y}H${plot.X(i + 1)}`;
      marks.add('text', { x: plot.X(i + 0.5), y: y + (kept ? 18 : -7), class: `middle strong ${kept ? 'd' : 'c'}` }, `${kept ? 'keep' : 'drop'} ${2 ** (BITS - 1 - i)}`);
    });
    svg.set(moves, { d: tried.length ? d : `M36 ${plot.Y(v)}H300` });
    svg.set(dropped, { d: c });
    svg.set(aim, { d: `M36 ${plot.Y(input())}H312` });
    svg.set(aimed, { y: plot.Y(input()) + 5 }, `${say(input(), 1)} V`);
  });
  stage.numbers(() => `${[3, 2, 1, 0].map((i) => bit[i]).join('')} makes [d:${say(out(), 1)} V] | [a:input] ${say(input(), 1)} V | ${out() > input() ? '**too much**' : 'not too much'}`);
  stage.choice({ label: 'The voltage to be measured', options: INPUTS.map((v) => `${v} V`), get: () => which, set: (i) => { which = i; tried = []; } });
  function next() {
    if (!tried.length || tried.length === BITS) { tried = []; bit = [0, 0, 0, 0]; }
    const i = BITS - 1 - tried.length;
    bit[i] = 1;
    const level = code(), kept = out() <= input() + 1e-9;
    if (!kept) bit[i] = 0;
    tried.push({ level, kept });
  }
  stage.buttons([['Try the next bit', next]]);
  const solve = (w, b) => () => { which = w; tried = []; bit = [...b]; stage.update(); }, tap = (film, i) => film.tap(X(i), 110);
  return {
    checks: { half: () => !tried.length && code() === 8, close: () => !which && !tried.length && code() === 11, steps: () => which === 1 && tried.length === BITS },
    solve: { half: solve(0, [0, 0, 0, 1]), close: solve(0, [1, 1, 0, 1]), steps: () => { which = 1; tried = []; for (let i = 0; i < BITS; i++) next(); stage.update(); } },
    film: {
      half: async (film) => { for (const i of [0, 1, 3]) await tap(film, i); },
      close: async (film) => { for (const i of [0, 1]) await tap(film, i); },
      steps: async (film) => { await film.set(0, 1); for (let i = 0; i < BITS; i++) await film.press('Try the next bit', 0.35); },
    },
  };
});
