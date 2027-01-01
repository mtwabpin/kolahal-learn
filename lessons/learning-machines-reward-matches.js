// A program that has learned a game by playing against itself, and a finger that plays against it. Twelve matches, each side takes 1 to 3, and who takes the last one wins. Under every match
// stands what it has learned for a row of that length: for each move a filled disc if it has led to wins, a ring if it has led to losses, larger the surer it is.
visual('learning-machines-reward-matches', (stage) => {
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 250, ALL = 12, WIDE = 25, LEFT = 54, MATCH = 54, TABLE = 138, LINE = 27, MOST = 200, BY = 5, RATE = 0.1, TRY = 0.3;
  // The whole practice beforehand: what was known after 0, 5, 10 … games. worth[n][t - 1] is how good it is to take t of n matches: 1 for a sure win, −1 for a sure loss.
  const random = draws(3), worth = Array.from({ length: ALL + 1 }, (_, n) => Array(Math.min(n, 3)).fill(0)), stages = [];
  const best = (w, n) => w[n].indexOf(Math.max(...w[n])) + 1;
  for (let game = 0; game <= MOST; game++) {
    if (game % BY === 0) stages.push(worth.map((w) => [...w]));
    for (let n = ALL; n > 0;) {
      const take = random() < TRY ? 1 + Math.floor(random() * worth[n].length) : best(worth, n), rest = n - take;
      // What is left is the other side's turn: its best is my worst.
      worth[n][take - 1] += RATE * ((rest ? -Math.max(...worth[rest]) : 1) - worth[n][take - 1]);
      n = rest;
    }
  }
  let games = 0, first = 0, taken = [], said = ''; // who took each match, from the right: 0 is the person, 1 the program
  const left = () => ALL - taken.length, known = () => stages[games / BY], over = () => !left(), won = () => over() && taken.at(-1) === 0;
  const take = (who, n) => { taken.push(...Array(n).fill(who)); };
  function reply() { const n = best(known(), left()); take(1, n); said = `[c:It takes ${n}.]`; }
  function begin() { taken = []; said = ''; if (first) reply(); }
  function mine(n) { if (n > left()) return; take(0, n); said = ''; if (left()) reply(); }

  const svg = stage.svg(W, H, 'Twelve matches in a row, and under each of them three signs for what the program has learned about taking 1, 2 or 3');
  const X = (n) => LEFT + (n - 0.5) * WIDE;
  const here = svg.add('rect', { y: 8, width: WIDE, height: 222, rx: 8, class: 'e area plain', style: 'fill-opacity:.2' });
  const matches = Array.from({ length: ALL }, (_, i) => { const g = svg.group({ transform: `translate(${X(i + 1)} ${MATCH})` }); return { g, stick: g.add('path', { d: 'M0 -18V34', style: 'stroke-width:5;stroke-linecap:round' }), head: g.add('circle', { cy: -22, r: 6.5 }) }; });
  for (let n = 1; n <= ALL; n++) svg.add('text', { x: X(n), y: 110, class: 'middle' }, n);
  for (const t of [1, 2, 3]) svg.add('text', { x: 4, y: TABLE + (t - 1) * LINE + 5 }, `take ${t}`);
  svg.add('line', { x1: 4, x2: W - 4, y1: 117, y2: 117, class: 'grid' });
  const signs = svg.group();
  svg.add('circle', { cx: 62, cy: 238, r: 6, class: 'd solid plain' });
  svg.add('text', { x: 73, y: 243 }, 'led to wins');
  svg.add('circle', { cx: 196, cy: 238, r: 5, class: 'c', style: 'stroke-width:2' });
  svg.add('text', { x: 207, y: 243 }, 'led to losses');
  stage.drawn(() => {
    matches.forEach(({ g, stick, head }, i) => {
      const who = taken[ALL - 1 - i], c = who === undefined ? '' : ['a', 'c'][who];
      svg.set(g.root, { style: who === undefined ? '' : 'opacity:.45' });
      svg.set(stick, { class: who === undefined ? 'b' : c });
      svg.set(head, { class: who === undefined ? 'c solid plain' : `${c} dashed`, style: who === undefined ? '' : 'fill:none' });
    });
    svg.show(here, !over());
    if (!over()) svg.set(here, { x: X(left()) - WIDE / 2 });
    signs.clear();
    known().forEach((w, n) => w.forEach((v, t) => {
      const r = 1.5 + Math.abs(v) * 9;
      if (Math.abs(v) < 0.02) signs.add('circle', { cx: X(n), cy: TABLE + t * LINE, r: 1.5, class: 'f solid plain' });
      else signs.add('circle', { cx: X(n), cy: TABLE + t * LINE, r, class: v > 0 ? 'd solid plain' : 'c', style: v > 0 ? '' : 'stroke-width:2' });
    }));
  });
  stage.numbers(() => (over() ? `${said} **${won() ? 'You took the last one: you win' : 'The last one is gone: it wins'}**` : `${said} **${left()} left**, [a:your turn]`).trim());
  stage.buttons([1, 2, 3].map((n) => [`Take ${n}`, () => mine(n)]));
  stage.choice({ label: 'Who begins', options: ['You begin', 'It begins'], get: () => first, set: (i) => { first = i; begin(); } });
  stage.slider({ label: 'games against itself before this one', min: 0, max: MOST, step: BY, get: () => games, set: (v) => { if (v !== games) { games = snap(v, BY); begin(); } } });
  const more = stage.buttons([['New game', begin]]), newGame = () => more.show(over());
  stage.again.push(newGame);
  newGame();
  // moves are the numbers to take. Without them it is played as the table says: always leave 4, 8 or 12.
  const play = (g, who, moves) => () => { [games, first] = [g, who]; begin(); for (let i = 0; !over(); i++) mine(moves?.[i] ?? left() % 4); stage.update(); };
  const film = (g, who, moves) => async (f) => { await f.set(2, g); await f.set(1, who); begin(); stage.update(); for (let i = 0; !over(); i++) await f.press(`Take ${moves?.[i] ?? left() % 4}`, 0.5); };
  return {
    checks: { fresh: () => !games && won(), full: () => games >= 100 && !first && over(), second: () => games >= 100 && first === 1 && won() },
    solve: { fresh: play(0, 0, [3, 1, 2, 3]), full: play(150, 0, [3, 2, 1]), second: play(150, 1) },
    film: { fresh: film(0, 0, [3, 1, 2, 3]), full: film(150, 0, [3, 2, 1]), second: film(150, 1) },
  };
});
