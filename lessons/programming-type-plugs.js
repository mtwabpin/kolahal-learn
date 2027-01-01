// Functions as pieces with ends: round for a text (str), pointed for a number (int). A finger puts them one behind another, and the value goes through as far as the ends fit.
visual('programming-type-plugs', (stage) => {
  const W = 360, H = 290, CX = 72, TX = 286, STEP = 59, SLOT = [83, 142, 201], HALF = 62, TALL = 21, C = { str: 'a', int: 'b' };
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);white-space:pre';
  const PIECES = [
    { name: 'len', from: 'str', to: 'int', f: (t) => t.length },
    { name: 'double', from: 'int', to: 'int', f: (n) => n * 2 },
    { name: 'str', from: 'int', to: 'str', f: (n) => String(n) },
    { name: 'shout', from: 'str', to: 'str', f: (t) => `${t.toUpperCase()}!` },
  ];
  let slots = [null, null, null], pull = null;
  const shown = (v) => (typeof v === 'string' ? `"${v}"` : String(v)), type = (v) => (typeof v === 'string' ? 'str' : 'int');
  /** The value after each slot, and the slot where it stops as the types don't fit (-1 for none). */
  function run() {
    let v = 'tea';
    const after = [];
    for (const [k, i] of slots.entries()) {
      if (i !== null) {
        if (type(v) !== PIECES[i].from) return { after, stop: k, got: type(v) };
        v = PIECES[i].f(v);
      }
      after.push(v);
    }
    return { after, stop: -1, end: v };
  }
  const tray = (i) => [TX, 54 + i * STEP], home = (i) => (slots.includes(i) ? [CX, SLOT[slots.indexOf(i)]] : tray(i));
  const aim = (x, y) => (x < 180 ? SLOT.findIndex((s) => Math.abs(y - s) < STEP / 2) : -1);
  function put(i, k) {
    slots = slots.map((s) => (s === i ? null : s));
    if (k >= 0) slots[k] = i;
  }
  /** The outline of a piece: a notch of the type it takes above, a tooth of the type it gives below. */
  function outline(x, y, from, to) {
    const l = x - HALF, r = x + HALF, t = y - TALL, b = y + TALL;
    const notch = { str: `A12 12 0 0 0 ${x + 12} ${t}`, int: `L${x} ${t + 12}L${x + 12} ${t}` }[from] ?? '', tooth = { str: `A12 12 0 0 1 ${x - 12} ${b}`, int: `L${x} ${b + 12}L${x - 12} ${b}` }[to] ?? '';
    return `M${l + 8} ${t}H${x - 12}${notch}H${r - 8}Q${r} ${t} ${r} ${t + 8}V${b - 8}Q${r} ${b} ${r - 8} ${b}H${x + 12}${tooth}H${l + 8}Q${l} ${b} ${l} ${b - 8}V${t + 8}Q${l} ${t} ${l + 8} ${t}Z`;
  }
  const svg = stage.svg(W, H, 'A chain with three empty places between the text "tea" and the end, and four functions beside it'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { put(pull.i, aim(pull.x, pull.y)); pull = null; }
    shapes.clear();
    const { after, stop, got, end } = run(), at = pull ? aim(pull.x, pull.y) : -1;
    // The way of the value, in the color of its type, as far as it gets.
    let y = 24 + TALL, v = 'tea';
    for (let k = 0; k <= 3; k++) {
      const to = k < 3 ? SLOT[k] : 260, filled = k < 3 && slots[k] !== null;
      if (k < 3 && !filled) { shapes.add('path', { d: `M${CX} ${y}V${to + TALL}`, class: `${C[type(v)]} bold` }); y = to + TALL; continue; }
      shapes.add('path', { d: `M${CX} ${y}V${to - TALL + (filled ? 10 : 0)}`, class: `${C[type(v)]} bold` });
      if (k === stop || k === 3) break;
      v = after[k];
      y = to + TALL;
    }
    const last = (k) => (k < 0 ? 'tea' : after[k]);
    for (let k = -1; k < (stop < 0 ? 3 : stop); k++) if (k < 0 || slots[k] !== null) shapes.add('text', { x: 140, y: (k < 0 ? 24 : SLOT[k]) + (k < 0 ? 5 : 34), class: C[type(last(k))], style: `${MONO};font-size:14px;font-weight:600` }, k < 0 ? 'str' : shown(last(k)));
    if (stop >= 0) shapes.add('text', { x: 140, y: SLOT[stop] + 5, class: 'c strong' }, `not ${got}`);
    shapes.add('path', { d: outline(CX, 24, null, 'str'), class: 'a', style: 'fill:color-mix(in srgb, var(--c) 26%, var(--card))' });
    shapes.add('text', { x: CX, y: 30, class: 'middle', style: `${MONO};font-size:16px;font-weight:600` }, '"tea"');
    SLOT.forEach((s, k) => { if (slots[k] === null || slots[k] === pull?.i) shapes.add('rect', { x: CX - HALF, y: s - TALL, width: HALF * 2, height: TALL * 2, rx: 8, class: at === k ? 'e bold' : 'f dashed' }); });
    const done = stop < 0;
    shapes.add('rect', { x: CX - HALF, y: 260 - TALL, width: HALF * 2, height: TALL * 2, rx: 8, class: done ? `${C[type(end)]} area bold` : 'f dashed' });
    shapes.add('text', { x: CX, y: 266, class: 'middle', style: `${MONO};font-size:16px;font-weight:600` }, done ? shown(end) : '');
    shapes.add('text', { x: 140, y: 265 }, 'the result');
    const order = PIECES.map((_, i) => i).sort((a, b) => (a === pull?.i) - (b === pull?.i));
    for (const i of order) {
      const p = PIECES[i], held = pull?.i === i, [x, y_] = held ? [pull.x, pull.y] : home(i), bad = stop >= 0 && slots[stop] === i && !held;
      shapes.add('path', { d: outline(x, y_, p.from, p.to), class: bad ? 'c' : held ? 'e' : 'f', style: `fill:color-mix(in srgb, var(--c) ${held ? 34 : 18}%, var(--card));stroke-width:${held || bad ? 3 : 1.5}` });
      shapes.add('text', { x, y: y_ + 3, class: 'middle', style: `${MONO};font-size:14px;font-weight:700` }, p.name);
      const ends = shapes.add('text', { x, y: y_ + 17, class: 'middle', style: `${MONO};font-size:13px` });
      for (const [t, c] of [[p.from, C[p.from]], [' → ', ''], [p.to, C[p.to]]]) {
        const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
        span.textContent = t;
        if (c) { span.setAttribute('class', c); span.setAttribute('style', 'fill:var(--c);font-weight:700'); }
        ends.append(span);
      }
    }
  });
  PIECES.forEach((p, i) => stage.handle({
    at: () => (pull?.i === i ? [pull.x, pull.y] : home(i)),
    to: (x, y) => { if (!pull || pull.i === i) pull = { i, x: limit(x, HALF + 2, W - HALF - 2), y: limit(y, 24, H - 36) }; },
    axes: [{ label: `Place of ${p.name}: 0 beside the chain, 1 to 3 in it`, min: 0, max: 3, step: 1, get: () => slots.indexOf(i) + 1, set: (v) => put(i, Math.round(v) - 1), say: (v) => (v ? `place ${v}` : 'beside the chain') }],
  }));
  stage.numbers(() => { const { stop, got } = run(); return stop < 0 ? 'The checker: [d:all ends fit]' : `The checker: [c:${PIECES[slots[stop]].name} takes ${PIECES[slots[stop]].from}, not ${got}]`; });
  stage.buttons([['Start again', () => { slots = [null, null, null]; }]]);
  const first = () => slots.find((s) => s !== null), set = (...list) => () => { slots = [...list]; stage.update(); };
  const into = (film, i, k) => film.move(home(i), [CX, SLOT[k]], 0.9);
  return {
    checks: {
      number: () => !stage.held && typeof run().end === 'number',
      wrong: () => !stage.held && first() === 1,
      six: () => !stage.held && run().end === '6',
      eight: () => !stage.held && run().end === 8,
    },
    solve: { number: set(0, null, null), wrong: set(1, null, null), six: set(0, 1, 2), eight: set(3, 0, 1) },
    film: {
      number: (film) => into(film, 0, 0),
      wrong: async (film) => { await film.press('Start again'); await into(film, 1, 0); await film.wait(0.5); },
      six: async (film) => { await film.press('Start again'); await into(film, 0, 0); await into(film, 1, 1); await into(film, 2, 2); },
      // A film that leaves out the tasks between shows here what doesn't fit.
      eight: async (film) => { const before = slots.includes(2); await film.press('Start again'); if (!before) { await into(film, 1, 0); await film.wait(0.6); await film.press('Start again'); } await into(film, 3, 0); await into(film, 0, 1); await into(film, 1, 2); },
    },
  };
});
