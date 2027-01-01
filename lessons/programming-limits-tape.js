// A machine with a tape: each rule says for a state and a sign what is written, which way the head moves and which state comes next. Every tap on
// a rule runs the machine again from an empty tape, and the picture below has its tape for each step, from left to right.
visual('programming-limits-tape', (stage) => {
  const W = 360, H = 340, PART = 58.6, ROW = 59, TOP = 17, NAMES = 'ABCD', COLOR = ['a', 'b', 'c', 'd'];
  // The longest run of any machine with that many states that stops. Both are proven, so what runs longer never stops.
  const LONGEST = { 2: 6, 4: 107 }, SHOWN = { 2: 13, 4: 118 };
  const read = (text) => text.split(' ').map(([write, way, next]) => ({ write: +write, way: way === 'R' ? 1 : -1, next: NAMES.indexOf(next) })); // H isn't a state: -1, stop
  const START = { 2: '1RB 1RB 1LA 1RH', 4: '1RB 1LB 1LA 0LC 1RH 1LD 1RD 0RA' };
  const machines = { 2: read(START[2]), 4: read(START[4]) };
  let states = 2;
  /** Runs it on an empty tape, for [most] steps at most. Gives each step: the tape before it, the head and the state. */
  function run(rules = machines[states], most = SHOWN[states]) {
    const tape = new Map(), steps = [];
    let at = 0, state = 0;
    while (state >= 0 && steps.length < most) {
      steps.push({ ones: [...tape].filter(([, v]) => v).map(([k]) => k), at, state });
      const rule = rules[state * 2 + (tape.get(at) ?? 0)];
      tape.set(at, rule.write);
      at += rule.way;
      state = rule.next;
    }
    return { steps, stops: state < 0, ones: [...tape].filter(([, v]) => v).map(([k]) => k), at };
  }
  const svg = stage.svg(W, H, 'The rules of a machine as tiles, and below them its tape after every step'), shapes = svg.group();
  const INK = 'stroke:none;fill:var(--text);font-weight:600;font-size:17px';
  const partAt = (rule, part) => [2 + (rule % 2) * (3 * PART + 4) + part * PART, TOP + Math.floor(rule / 2) * ROW];
  function draw() {
    shapes.clear();
    const rules = machines[states];
    for (const k of [0, 1]) shapes.add('text', { x: partAt(k, 1.5)[0], y: 12, class: 'middle' }, `reads ${k}: write, move, next`);
    rules.forEach((rule, i) => {
      const own = Math.floor(i / 2), words = [String(rule.write), rule.way > 0 ? '↓' : '↑', rule.next < 0 ? 'stop' : NAMES[rule.next]];
      const [x0, y0] = partAt(i, 0);
      shapes.add('rect', { x: x0 + 1, y: y0 + 2, width: 3 * PART - 4, height: ROW - 5, rx: 12, class: `${COLOR[own]} area plain`, style: 'fill-opacity:.14' });
      words.forEach((word, part) => {
        const [x, y] = partAt(i, part);
        shapes.add('rect', { x: x + 4, y: y + 5, width: PART - 9, height: ROW - 11, rx: 9, style: 'fill:var(--card);stroke:none' });
        shapes.add('text', { x: x + PART / 2 + (part ? 0 : 5), y: y + 36, class: `middle ${part === 2 && rule.next >= 0 ? COLOR[rule.next] : ''}`, style: `${INK}${part === 2 && rule.next >= 0 ? ';fill:var(--c)' : ''}` }, word);
      });
      shapes.add('text', { x: x0 + 9, y: y0 + 20, class: `${COLOR[own]} strong` }, NAMES[own]);
    });
    // The tape stands upright, one column for each step.
    const { steps, stops, ones, at } = run(), all = stops ? [...steps, { ones, at, state: -1 }] : steps, top = TOP + states * ROW + 8, high = H - top - 2;
    const low = Math.min(...all.map((s) => s.at), 0) - 1, up = Math.max(...all.map((s) => s.at), 0) + 1, w = Math.min(26, (W - 24) / all.length), h = Math.min(18, high / (up - low + 1)), gap = w > 8 ? 1.5 : 0;
    const y = (cell) => top + (high - h * (up - low + 1)) / 2 + (cell - low) * h, x = (k) => 2 + k * w;
    shapes.add('rect', { x: 0, y: y(low), width: x(all.length) + 2, height: h * (up - low + 1), rx: 4, class: 'f area plain', style: 'fill-opacity:.12' });
    let d = '';
    all.forEach((s, k) => { for (const cell of s.ones) d += `M${round(x(k) + gap, 1)} ${round(y(cell) + gap / 2, 1)}h${round(w - gap, 1)}v${round(h - gap, 1)}h${round(gap - w, 1)}z`; });
    shapes.add('path', { d, class: 'f solid plain', style: 'fill-opacity:.55' });
    all.forEach((s, k) => shapes.add('rect', { x: x(k) + gap, y: y(s.at) + gap / 2, width: w - gap, height: h - gap, class: s.state < 0 ? 'e solid' : `${COLOR[s.state]} ${w > 8 ? 'bold' : 'solid plain'}`, style: s.state < 0 && w < 8 ? 'stroke-width:3' : null }));
    if (w > 8) all.forEach((s, k) => s.state >= 0 && shapes.add('text', { x: x(k) + (w + gap) / 2, y: y(s.at) + h / 2 + 5, class: `middle ${COLOR[s.state]}`, style: 'stroke:none;font-weight:600' }, NAMES[s.state]));
    if (!stops) shapes.add('text', { x: Math.min(x(all.length) + 6, W - 14), y: y((low + up + 1) / 2), style: 'font-size:18px;stroke:none' }, '…');
    else if (w > 8 && x(all.length) < W - 42) shapes.add('text', { x: x(all.length) + 8, y: y(at) + h / 2 + 5, class: 'e strong' }, 'stop');
  }
  const turn = (i, part) => {
    const rule = machines[states][i];
    if (part === 0) rule.write = 1 - rule.write;
    else if (part === 1) rule.way = -rule.way;
    else rule.next = rule.next < 0 ? 0 : rule.next + 1 < states ? rule.next + 1 : -1;
  };
  // A button over each part of each rule, for a finger and a keyboard.
  const zones = Array.from({ length: 24 }, (_, n) => {
    const i = Math.floor(n / 3), part = n % 3, [x, y] = partAt(i, part), b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:10px;left:${x / W * 100}%;top:${y / H * 100}%;width:${PART / W * 100}%;height:${ROW / H * 100}%`;
    press(b, () => { turn(i, part); stage.update(); });
    stage.box.append(b);
    return b;
  });
  const label = (n) => `State ${NAMES[Math.floor(n / 6)]} reads ${Math.floor(n / 3) % 2}: ${['what it writes', 'which way it moves', 'which state is next'][n % 3]}`;
  const again = () => zones.forEach((b, n) => {
    b.hidden = n >= states * 6;
    b.style.display = b.hidden ? 'none' : '';
    b.setAttribute('aria-label', label(n));
  });
  stage.drawn(draw);
  stage.again.push(again);
  again();
  const result = () => run(machines[states], LONGEST[states] + 1);
  stage.numbers(() => { const r = result(); return r.stops ? `[e:${r.steps.length} ${r.steps.length === 1 ? 'step' : 'steps'}, then it stops] | ${r.ones.length} ${r.ones.length === 1 ? 'one' : 'ones'} on the tape` : '[c:It never stops]'; });
  stage.choice({ label: 'How many states', options: ['2 states', '4 states'], get: () => (states === 2 ? 0 : 1), set: (k) => { states = k ? 4 : 2; } });
  stage.buttons([['Start again', () => { machines[states] = read(START[states]); }]]);
  const GOAL = { never: [2, '1RB 1RB 1RA 1RH'], six: [2, '1RB 1LB 1LA 1RH'], four: [4, '1RB 1LB 1LA 0LC 1RH 1LD 1RD 0RB'] };
  const solve = (name) => () => { states = GOAL[name][0]; machines[states] = read(GOAL[name][1]); stage.update(); };
  const film = (name) => async (film) => {
    const [want, text] = GOAL[name];
    if (states !== want) await film.press(`${want} states`, 0.8);
    const goal = read(text);
    for (let i = 0; i < goal.length; i++) for (const [part, key] of ['write', 'way', 'next'].entries()) while (machines[states][i][key] !== goal[i][key]) await film.press(label(i * 3 + part), 0.5);
  };
  return {
    checks: {
      never: () => states === 2 && !result().stops,
      six: () => { const r = result(); return states === 2 && r.stops && r.steps.length === 6; },
      four: () => { const r = result(); return states === 4 && r.stops && r.steps.length < 107; },
    },
    solve: { never: solve('never'), six: solve('six'), four: solve('four') },
    film: { never: film('never'), six: film('six'), four: film('four') },
  };
});
