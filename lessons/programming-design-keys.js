// Three teams and their games through four years. A key that says something about the team changes with the team, and so does every cell that points to it. A number stays.
visual('programming-design-keys', (stage) => {
  const W = 360, H = 276, TY = [62, 112, 162], GY = [50, 81, 112, 143, 174], TIME = 236, X = (y) => 48 + 88 * (y - 1), INK = 'stroke:none;fill:var(--text)', START = [[10, 'red'], [10, 'blue'], [12, 'red']], GAMES = [0, 1, 0, 2, 1];
  let year = 1, number = 0;
  /** Team i in a year: one year older each year, and from year 3 the second one plays in red. */
  const team = (i, y) => [START[i][0] + y - 1, i === 1 && y >= 3 ? 'red' : START[i][1]];
  const key = (i, y = year) => (number ? String(i + 1) : `U${team(i, y)[0]}-${team(i, y)[1]}`);
  const twice = (i) => [0, 1, 2].some((k) => k !== i && key(k) === key(i));
  /** Cells written anew up to this year because a key changed: the key itself and each game that points to it. */
  function rewritten() {
    let n = 0;
    for (let y = 2; y <= year; y++) for (let i = 0; i < 3; i++) if (key(i, y) !== key(i, y - 1)) n += 1 + GAMES.filter((t) => t === i).length;
    return n;
  }
  const svg = stage.svg(W, H, 'A table of teams, a table of games that point to them, and a line of years'), g = svg.group();
  const cell = (x, y, w, c, words) => { g.add('rect', { x, y: y - 12, width: w, height: 24, rx: 6, style: 'fill:var(--card);stroke:none' }); g.add('rect', { x, y: y - 12, width: w, height: 24, rx: 6, class: `${c} area` }); g.add('text', { x: x + 8, y: y + 5, style: INK }, words); };
  stage.drawn(() => {
    g.clear();
    const edge = number ? 32 : 76, far = 238;
    GAMES.forEach((t, k) => [0, 1, 2].forEach((i) => { if (key(i) === key(t)) g.add('line', { x1: number ? 146 : edge + 4, y1: TY[i], x2: far, y2: GY[k], class: twice(t) ? 'c dashed' : 'e' }); }));
    g.add('text', { x: 4, y: 17, class: 'strong' }, 'teams');
    g.add('text', { x: 236, y: 17, class: 'strong' }, 'games');
    g.add('text', { x: 4, y: 37 }, 'key');
    if (number) { g.add('text', { x: 40, y: 37 }, 'age'); g.add('text', { x: 90, y: 37 }, 'color'); }
    g.add('text', { x: 326, y: 31 }, 'day');
    g.add('text', { x: far, y: 31 }, 'team');
    const mark = (i) => (twice(i) ? 'c' : !number && year > 1 ? 'b' : 'e');
    [0, 1, 2].forEach((i) => {
      cell(2, TY[i], edge, mark(i), key(i));
      if (number) { const [age, color] = team(i, year); cell(38, TY[i], 46, year > 1 ? 'b' : 'f', `U${age}`); cell(88, TY[i], 54, i === 1 && year >= 3 ? 'b' : 'f', color); }
    });
    GAMES.forEach((t, k) => { g.add('text', { x: 334, y: GY[k] + 5, style: INK }, k + 1); cell(far, GY[k], 76, mark(t), key(t)); });
    g.add('line', { x1: X(1), x2: X(4), y1: TIME, y2: TIME, class: 'axis' });
    for (let y = 1; y <= 4; y++) { g.add('circle', { cx: X(y), cy: TIME, r: 3, class: 'f solid plain' }); g.add('text', { x: X(y), y: TIME + 32, class: 'middle' }, y === 1 ? 'year 1' : y); }
    g.add('text', { x: X(3), y: TIME - 22, class: 'middle' }, 'U10-blue gets red shirts');
    g.add('circle', { cx: X(year), cy: TIME, r: 14, class: 'e halo' });
    g.add('circle', { cx: X(year), cy: TIME, r: 8, class: 'e grip' });
  });
  const set = (v) => { year = limit(Math.round(v), 1, 4); };
  stage.handle({ at: () => [X(year), TIME], way: 'sideways', to: (x) => set((x - 48) / 88 + 1), axes: [{ label: 'Year', min: 1, max: 4, step: 1, get: () => year, set }] });
  stage.numbers(() => `keys written anew: **${rewritten()}** | ${twice(0) ? '[c:two teams, one key]' : '[d:each key is different]'}`);
  stage.choice({ label: 'What the key is made of', options: ['Key: age and color', 'Key: a number'], get: () => number, set: (v) => { number = v; } });
  const go = (y, n) => () => { [year, number] = [y, n]; stage.update(); };
  return {
    checks: { older: () => !stage.held && !number && year === 2, same: () => !stage.held && !number && year >= 3, number: () => !stage.held && number === 1 && year >= 3 },
    solve: { older: go(2, 0), same: go(3, 0), number: go(3, 1) },
  };
});
