// The repeated game: twelve rounds, in each of which both can give or keep. Giving costs 1 coin and brings the other 3. You lay your plan, all give but for some
// rounds that are kept, and the other one answers round by round by a rule of its own.
visual('economy-players-again', (stage) => {
  const ROUNDS = 12, LEFT = 24, STEP = 26, YOU = 78, OTHER = 122, BASE = 226, UNIT = 13;
  const RULES = [
    ['Mirror', (mine, i) => i === 0 || mine[i - 1]], // does what you did the time before
    ['Never forgives', (mine, i) => mine.slice(0, i).every(Boolean)],
    ['Always gives', () => true],
  ];
  let rule = 0, start = 4, many = 0; // you keep in [many] rounds from round [start] on
  const plan = () => Array.from({ length: ROUNDS }, (_, i) => !(i + 1 >= start && i + 1 < start + many));
  const answer = (mine) => mine.map((_, i) => RULES[rule][1](mine, i));
  const coins = (own, theirs) => own.map((gives, i) => (theirs[i] ? 3 : 0) - (gives ? 1 : 0));
  const total = (list) => list.reduce((a, b) => a + b, 0);
  const game = () => { const mine = plan(), theirs = answer(mine); return { mine, theirs, you: coins(mine, theirs), other: coins(theirs, mine) }; };

  const svg = stage.svg(360, 262, 'Twelve rounds of two players, a coin where one gave, and under each round how many coins it brought you');
  const X = (i) => LEFT + i * STEP + STEP / 2;
  const back = svg.group(), cells = svg.group(), bars = svg.group(), grip = svg.group();

  function draw() {
    for (const g of [back, cells, bars, grip]) g.clear();
    const { mine, theirs, you } = game();
    for (const [list, y, color, name] of [[mine, YOU, 'a', 'you'], [theirs, OTHER, 'b', 'the other']]) {
      list.forEach((gives, i) => {
        if (gives) {
          cells.add('circle', { cx: X(i), cy: y, r: 10, class: `${color} area`, style: 'fill-opacity:.7' });
          const down = y === YOU ? 1 : -1;
          cells.add('path', { d: `M${X(i) - 4} ${y - 2 * down}l4 ${4.5 * down} 4 ${-4.5 * down}`, class: 'bold', style: 'stroke:var(--card)' });
        } else cells.add('circle', { cx: X(i), cy: y, r: 10, class: `${color} dashed` });
      });
      const right = y === YOU && start < 3; // out of the way of the line to the grip
      cells.add('text', { x: right ? LEFT + ROUNDS * STEP - 1 : LEFT + 1, y: y === YOU ? y - 17 : y + 26, class: `${color} ${right ? 'end' : ''}` }, name);
    }
    if (many) cells.add('rect', { x: X(start - 1) - 13, y: YOU - 13, width: many * STEP, height: 26, rx: 13, class: 'e bold' });
    you.forEach((c, i) => {
      if (c) bars.add('rect', { x: X(i) - 10, y: c > 0 ? BASE - c * UNIT : BASE, width: 20, height: Math.abs(c) * UNIT, rx: 2, class: `${c < 0 ? 'c' : c > 2 ? 'd' : 'a'} area`, style: 'fill-opacity:.55' });
      bars.add('text', { x: X(i), y: c < 0 ? BASE + UNIT + 15 : BASE - c * UNIT - 5, class: `middle ${c < 0 ? 'c' : c > 2 ? 'd' : c ? 'a' : ''}` }, say(c));
    });
    bars.add('line', { x1: LEFT, x2: LEFT + ROUNDS * STEP, y1: BASE, y2: BASE, class: 'axis' });
    const x = X(start - 1);
    grip.add('line', { x1: x, x2: x, y1: 32, y2: YOU - 13, class: 'e bold' });
    grip.add('circle', { cx: x, cy: 24, r: 14, class: 'e halo' });
    grip.add('circle', { cx: x, cy: 24, r: 8, class: 'e grip' });
    grip.add('text', { x: start > 7 ? x - 22 : x + 22, y: 29, class: `e ${start > 7 ? 'end' : ''}` }, many ? `you keep from round ${start}` : `round ${start}`);
  }
  stage.drawn(draw);
  stage.numbers(() => { const g = game(); return `[a:You ${say(total(g.you))} coins] | [b:The other ${say(total(g.other))}]`; });
  const set = (v) => { start = limit(Math.round(v), 1, ROUNDS + 1 - Math.max(1, many)); };
  stage.handle({
    at: () => [X(start - 1), 24], way: 'sideways', to: (x) => set((x - LEFT - STEP / 2) / STEP + 1),
    axes: [{ label: 'You keep from this round on', min: 1, max: ROUNDS, step: 1, get: () => start, set }],
  });
  stage.stepper({ label: 'Rounds you keep', color: 'e', min: 0, max: ROUNDS, get: () => many, set: (v) => { many = v; start = Math.min(start, ROUNDS + 1 - Math.max(1, many)); } });
  stage.choice({ label: 'The other one', options: RULES.map(([name]) => name), get: () => rule, set: (i) => { rule = i; } });
  const go = (r, s, m) => () => { [rule, start, many] = [r, s, m]; stage.update(); };
  return {
    checks: { echo: () => rule === 0 && many === 1 && start < ROUNDS, always: () => rule === 2 && many === ROUNDS, last: () => rule < 2 && many === 1 && start === ROUNDS },
    solve: { echo: go(0, 4, 1), always: go(2, 1, ROUNDS), last: go(0, ROUNDS, 1) },
  };
});
