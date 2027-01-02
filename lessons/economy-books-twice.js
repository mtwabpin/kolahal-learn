// Double entry: four accounts, and an arrow with 20 coins. The finger puts its two ends, and each way has a meaning.
visual('economy-books-twice', (stage) => {
  const NAMES = ['Till', 'Flour', 'Debts', 'Sales'], BEFORE = [50, 0, -50, 0], SUM = 20;
  const BOX = [[8, 8], [214, 8], [8, 176], [214, 176]], SPOT = [[126, 92], [234, 92], [126, 160], [234, 160]];
  // What an arrow from the first to the second account says.
  const MEANS = [
    ['', 'You buy flour and pay from the till', 'You pay back a debt from the till', 'You give a customer the money back'],
    ['You give flour back and get the money', '', 'You give back flour that you hadn\'t paid', 'A customer who paid with flour gets it back'],
    ['You borrow 20 coins', 'You take flour now and will pay later', '', 'You promise a customer the money back'],
    ['You sell bread for coins', 'You sell bread and are paid in flour', 'You pay a debt with bread', ''],
  ];
  let from = 2, to = 0;
  const change = (i) => (i === to ? SUM : 0) - (i === from ? SUM : 0), now = (i) => BEFORE[i] + change(i);
  // An account has its rest on one side: on the left when more went there than came from there. No minus, as in books on paper.
  const side = (v) => (v > 0 ? 'left' : v < 0 ? 'right' : ''), all = (way) => NAMES.reduce((s, _, i) => s + Math.max(0, way * now(i)), 0);

  const svg = stage.svg(360, 290, 'Four accounts: till, flour, debts and sales. An arrow carries 20 coins from one to another, and the entry stands below');
  const boxes = NAMES.map((name, i) => {
    const [x, y] = BOX[i], box = svg.add('rect', { x, y, width: 138, height: 62, rx: 12 });
    svg.add('text', { x: x + 12, y: y + 24, class: 'strong', style: 'stroke:none' }, name);
    return { box, value: svg.add('text', { x: x + 126, y: y + 25, class: 'end', style: 'stroke:none;fill:var(--text);font-size:18px;font-weight:700' }), side: svg.add('text', { x: x + 126, y: y + 48, class: 'end', style: 'stroke:none;fill:var(--muted)' }), by: svg.add('text', { x: x + 12, y: y + 48, style: 'stroke:none' }) };
  });
  const arrow = svg.arrow('e heavy'), ends = ['c', 'd'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const entry = (x, c) => [svg.add('text', { x, y: 262, class: c, style: 'stroke:none' }), svg.add('text', { x, y: 281, class: 'strong', style: 'stroke:none' })];
  const left = entry(8, 'd'), right = entry(214, 'c');
  svg.add('line', { x1: 180, x2: 180, y1: 250, y2: 286, class: 'axis' });
  stage.drawn(() => {
    boxes.forEach((b, i) => {
      const d = change(i), c = d > 0 ? 'd' : d < 0 ? 'c' : '';
      svg.set(b.box, { class: d ? `${c} area bold` : 'grid' });
      svg.set(b.value, {}, Math.abs(now(i)));
      svg.set(b.side, {}, side(now(i)));
      svg.set(b.by, { class: c }, d ? `${SUM} ${d > 0 ? 'to' : 'from'} here` : '');
    });
    const [a, b] = [SPOT[from], SPOT[to]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    arrow.to(a[0] + u[0] * 14, a[1] + u[1] * 14, b[0] - u[0] * 14, b[1] - u[1] * 14, 16);
    [a, b].forEach(([x, y], k) => ends[k].forEach((e) => svg.set(e, { cx: x, cy: y })));
    svg.set(left[0], {}, 'left: where it goes'); svg.set(left[1], {}, `${NAMES[to]} ${SUM}`);
    svg.set(right[0], {}, 'right: where from'); svg.set(right[1], {}, `${NAMES[from]} ${SUM}`);
  });
  // An end that is put where the other one is changes places with it.
  const start = (i) => { if (i === to) to = from; from = i; }, end = (i) => { if (i === from) from = to; to = i; };
  const near = (x, y) => (x > 180 ? 1 : 0) + (y > 126 ? 2 : 0), axis = (label, get, set) => [{ label, min: 0, max: 3, step: 1, get, set: (v) => set(limit(Math.round(v), 0, 3)), say: (v) => NAMES[v] }];
  stage.handle({ at: () => SPOT[from], to: (x, y) => start(near(x, y)), axes: axis('The account it comes from', () => from, start) });
  stage.handle({ at: () => SPOT[to], to: (x, y) => end(near(x, y)), axes: axis('The account it goes to', () => to, end) });
  stage.numbers(() => `**${MEANS[from][to]}** | all on the left: ${all(1)} | all on the right: ${all(-1)}`);
  const is_ = (a, b) => () => !stage.held && from === a && to === b, set = (a, b) => () => { [from, to] = [a, b]; stage.update(); };
  return { checks: { buy: is_(0, 1), sell: is_(3, 0), later: is_(2, 1) }, solve: { buy: set(0, 1), sell: set(3, 0), later: set(2, 1) } };
});
