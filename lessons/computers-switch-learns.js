// A switch with four machines. A finger pulls a letter from one machine to another, or into the switch for all. The switch notes at which port the sender is, and looks up where the receiver is.
visual('computers-switch-learns', (stage) => {
  const NAMES = ['A', 'B', 'C', 'D'], AT = [[40, 46], [320, 46], [320, 262], [40, 262]], PORTS = [[104, 108], [256, 108], [256, 200], [104, 200]], ALL = 4, MID = [180, 154];
  let table = NAMES.map(() => false), last = null, t = 9, pull = null; // table: whether the port of each is noted. last: the letter of now. pull: { from, at } while a finger holds one
  /** A letter comes in from [from]: first the sender is noted, then the receiver looked up. Gives the ones who get it. */
  function pass(from, to) {
    const first = !table[from];
    table[from] = true;
    const known = to !== ALL && table[to];
    return { from, to, known, first, out: NAMES.map((_, i) => i).filter((i) => (known ? i === to : i !== from)) };
  }
  function send(from, to) { if (from === to) return; last = pass(from, to); t = 0; if (stage.calm) t = 9; else motion.go(); }
  const over = () => last && t >= 1.5;
  /** Where a letter is dropped: on a machine, or on the switch for all. */
  function target([x, y]) { const i = AT.findIndex(([a, b]) => Math.hypot(a - x, b - y) < 46); return i >= 0 ? i : Math.abs(x - MID[0]) < 76 && Math.abs(y - MID[1]) < 66 ? ALL : null; }

  const svg = stage.svg(360, 308, 'A switch with a table in it, and the machines A, B, C and D around it'), shapes = svg.group();
  const line = (i, from, to, c) => { const [a, b] = [PORTS[i], AT[i]], p = (k) => `${round(a[0] + (b[0] - a[0]) * k, 1)} ${round(a[1] + (b[1] - a[1]) * k, 1)}`; shapes.add('path', { d: `M${p(from)}L${p(to)}`, class: c }); };
  const letter = (x, y, c, text) => {
    shapes.add('rect', { x: x - 17, y: y - 11, width: 34, height: 22, rx: 5, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:2' });
    shapes.add('text', { x, y: y + 5, class: 'middle on' }, text);
  };
  function draw() {
    if (pull && !stage.held) { const to = target(pull.at); if (to !== null) send(pull.from, to); pull = null; }
    shapes.clear();
    const l = last, goal = pull ? target(pull.at) : null, noted = (i) => table[i] && !(l && l.from === i && l.first && t < 0.55), came = l && t >= 1.3;
    AT.forEach((_, i) => {
      const used = l && (i === l.from ? t > 0 : l.out.includes(i) && t > 0.8);
      line(i, 0, 1, used ? `${i === l.from || l.known || i === l.to || l.to === ALL ? 'e' : 'f'} heavy` : 'f bold');
    });
    shapes.add('rect', { x: 104, y: 88, width: 152, height: 132, rx: 14, class: goal === ALL ? 'e bold' : 'f bold', style: 'fill:var(--card)' });
    shapes.add('text', { x: 180, y: 108, class: 'middle strong' }, 'switch');
    PORTS.forEach(([x, y], i) => {
      shapes.add('rect', { x: x - 11, y: y - 11, width: 22, height: 22, rx: 5, class: 'f bold', style: 'fill:var(--card)' });
      shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none' }, i + 1);
    });
    NAMES.forEach((name, i) => {
      const y = 126 + i * 23, on = noted(i), hot = l && ((i === l.from && t > 0.5) || (i === l.to && l.known && t > 0.7));
      shapes.add('rect', { x: 126, y: y - 1, width: 108, height: 20, rx: 6, class: on ? 'd area plain' : 'f area plain', style: `fill-opacity:${hot && on ? 0.4 : on ? 0.15 : 0.08}` });
      shapes.add('text', { x: 180, y: y + 14, class: `middle ${on ? 'd' : ''}`, style: 'stroke:none' }, on ? `${name} is at port ${i + 1}` : `${name}: ?`);
    });
    AT.forEach(([x, y], i) => {
      const mine = came && l.out.includes(i) && (i === l.to || l.to === ALL), other = came && l.out.includes(i) && !mine, c = goal === i && pull.from !== i ? 'e' : mine ? 'd' : 'f';
      shapes.add('rect', { x: x - 27, y: y - 19, width: 54, height: 38, rx: 7, class: `${c} bold`, style: 'fill:var(--card)' });
      if (mine) shapes.add('rect', { x: x - 27, y: y - 19, width: 54, height: 38, rx: 7, class: 'd area plain' });
      shapes.add('path', { d: `M${x - 13} ${y + 25}h26`, class: `${c} bold` });
      shapes.add('text', { x, y: y + 5, class: `middle strong ${mine ? 'd' : ''}`, style: 'stroke:none' }, NAMES[i]);
      if (mine || other) shapes.add('text', { x, y: y < 150 ? y - 26 : y + 41, class: `middle ${mine ? 'd' : ''}` }, mine ? 'takes it' : 'not for me');
    });
    // The letter on its way: to the switch, then out of it.
    if (l && t < 1.5) {
      const words = l.to === ALL ? 'all' : `→${NAMES[l.to]}`, on = (i, k) => [0, 1].map((n) => PORTS[i][n] + (AT[i][n] - PORTS[i][n]) * k);
      if (t < 0.5) letter(...on(l.from, 1 - t / 0.5), 'e', words);
      else if (t > 0.8) for (const i of l.out) letter(...on(i, limit((t - 0.8) / 0.5, 0, 1)), 'e', words);
      else letter(180, 234, 'e', words);
    }
    if (pull) letter(...pull.at, 'e', goal === ALL ? 'all' : goal !== null && goal !== pull.from ? `→${NAMES[goal]}` : '…');
  }
  const motion = stage.motion((s) => { t += s; if (t >= 1.5) { t = 9; motion.rest(); } stage.update(); }, { go: false });
  stage.drawn(draw);
  AT.forEach((home, i) => {
    const others = [null, ...NAMES.map((_, k) => k).filter((k) => k !== i), ALL];
    stage.handle({
      at: () => (pull?.from === i ? pull.at : home), to: (x, y) => { pull = { from: i, at: [limit(x, 20, 340), limit(y, 14, 294)] }; },
      axes: [{ label: `Send a frame from ${NAMES[i]}`, min: 0, max: 4, step: 1, get: () => (last?.from === i ? others.indexOf(last.to) : 0), set: (v) => { if (v) send(i, others[v]); }, say: (v) => (v ? (others[v] === ALL ? 'to all' : `to ${NAMES[others[v]]}`) : 'none') }],
    });
  });
  stage.numbers(() => {
    if (!last) return 'Pull a frame from one machine to another';
    const { from, to, known, out } = last;
    return `${NAMES[from]} to ${to === ALL ? 'all' : NAMES[to]}: | ${to === ALL ? 'goes to all others' : known ? `[d:${NAMES[to]} is noted], so only port ${to + 1}` : `[c:${NAMES[to]} isn't noted], so to all ${out.length} others`}`;
  });
  stage.buttons([['Clear the table', () => { table = NAMES.map(() => false); last = null; motion.rest(); }]]);
  const run = (before, list) => () => { before?.(); for (const [a, b] of list) last = pass(a, b); t = 9; motion.rest(); stage.update(); };
  const full = () => table.every(Boolean), missing = () => NAMES.map((_, i) => [i, (i + 2) % 4]).filter(([i]) => !table[i]), pulls = (list) => async (film) => { for (const [a, b] of list) { await film.move(AT[a], b === ALL ? MID : AT[b], 1); await film.wait(1.9); } };
  return {
    checks: {
      flood: () => over() && last.from === 0 && last.to === 2 && !last.known, one: () => over() && last.from === 2 && last.to === 0 && last.known,
      full: () => over() && full(), all: () => over() && last.to === ALL,
    },
    solve: { flood: run(() => { table = NAMES.map(() => false); }, [[0, 2]]), one: run(() => { table[0] = true; }, [[2, 0]]), full: () => run(null, missing())(), all: run(null, [[1, ALL]]) },
    film: { flood: pulls([[0, 2]]), one: pulls([[2, 0]]), full: (film) => pulls(missing())(film), all: pulls([[1, ALL]]) },
  };
});
