// Rearranging W = 2n + 6: what was done to n lies around it in layers. A finger takes a layer over to the other side of the equals sign, where it turns into its opposite.
visual('math-rearrange-layers', (stage) => {
  // Each operation is on the right (0) or on the left (1). first: which of the two went over first, so which lies inside on the left.
  let add = 0, times = 0, first = 'add', n = 5, pull = null;
  const MID = 180, CORE = 46, ROW = [98, 160], SIDE = [274, 86], HALF = 75;
  /** What is added: taking × 2 away while the 6 is still there halves the 6 too. */
  const more = () => (times && (!add || first === 'times') ? 3 : 6);
  /** The layers of a side from the inside to the outside. */
  const layers = (left) => (left ? [add && 'add', times && 'times'].filter(Boolean).sort((a) => (a === first ? -1 : 1)) : [!times && 'times', !add && 'add'].filter(Boolean));
  const word = (op, left) => (op === 'add' ? `${left ? '−' : '+'} ${more()}` : `${left ? '÷' : '×'} 2`);
  const after = (op, left, v) => (op === 'add' ? v + (left ? -1 : 1) * more() : left ? v / 2 : v * 2);
  const sideOf = (op) => (op === 'add' ? add : times);
  function put(op, left) {
    if (!!sideOf(op) === left) return;
    const other = sideOf(op === 'add' ? 'times' : 'add');
    if (op === 'add') add = Number(left); else times = Number(left);
    if (left && !other) first = op;
    if (!left && other) first = op === 'add' ? 'times' : 'add';
  }
  const place = (op) => { const left = !!sideOf(op); return [SIDE[Number(left)] - 26, ROW[layers(left).indexOf(op)]]; };

  const svg = stage.svg(360, 300, 'The formula W = 2n + 6, with a layer around n for each thing that was done to it');
  const back = svg.group(), front = svg.group();
  // The thing itself: a crate with jars on a scale.
  const crate = svg.group();
  svg.add('path', { d: 'M90 276H270M104 276v10h152v-10', class: 'f bold' });
  const weight = svg.add('text', { x: 282, y: 272, class: 'd strong' });

  function draw() {
    if (!stage.held && pull) { put(pull.op, pull.x < MID); pull = null; }
    back.clear(); front.clear(); crate.clear();
    for (const left of [false, true]) {
      const cx = SIDE[Number(left)], list = layers(left);
      [...list].reverse().forEach((op, k) => {
        const i = list.length - 1 - k, half = HALF - (1 - i) * 12;
        back.add('rect', { x: cx - half, y: 14 - i * 8, width: half * 2, height: ROW[i] + 28 - (14 - i * 8), rx: 16, class: `${op === 'add' ? 'b' : 'a'} area`, style: 'fill-opacity:.13' });
      });
      back.add('rect', { x: cx - 42, y: CORE - 20, width: 84, height: 40, rx: 12, class: `${left ? 'd' : 'e'} area` });
      back.add('text', { x: cx, y: CORE + 5, class: `${left ? 'd' : 'e'} strong middle` }, left ? `W = ${2 * n + 6}` : `n = ${n}`);
      let v = left ? 2 * n + 6 : n;
      list.forEach((op, i) => {
        v = after(op, left, v);
        back.add('text', { x: cx + 14, y: ROW[i] + 5, class: 'strong', style: 'font-weight:400' }, `= ${say(v)}`);
        if (pull?.op !== op) pill(op, left, ...place(op));
      });
    }
    back.add('text', { x: MID, y: CORE + 6, class: 'strong middle', style: 'font-size:20px' }, '=');
    if (pull) pill(pull.op, pull.x < MID, pull.x, pull.y);
    crate.add('rect', { x: 100, y: 222, width: 160, height: 52, rx: 4, class: 'b bold' });
    crate.add('text', { x: 92, y: 252, class: 'b strong end' }, '6 kg');
    for (let i = 0; i < n; i++) {
      const x = 180 + (i - (n - 1) / 2) * 19;
      crate.add('path', { d: `M${x - 7} 270v-26q0 -4 4 -4h6q4 0 4 4v26zM${x - 4} 236h8`, class: 'a area' });
      crate.add('text', { x, y: 262, class: 'a middle' }, '2');
    }
    svg.set(weight, {}, `${2 * n + 6} kg`);
  }
  function pill(op, left, x, y) {
    const c = op === 'add' ? 'b' : 'a';
    front.add('rect', { x: x - 30, y: y - 17, width: 60, height: 34, rx: 17, class: `${c} solid plain` });
    front.add('text', { x, y: y + 5, class: 'on middle', style: 'font-size:16px' }, word(op, left));
  }
  stage.drawn(draw);
  for (const [op, label] of [['add', 'The layer of adding'], ['times', 'The layer of times']]) {
    stage.handle({
      at: () => (pull?.op === op ? [pull.x, pull.y] : place(op)),
      to: (x, y) => { if (!pull || pull.op === op) pull = { op, x: limit(x, 34, 326), y: limit(y, 24, 180) }; },
      axes: [{ label, min: 0, max: 1, step: 1, get: () => 1 - sideOf(op), set: (v) => put(op, v < 0.5), say: (v) => (v ? 'on the right' : 'on the left') }],
    });
  }
  const side = (left) => {
    let t = left ? 'W' : 'n';
    layers(left).forEach((op, i) => {
      if (op === 'add') t += ` ${left ? '-' : '+'} ${more()}`;
      else t = left ? `\\frac{${t}}{2}` : `2${t}`;
    });
    return t;
  };
  stage.numbers(() => `$${side(true)} = ${side(false)}$`);
  stage.stepper({ label: 'Jars n', color: 'e', min: 1, max: 8, get: () => n, set: (v) => { n = v; } });
  stage.buttons([['Start again', () => { [add, times, first] = [0, 0, 'add']; }]]);
  const set = (...to) => () => { [add, times, first] = to; pull = null; stage.update(); };
  const over = (op) => (film) => { const from = place(op); return film.move(from, [60, from[1]], 1.3); };
  return {
    checks: {
      outer: () => !stage.held && add === 1 && times === 0,
      alone: () => !stage.held && add === 1 && times === 1 && first === 'add',
      inner: () => !stage.held && add === 0 && times === 1,
    },
    solve: { outer: set(1, 0, 'add'), alone: set(1, 1, 'add'), inner: set(0, 1, 'times') },
    film: {
      outer: over('add'), alone: over('times'),
      inner: async (film) => { await film.press('Start again', 0.6); await over('times')(film); },
    },
  };
});
