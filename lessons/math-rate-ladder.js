// Two rates that belong together: a ladder of 5 m whose foot is pulled away from the wall, and how fast its top comes down.
visual('math-rate-ladder', (stage) => {
  const W = 360, H = 322, LONG = 5, S = 52, WALL = 66, GROUND = 284, ARROW = 26;
  const top = (x) => Math.sqrt(LONG * LONG - x * x), ratio = (x) => x / top(x);
  let x = 1.5, speed = 1;

  const svg = stage.svg(W, H, 'A ladder leans on a wall. Its foot moves away from the wall, and its top moves down');
  svg.add('path', { d: `M${WALL} 12V${GROUND}H352`, class: 'axis bold' });
  const before = svg.group(), ladder = svg.add('line', { class: 'heavy', style: 'stroke:var(--text)' });
  const long = svg.add('text', { class: 'strong' }, '5 m');
  const names = { x: svg.add('text', { y: GROUND + 24, class: 'a strong middle' }, 'x'), y: svg.add('text', { x: WALL - 26, class: 'b strong middle' }, 'y') };
  const foot = svg.arrow('a heavy'), fall = svg.arrow('b heavy'), head = svg.add('circle', { r: 5, class: 'b dot' });
  const grip = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];

  const X = (m) => WALL + m * S, Y = (m) => GROUND - m * S;
  function draw() {
    const y = top(x);
    before.clear();
    // Where it was for each half meter of the foot: even steps on the ground, and longer and longer ones on the wall.
    for (let k = 0; k * 0.5 < x + 0.001; k++) {
      const a = k * 0.5, b = top(a);
      before.add('line', { x1: X(a), y1: GROUND, x2: WALL, y2: Y(b), class: 'grid' });
      before.add('line', { x1: X(a), x2: X(a), y1: GROUND, y2: GROUND + 8, class: 'a bold' });
      before.add('line', { x1: WALL - 9, x2: WALL, y1: Y(b), y2: Y(b), class: 'b bold' });
    }
    svg.set(ladder, { x1: X(x), y1: GROUND, x2: WALL, y2: Y(y) });
    svg.set(long, { x: X(x * 0.45) + 12, y: Y(y * 0.55) - 8 });
    svg.set(names.x, { x: X(x / 2) });
    svg.set(names.y, { y: Y(y / 2) + 5 });
    foot.to(X(x), GROUND, X(x) + speed * ARROW, GROUND);
    fall.to(WALL, Y(y), WALL, Y(y) + speed * ratio(x) * ARROW);
    svg.set(head, { cx: WALL, cy: Y(y) });
    for (const g of grip) svg.set(g, { cx: X(x), cy: GROUND });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:x] ${is(x)} m, at [a:${say(speed)} m/s] | [b:y] ${is(top(x))} m, falls at [b:${say(speed * ratio(x))} m/s]`);
  const set = (v) => { x = limit(snap(v, 0.05), 0.5, 4.5); };
  stage.handle({ at: () => [X(x), GROUND], to: (px) => set((px - WALL) / S), way: 'sideways', axes: [{ label: 'Distance of the foot from the wall', min: 0.5, max: 4.5, step: 0.05, get: () => x, set, say: (v) => `${say(v)} m` }] });
  stage.slider({ label: 'Speed of the foot', color: 'a', min: 0.5, max: 2, step: 0.5, get: () => speed, set: (v) => { speed = v; }, say: (v) => `${say(v)} m/s` });
  const go = (a, v) => () => { set(a); speed = v; stage.update(); };
  return {
    checks: {
      same: () => Math.abs(ratio(x) - 1) < 0.045,
      twice: () => Math.abs(ratio(x) - 2) < 0.11,
      known: () => Math.abs(x - 3) < 0.01 && speed === 2,
    },
    solve: { same: go(3.55, 1), twice: go(4.45, 1), known: go(3, 2) },
  };
});
