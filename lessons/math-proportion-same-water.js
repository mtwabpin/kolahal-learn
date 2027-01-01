// The same 24 squares of water in a tank with a wall that slides: width times height stays 24. The same picture counts workers and days.
visual('math-proportion-same-water', (stage) => {
  const ALL = 24, LEFT = 70, FLOOR = 250, U = 18.5, LEAST = 2, MOST = 12, HOLD = 140;
  let wide = 4, work = 0;
  const high = (w = wide) => ALL / w, X = (v) => LEFT + v * U, Y = (v) => FLOOR - v * U;
  const setWide = (v) => { wide = limit(Math.round(v), LEAST, MOST); }, seen = new Set();

  const svg = stage.svg(360, 282, 'A tank seen from the side, with 24 squares of water. Its right wall can be moved, and the water stands higher or lower');
  const id = `water${Stage.count = (Stage.count ?? 0) + 1}`, clip = svg.add('clipPath', { id }), cut = svg.add('rect', { x: LEFT });
  clip.append(cut);
  const water = svg.add('rect', { x: LEFT, class: 'a area plain' });
  const squares = svg.add('path', { 'clip-path': `url(#${id})`, style: 'stroke:var(--card);stroke-width:1.5',
    d: Array.from({ length: MOST + 1 }, (_, v) => `M${X(v)} ${FLOOR}V${Y(MOST)}M${LEFT} ${Y(v)}H${X(MOST)}`).join('') });
  const top = svg.add('path', { class: 'a heavy' }), marks = svg.group();
  svg.add('path', { d: `M${LEFT} ${Y(MOST) - 8}V${FLOOR}H${X(MOST) + 16}`, class: 'bold' });
  const wall = svg.add('path', { class: 'e heavy' }), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const across = svg.add('text', { y: FLOOR + 22, class: 'e strong middle' }), up = svg.add('text', { x: LEFT - 10, class: 'a strong end' }), upName = svg.add('text', { x: LEFT - 10, class: 'end' });
  stage.drawn(() => {
    seen.add(wide);
    const y = Y(high());
    for (const r of [cut, water]) svg.set(r, { y, width: wide * U, height: FLOOR - y });
    svg.set(top, { d: `M${LEFT} ${y}H${X(wide)}` });
    svg.set(wall, { d: `M${X(wide)} ${Y(MOST) - 8}V${FLOOR}` });
    svg.set(grip.root, { transform: `translate(${X(wide)} ${HOLD})` });
    svg.set(across, { x: X(wide / 2) }, work ? `${wide} workers` : `${wide} wide`);
    const t = is(high(), 1).replace('= ', '');
    svg.set(up, { y: y + 5 + (FLOOR - y) / 2 - 8 }, t);
    svg.set(upName, { y: y + 5 + (FLOOR - y) / 2 + 9 }, work ? 'days' : 'high');
    // The corners the water has had stay behind: they lie on a curve, not on a straight line.
    marks.clear();
    for (const w of seen) if (w !== wide) marks.add('circle', { cx: X(w), cy: Y(high(w)), r: 4, class: 'b dot' });
  });
  stage.numbers(() => { const h = is(high(), 1).replace('= ', ''); return work ? `[e:${wide} workers] · [a:${h} days] = **24 days of work**` : `[e:${wide} wide] · [a:${h} high] = **24 squares**`; });
  stage.handle({ at: () => [X(wide), HOLD], to: (x) => setWide((x - LEFT) / U), way: 'sideways',
    axes: [{ label: 'The width of the tank, or the number of workers', min: LEAST, max: MOST, step: 1, get: () => wide, set: setWide, say: (v) => `${v}, and ${is(high(v), 1).replace('= ', '')} high` }] });
  stage.choice({ label: 'What the squares are', options: ['Water', 'Work'], get: () => work, set: (i) => { work = i; } });
  const set = (w, m) => () => { [wide, work] = [w, m]; stage.update(); };
  return {
    checks: { twice: () => !stage.held && wide === 8 && !work, tall: () => !stage.held && wide === 3 && !work, days: () => !stage.held && wide === 12 && !!work },
    solve: { twice: set(8, 0), tall: set(3, 0), days: set(12, 1) },
  };
});
