// Who takes the last stick: a finger pulls a mark over the sticks it wants, and the other side answers without a mistake. Under the sticks stands what was left each time.
visual('math-wins-sticks', (stage) => {
  const W = 360, H = 190, MOST = 21, STEP = 15.6, TOP = 40, LOW = 104;
  let rule = 3, size = 13, first = 0, left, turns, pull = 0, keys = false; // keys: pull comes from the keyboard, and Enter takes the sticks. first: 0 you begin, 1 the other side. turns: { who, from, to } for each move. pull: how many sticks the finger has passed
  const over = () => left === 0, mine = () => over() && turns.at(-1).who === 0;
  const take = (who, k) => { turns.push({ who, from: left, to: left - k }); left -= k; };
  /** The other side leaves a multiple of rule + 1 if it can. If not, it takes some, not always the same. */
  function answer() { if (over()) return; const k = left % (rule + 1); take(1, k || Math.min(left, 1 + (left * 5 + turns.length) % rule)); }
  function fresh() { left = size; turns = []; pull = 0; keys = false; if (first) answer(); }
  fresh();
  function play(k) { if (over() || !k) return; take(0, Math.min(k, left)); answer(); }
  const svg = stage.svg(W, H, 'A row of sticks. They are taken from the right, by you and by the other side');
  const shapes = svg.group(), X = (i) => 20 + i * STEP, edge = (n) => X(n) - STEP / 2; // stick i stands at X(i), from 0
  const KNOB = 132;
  stage.drawn(() => {
    if (!stage.held && pull && !keys) { const k = pull; pull = 0; play(k); }
    shapes.clear();
    for (let i = 0; i < size; i++) {
      const turn = turns.find((t) => i < t.from && i >= t.to), aim = !turn && i >= left - pull;
      shapes.add('line', { x1: X(i), x2: X(i), y1: turn ? LOW - 22 : TOP, y2: LOW, class: `${turn ? (turn.who ? 'c' : 'a') : aim ? 'a' : 'b'} heavy`, style: `stroke-width:${turn ? 5 : 6};stroke-opacity:${turn ? 0.55 : 1}` });
    }
    // What you left each time, where the row ended then.
    turns.forEach((t) => {
      shapes.add('path', { d: `M${X(t.to) - 3} ${TOP + 26}V${TOP + 20}H${X(t.from - 1) + 3}V${TOP + 26}`, class: t.who ? 'c bold' : 'a bold' });
      shapes.add('text', { x: (X(t.to) + X(t.from - 1)) / 2, y: TOP + 12, class: `middle strong ${t.who ? 'c' : 'a'}` }, t.from - t.to);
      if (!t.who) shapes.add('text', { x: limit(edge(t.to), 14, W - 14), y: 176, class: 'middle strong a' }, t.to);
    });
    if (turns.some((t) => !t.who)) turns.filter((t) => !t.who).forEach((t) => shapes.add('line', { x1: limit(edge(t.to), 12, W), x2: limit(edge(t.to), 12, W), y1: LOW + 6, y2: 158, class: 'a dashed' }));
    if (!over()) {
      const x = edge(left - pull);
      shapes.add('line', { x1: x, x2: x, y1: TOP - 8, y2: KNOB, class: 'e bold' });
      shapes.add('path', { d: `M${x - 15} ${KNOB - 6}l-6 6l6 6`, class: 'e bold' });
      shapes.add('circle', { cx: x, cy: KNOB, r: 8, class: 'e grip' });
      if (!turns.length) shapes.add('text', { x: W / 2, y: 176, class: 'middle' }, 'What you leave is written here');
    }
  });
  const grip = stage.handle({
    at: () => [edge(left - pull), KNOB], way: 'sideways',
    to: (x) => { keys = false; if (!over()) pull = limit(Math.round((edge(left) - x) / STEP), 0, Math.min(rule, left)); },
    axes: [{ label: 'Sticks you leave. Enter takes the others', min: 0, max: MOST, step: 1, get: () => left - pull, set: (v) => { pull = limit(left - Math.round(v), 0, Math.min(rule, left)); keys = true; } }],
  });
  stage.parts.at(-1).box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && keys) { keys = false; stage.update(); } });
  stage.again.push(() => grip.show(!over()));
  stage.numbers(() => (over() ? (mine() ? '[a:You] took the last stick: **you win**' : '[c:The other side] took the last stick') : pull ? `take [a:${pull}] and leave **${left - pull}**` : `**${left}** left, take 1 to ${Math.min(rule, left)}`));
  stage.stepper({ label: 'Sticks', min: 5, max: MOST, get: () => size, set: (v) => { size = v; fresh(); } });
  stage.choice({ label: 'How many may be taken', options: ['Take 1 to 3', 'Take 1 to 4'], get: () => rule - 3, set: (i) => { rule = i + 3; fresh(); } });
  stage.choice({ label: 'Who begins', options: ['You begin', 'The other begins'], get: () => first, set: (i) => { first = i; fresh(); } });
  stage.buttons([['New game', fresh]]);
  const best = () => left % (rule + 1) || 1;
  const game = (r, n, f) => () => { [rule, size, first] = [r, n, f]; fresh(); while (!over()) play(best()); stage.update(); };
  const won = (r, n) => () => !stage.held && rule === r && size === n && mine();
  const pulls = async (film) => { while (!over()) await film.move([edge(left), KNOB], [edge(left - best()), KNOB], 0.6); };
  return {
    checks: { begin: won(3, 13), second: won(3, 12), four: won(4, 16) },
    solve: { begin: game(3, 13, 0), second: game(3, 12, 1), four: game(4, 16, 0) },
    film: {
      begin: async (film) => { if (turns.length) await film.press('New game'); await pulls(film); },
      second: async (film) => { await film.set(1, 12); await film.press('The other begins'); await pulls(film); },
      four: async (film) => { await film.set(1, 16); await film.press('Take 1 to 4'); if (first) await film.press('You begin'); await pulls(film); },
    },
  };
});
