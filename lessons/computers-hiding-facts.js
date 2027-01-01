// Four hundred people as points, by age and by where they live. One of them is you. Two edges say how exactly each fact is known: the finer, the fewer people fit, until only you are left.
visual('computers-hiding-facts', (stage) => {
  // The people are invented: one in each cell of a grid of 25 by 16, at a place by chance, and one in four of them wears glasses.
  let seed = 20270101;
  const chance = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const PEOPLE = Array.from({ length: 400 }, (_, i) => ({ age: (i % 25 + chance()) * 3.2, km: (Math.floor(i / 25) + chance()) / 1.6, glasses: chance() < 0.25 }));
  const YOU = PEOPLE[212];
  YOU.glasses = true;
  const LEFT = 12, RIGHT = 318, TOP = 12, BOTTOM = 252, X = (a) => LEFT + a / 80 * (RIGHT - LEFT), Y = (k) => BOTTOM - k / 10 * (BOTTOM - TOP), OLD = [1, 39], FAR = [0.1, 4.5];
  let years = 15, km = 2.5, third = 0;
  const fits = (p) => Math.abs(p.age - YOU.age) <= years && Math.abs(p.km - YOU.km) <= km && (!third || p.glasses), count = () => PEOPLE.filter(fits).length;
  const svg = stage.svg(360, 314, 'Four hundred people by age and place, and a window around you that shows how exactly both are known');
  svg.add('rect', { x: LEFT, y: TOP, width: RIGHT - LEFT, height: BOTTOM - TOP, rx: 8, class: 'f area plain', style: 'fill-opacity:.1' });
  const bands = svg.group(), dots = svg.group(), over = svg.group();
  stage.drawn(() => {
    for (const g of [bands, dots, over]) g.clear();
    const x1 = Math.max(LEFT, X(YOU.age - years)), x2 = Math.min(RIGHT, X(YOU.age + years)), y1 = Math.max(TOP, Y(YOU.km + km)), y2 = Math.min(BOTTOM, Y(YOU.km - km)), n = count();
    bands.add('rect', { x: x1, y: TOP, width: x2 - x1, height: BOTTOM - TOP, class: 'b area plain', style: 'fill-opacity:.13' });
    bands.add('rect', { x: LEFT, y: y1, width: RIGHT - LEFT, height: y2 - y1, class: 'e area plain', style: 'fill-opacity:.13' });
    const near = [], rest = [];
    for (const p of PEOPLE) if (p !== YOU) (fits(p) ? near : rest).push(`M${round(X(p.age), 1)} ${round(Y(p.km), 1)}h0`);
    dots.add('path', { d: rest.join(''), style: 'stroke:var(--muted);stroke-opacity:.45;stroke-width:4.5' });
    dots.add('path', { d: near.join(''), style: 'stroke:var(--text);stroke-width:6.5' });
    bands.add('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, rx: 2, class: n === 1 ? 'c bold' : 'd bold' });
    over.add('circle', { cx: X(YOU.age), cy: Y(YOU.km), r: 6.5, class: 'a solid plain' });
    over.add('circle', { cx: X(YOU.age), cy: Y(YOU.km), r: 10, class: 'a bold' });
    const hx = X(YOU.age + years), hy = Y(YOU.km + km);
    over.add('line', { x1: hx, x2: hx, y1: y1, y2: BOTTOM + 20, class: 'b bold' });
    over.add('line', { x1: x1, x2: RIGHT + 20, y1: hy, y2: hy, class: 'e bold' });
    for (const [x, y, c] of [[hx, BOTTOM + 22, 'b'], [RIGHT + 22, hy, 'e']]) { over.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); over.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); }
    over.add('text', { x: LEFT, y: 308, class: 'b', style: 'font-weight:600' }, `age: to ± ${years} year${years === 1 ? '' : 's'}`);
    over.add('text', { x: 348, y: 308, class: 'e end', style: 'font-weight:600' }, `home: to ± ${km < 1 ? `${round(km * 1000, 0)} m` : `${km.toFixed(1)} km`}`);
  });
  stage.numbers(() => { const n = count(); return n === 1 ? '[c:Only you fit]' : `**${n}** of 400 people fit, and one is [a:you]`; });
  const old = (v) => { years = limit(round(v, 0), ...OLD); }, far = (v) => { km = limit(round(v, 1), ...FAR); };
  stage.handle({ at: () => [X(YOU.age + years), BOTTOM + 22], way: 'sideways', to: (x) => old((x - LEFT) / (RIGHT - LEFT) * 80 - YOU.age),
    axes: [{ label: 'Age known to plus or minus', min: OLD[0], max: OLD[1], step: 1, get: () => years, set: old, say: (v) => `${v} years` }] });
  stage.handle({ at: () => [RIGHT + 22, Y(YOU.km + km)], way: 'upright', to: (x, y) => far((BOTTOM - y) / (BOTTOM - TOP) * 10 - YOU.km),
    axes: [{ label: 'Home known to plus or minus', min: FAR[0], max: FAR[1], step: 0.1, get: () => km, set: far, say: (v) => `${round(v, 1)} km` }] });
  stage.choice({ label: 'A third fact', options: ['Two facts', 'Third: glasses'], get: () => third, set: (i) => { third = i; } });
  const free = () => !stage.held, go = (a, k, t) => () => { years = a; km = k; third = t; stage.update(); };
  return {
    checks: { alone: () => free() && !third && count() === 1, crowd: () => free() && !third && count() >= 20, third: () => free() && third === 1 && count() >= 20 },
    solve: { alone: go(1, 0.4, 0), crowd: go(8, 1.8, 0), third: go(20, 2.6, 1) },
  };
});
