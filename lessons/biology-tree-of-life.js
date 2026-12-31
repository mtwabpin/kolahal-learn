// A family tree of eight animals. Two points choose two of them, and the ways back to their last common ancestor light up.
// A fork can be turned: the order of the names changes, and who is related to whom doesn't.
visual('biology-tree-of-life', (stage) => {
  // Forks: how many million years ago, and what comes from them.
  const fork = (ago, ...kids) => ({ ago, kids });
  const ROOT = fork(460, 'Shark', fork(430, 'Salmon', fork(350, 'Frog', fork(320, fork(280, 'Lizard', fork(245, 'Crocodile', 'Pigeon')), fork(90, 'Dog', 'Human')))));
  const tips = (n) => (typeof n === 'string' ? [n] : n.kids.flatMap(tips)), forks = (n) => (typeof n === 'string' ? [] : [n, ...n.kids.flatMap(forks)]);
  const picked = ['Lizard', 'Crocodile'], GAP = 35, NOW = 222, X = (ago) => NOW - ago * 0.45, Y = (i) => 20 + GAP * i, SIDES = [240, 340];
  /** The last common ancestor of the two: the smallest fork that has both. */
  const shared = () => forks(ROOT).filter((f) => picked.every((p) => tips(f).includes(p))).at(-1);
  const pair = (...two) => two.every((t) => picked.includes(t));
  const turn = (f) => { f.kids.reverse(); };

  const svg = stage.svg(360, 312, 'A family tree of eight animals, from a common ancestor on the left to today on the right');
  const all = svg.group();
  let places = new Map();
  function draw() {
    all.clear();
    places = new Map();
    const order = tips(ROOT), low = Y(7) + 20;
    for (const ago of [400, 300, 200, 100, 0]) {
      all.add('line', { x1: X(ago), x2: X(ago), y1: 6, y2: low, class: 'grid' });
      all.add('text', { x: X(ago), y: low + 14, class: 'middle' }, ago || 'today');
    }
    all.add('text', { x: 262, y: low + 14 }, 'million years');
    all.add('text', { x: 262, y: low + 28 }, 'ago');
    const put = (n) => { const at = typeof n === 'string' ? [NOW, Y(order.indexOf(n))] : [X(n.ago), n.kids.map(put).reduce((s, [, y]) => s + y / 2, 0)]; places.set(n, at); return at; };
    put(ROOT);
    const from = shared();
    const way = (f, n) => { const [x, y] = places.get(f), [x2, y2] = places.get(n); return `M${x} ${y}V${y2}H${x2}`; };
    const [rx, ry] = places.get(ROOT);
    all.add('path', { d: `M2 ${ry}H${rx}`, class: 'f', style: 'stroke-width:3' });
    for (const f of forks(ROOT)) for (const n of f.kids) all.add('path', { d: way(f, n), class: 'f', style: 'stroke-width:3' });
    // The two ways, back to where they meet.
    if (typeof from !== 'string') {
      for (const [k, p] of picked.entries()) {
        for (const f of forks(from)) for (const n of f.kids) if (tips(n).includes(p) && picked[0] !== picked[1]) all.add('path', { d: way(f, n), class: 'ea'[k], style: 'stroke-width:5' });
      }
    }
    for (const f of forks(ROOT)) { const [x, y] = places.get(f), on = f === from && picked[0] !== picked[1]; all.add('circle', { cx: x, cy: y, r: on ? 9 : 4.5, class: on ? 'grip' : 'f solid', style: on ? '' : 'stroke:none' }); }
    order.forEach((name, i) => all.add('text', { x: 290, y: Y(i) + 5, class: `middle ${picked.includes(name) ? 'strong' : ''}`, style: 'fill:var(--text);font-size:14px' }, name));
    picked.forEach((p, k) => {
      const y = Y(order.indexOf(p));
      all.add('circle', { cx: SIDES[k], cy: y, r: 14, class: `${'ea'[k]} halo` });
      all.add('circle', { cx: SIDES[k], cy: y, r: 8, class: `${'ea'[k]} grip` });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => (picked[0] === picked[1] ? 'Twice the same animal' : `**${picked.join(', ').toLowerCase()}** | ancestor ≈ ${shared().ago} million years ago`));
  picked.forEach((_, k) => {
    const set = (i) => { picked[k] = tips(ROOT)[limit(Math.round(i), 0, 7)]; };
    stage.handle({
      at: () => [SIDES[k], Y(tips(ROOT).indexOf(picked[k]))], to: (_x, y) => set((y - Y(0)) / GAP), way: 'upright',
      axes: [{ label: `Animal ${k + 1}`, min: 0, max: 7, step: 1, get: () => tips(ROOT).indexOf(picked[k]), set, say: () => picked[k] }],
    });
  });
  stage.tap((x, y) => {
    const near = forks(ROOT).map((f) => [Math.hypot(places.get(f)[0] - x, places.get(f)[1] - y), f]).sort((a, b) => a[0] - b[0])[0];
    if (near[0] < 22) { turn(near[1]); stage.update(); }
  });
  stage.buttons([['Turn the fork where they meet', () => { if (picked[0] !== picked[1]) turn(shared()); }]]);
  const beside = () => { const o = tips(ROOT); return Math.abs(o.indexOf('Human') - o.indexOf('Shark')) === 1; };
  const choose = (a, b) => { [picked[0], picked[1]] = [a, b]; };
  return {
    checks: { crocodile: () => !stage.held && pair('Crocodile', 'Pigeon'), salmon: () => !stage.held && pair('Salmon', 'Human'), beside },
    solve: {
      crocodile: () => { choose('Pigeon', 'Crocodile'); stage.update(); }, salmon: () => { choose('Salmon', 'Human'); stage.update(); },
      beside: () => { choose('Shark', 'Human'); turn(ROOT); stage.update(); },
    },
    film: { beside: (film) => film.tap(...places.get(ROOT)) },
  };
});
