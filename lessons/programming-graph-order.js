// What has to come first: six steps of a recipe in a column, and an arrow for each "this before that". An arrow that points up is a mistake in the order.
visual('programming-graph-order', (stage) => {
  const W = 360, STEP = 54.5, TOP = 3, HIGH = 43, N = 6, H = TOP + N * STEP, INK = 'stroke:none;fill:var(--text);font-weight:600;font-size:15px';
  const NAMES = ['Boil water', 'Cook noodles', 'Chop onions', 'Fry onions', 'Grate cheese', 'Serve'];
  const PLAIN = [[0, 1], [2, 3], [1, 5], [3, 5], [4, 5]], CIRCLE = [[3, 1], [1, 3]];
  let order = [5, 3, 1, 4, 2, 0], more = false, drag = null, first = null; // first: the first order that worked
  const rules = () => (more ? [...PLAIN, ...CIRCLE] : PLAIN), place = (i) => order.indexOf(i);
  const wrong = () => rules().filter(([a, b]) => place(a) > place(b)), needs = (i) => rules().filter(([, b]) => b === i).map(([a]) => a);
  const ready = (i, done) => needs(i).every((a) => done.includes(a));
  /** How many cards at the top are right: nothing that they need comes below them. */
  const settled = () => { let n = 0; while (n < N && ready(order[n], order.slice(0, n))) n++; return n; };
  /** One step of the program: the first card below that waits for nothing any more goes up to the ones that are done. */
  function step() {
    const n = settled(), done = order.slice(0, n), next = order.slice(n).find((i) => ready(i, done));
    if (next === undefined) return false;
    order = [...done, next, ...order.slice(n).filter((i) => i !== next)];
    return true;
  }
  const svg = stage.svg(W, H, 'Six steps of a recipe one below the other, with arrows from each step to those that come after it'), shapes = svg.group();
  const Y = (p) => TOP + p * STEP + HIGH / 2, yOf = (i) => (drag?.i === i ? limit(drag.y, Y(0), Y(N - 1)) : Y(place(i)));
  const LEFT = 30, RIGHT = 222;
  stage.drawn(() => {
    if (!stage.held) drag = null;
    shapes.clear();
    const bad = wrong(), n = settled();
    // The arrows run down at the right of the cards, each as far out as it is long.
    const ends = {};
    for (const rule of [...rules()].sort((p, q) => Math.abs(place(p[0]) - place(p[1])) - Math.abs(place(q[0]) - place(q[1])))) {
      const [a, b] = rule, up = bad.includes(rule), long = Math.abs(place(a) - place(b)), k = (ends[b] = (ends[b] ?? 0) + 1) - 1;
      const y1 = yOf(a) + (up ? -5 : 5), y2 = yOf(b) + (up ? 9 : -9) + (up ? -1 : 1) * k * 5, out = RIGHT + 26 + long * 19 + (up ? 6 : 0), c = up ? 'c' : 'd';
      shapes.add('path', { d: `M${RIGHT} ${y1}C${out} ${y1} ${out} ${y2} ${RIGHT + 9} ${y2}`, class: `${c} bold ${up ? 'dashed' : ''}` });
      shapes.add('path', { d: `M${RIGHT + 1} ${y2}l10 -5v10z`, class: `${c} solid` });
    }
    for (const i of [...order].sort((p, q) => (drag?.i === p) - (drag?.i === q))) {
      const y = yOf(i), p = place(i), waits = needs(i).filter((a) => place(a) > p).length, held = drag?.i === i;
      shapes.add('rect', { x: LEFT, y: y - HIGH / 2, width: RIGHT - LEFT, height: HIGH, rx: 12, style: 'fill:var(--card);stroke:none' });
      shapes.add('rect', { x: LEFT, y: y - HIGH / 2, width: RIGHT - LEFT, height: HIGH, rx: 12, class: `${held ? 'e' : p < n ? 'd' : waits ? 'c' : 'f'} area ${held ? 'bold' : ''}`, style: 'fill-opacity:.16' });
      for (const dy of [-4, 0, 4]) shapes.add('line', { x1: LEFT + 11, x2: LEFT + 21, y1: y + dy, y2: y + dy, class: 'e' });
      shapes.add('text', { x: LEFT + 32, y: waits ? y - 1 : y + 5, style: INK }, NAMES[i]);
      if (waits) shapes.add('text', { x: LEFT + 32, y: y + 15, class: 'c', style: 'stroke:none' }, `waits for ${waits}`);
      if (!held) shapes.add('text', { x: 14, y: y + 5, class: 'strong middle' }, p + 1);
    }
  });
  /** A card goes to the place p, and the others keep their order. */
  const put = (i, p) => { const rest = order.filter((k) => k !== i); rest.splice(p, 0, i); order = rest; };
  NAMES.forEach((name, i) => {
    stage.handle({
      at: () => [LEFT + 96, yOf(i)], way: 'upright',
      to: (x, y) => { drag = { i, y }; put(i, limit(Math.round((y - Y(0)) / STEP), 0, N - 1)); },
      axes: [{ label: name, min: 1, max: N, step: 1, get: () => place(i) + 1, set: (v) => put(i, v - 1), say: (v) => `place ${v}` }],
    });
    Object.assign(stage.parts.at(-1).box.style, { width: '54%', height: `min(48px, ${STEP / H * 100}%)`, margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
  });
  stage.numbers(() => { const n = wrong().length, s = settled(); return `[c:${n} ${n === 1 ? 'arrow points' : 'arrows point'} up] | [d:${s} of 6 in place]`; });
  stage.choice({ label: 'The rules', options: ['5 rules', '2 rules more'], get: () => (more ? 1 : 0), set: (v) => { more = !!v; } });
  stage.buttons([['One step of the program', step], ['Mix', () => { order = order.join() === '5,3,1,4,2,0' ? [3, 5, 0, 1, 4, 2] : [5, 3, 1, 4, 2, 0]; }]]);
  const key = () => order.join(), works = () => !stage.held && !more && !wrong().length;
  const set = (list, m) => () => { [order, more] = [[...list], m]; stage.update(); };
  const PLAN = { sorted: [4, 2, 3, 0, 1, 5], other: [0, 1, 4, 2, 3, 5] };
  const film = (name) => async (film) => {
    for (let p = N - 1; p >= 0; p--) { const i = PLAN[name][p], now = place(i); if (now !== p) await film.move([LEFT + 96, Y(now)], [LEFT + 96, Y(p)], 0.55); }
  };
  return {
    checks: {
      sorted: () => { if (!works()) return false; first ??= key(); return true; },
      other: () => works() && first !== null && key() !== first,
      circle: () => !stage.held && more && settled() === 3,
    },
    solve: {
      sorted: set(PLAN.sorted, false),
      other: () => { first ??= PLAN.sorted.join(); set(first === PLAN.other.join() ? PLAN.sorted : PLAN.other, false)(); },
      circle: () => { more = true; while (settled() < 3) step(); stage.update(); },
    },
    film: { sorted: film('sorted'), other: film('other'), circle: async (film) => { await film.press('2 rules more', 0.6); while (settled() < 3) await film.press('One step of the program', 0.4); await film.wait(0.5); } },
  };
});
