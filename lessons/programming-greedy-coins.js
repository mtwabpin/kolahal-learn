// A greedy choice: coins are rods as long as their value, and must fill a length that a finger pulls. Above, the greedy way; below, one's own.
visual('programming-greedy-coins', (stage) => {
  const W = 360, H = 214, LEFT = 14, UNIT = 22, MOST = 15, SETS = [[1, 3, 4], [1, 2, 5]], COLORS = ['f', 'a', 'b'];
  let kind = 0, amount = 6, mine = [], over = 0; // over: a coin that didn't fit
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  /** Always the largest coin that still fits. */
  function greedy() {
    const out = [];
    for (const coin of [...SETS[kind]].reverse()) while (sum(out) + coin <= amount) out.push(coin);
    return out;
  }
  const paid = () => sum(mine) === amount;
  const fit = () => { over = 0; while (sum(mine) > amount) mine.pop(); };
  function add(i) {
    const coin = SETS[kind][i];
    over = sum(mine) + coin > amount ? coin : 0;
    if (!over) mine.push(coin);
  }
  const svg = stage.svg(W, H, 'An amount as a length, filled with coins as rods: once in the greedy way and once in your own');
  const X = (v) => LEFT + v * UNIT, shapes = svg.group();
  function rods(list, y) {
    shapes.add('rect', { x: X(0), y, width: amount * UNIT, height: 40, rx: 8, class: 'grid' });
    let at = 0;
    for (const coin of list) {
      shapes.add('rect', { x: X(at) + 1.5, y: y + 3, width: coin * UNIT - 3, height: 34, rx: 7, class: `${COLORS[SETS[kind].indexOf(coin)]} area` });
      shapes.add('text', { x: X(at + coin / 2), y: y + 26, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:16px;font-weight:600' }, coin);
      at += coin;
    }
  }
  function draw() {
    shapes.clear();
    const end = X(amount), coins = (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`;
    shapes.add('line', { x1: end, x2: end, y1: 36, y2: H - 10, class: 'e dashed' });
    for (let v = 0; v <= MOST; v++) shapes.add('line', { x1: X(v), x2: X(v), y1: v % 5 ? 28 : 24, y2: 36, class: v <= amount ? 'axis' : 'grid' });
    shapes.add('line', { x1: X(0), x2: end, y1: 36, y2: 36, class: 'e heavy' });
    shapes.add('circle', { cx: end, cy: 36, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: end, cy: 36, r: 8, class: 'e grip' });
    shapes.add('text', { x: limit(end / 2, 50, 200), y: 18, class: 'e strong middle' }, `To pay: ${amount}`);
    shapes.add('text', { x: X(0), y: 74 }, `Greedy, the largest first: ${coins(greedy().length)}`);
    rods(greedy(), 82);
    shapes.add('text', { x: X(0), y: 148 }, mine.length ? `Yours: ${coins(mine.length)}` : 'Yours: add coins with the buttons');
    rods(mine, 156);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [X(amount), 36], way: 'sideways',
    to: (x) => { amount = limit(Math.round((x - LEFT) / UNIT), 1, MOST); fit(); },
    axes: [{ label: 'The amount to pay', min: 1, max: MOST, step: 1, get: () => amount, set: (v) => { amount = v; fit(); } }],
  });
  stage.numbers(() => {
    if (over) return `${over} is too much, ${amount - sum(mine)} is left to pay`;
    if (!paid()) return `${amount - sum(mine)} left to pay`;
    const less = greedy().length - mine.length;
    return less > 0 ? `**Paid**, with ${less} ${less === 1 ? 'coin' : 'coins'} fewer than greedy` : less ? '**Paid**, but greedy needs fewer' : '**Paid**, with as many coins as greedy';
  });
  stage.buttons([...[0, 1, 2].map((i) => [() => `+ ${SETS[kind][i]}`, () => add(i)]), ['Undo', () => { mine.pop(); over = 0; }]]);
  stage.choice({ label: 'The coins there are', options: SETS.map((s) => `Coins ${s.join(', ')}`), get: () => kind, set: (i) => { kind = i; mine = []; over = 0; } });
  const better = () => paid() && mine.length < greedy().length;
  const set = (k, a, list) => () => { [kind, amount, mine, over] = [k, a, [...list], 0]; stage.update(); };
  return {
    checks: { six: () => kind === 0 && amount === 6 && better(), other: () => kind === 0 && amount !== 6 && better(), thirteen: () => kind === 1 && amount === 13 && paid() && mine.length === 4 },
    solve: { six: set(0, 6, [3, 3]), other: set(0, 10, [4, 3, 3]), thirteen: set(1, 13, [5, 5, 2, 1]) },
    film: {
      thirteen: async (film) => {
        await film.press('Coins 1, 2, 5', 0);
        await film.set(0, 13);
        for (const coin of [5, 5, 2, 1]) await film.press(`+ ${coin}`, 0);
      },
    },
  };
});
