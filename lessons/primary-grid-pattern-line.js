// A pattern becomes a line: a finger pulls bicycles or tricycles into a row, and each new one leaves a dot on the grid for the number of its wheels.
visual('primary-grid-pattern-line', (stage) => {
  const KINDS = [{ name: 'bicycles', one: 'bicycle', wheels: 2, color: 'a' }, { name: 'tricycles', one: 'tricycle', wheels: 3, color: 'b' }];
  const MOST = 6, TOP = 18, LEFT = 46, S = 44, BASE = 218, W = 11, LANE = 262;
  let kind = 0;
  const has = [1, 2];
  const X = (v) => LEFT + v * S, Y = (v) => BASE - v * W;
  const svg = stage.svg(360, 284, 'A grid: across is the number of bicycles or tricycles, up is the number of their wheels');
  for (let v = 0; v <= TOP; v += 2) {
    svg.add('path', { d: `M${X(0)} ${Y(v)}H${X(MOST) + 10}`, class: 'grid' });
    svg.add('text', { x: LEFT - 8, y: Y(v) + 5, class: 'end' }, v);
  }
  for (let v = 0; v <= MOST; v++) {
    svg.add('path', { d: `M${X(v)} ${Y(0)}V${Y(TOP)}`, class: 'grid' });
    if (v) svg.add('text', { x: X(v), y: BASE + 17, class: 'strong middle' }, v);
  }
  svg.add('path', { d: `M${X(0)} ${Y(TOP) - 6}V${BASE}H${X(MOST) + 14}`, class: 'axis bold' });
  svg.add('text', { x: X(0) + 8, y: Y(TOP) + 5, class: 'strong', style: 'paint-order:stroke;stroke:var(--card);stroke-width:6' }, 'wheels');
  const dots = svg.group(), lane = svg.group();
  function wheel(x, r, color) {
    lane.add('circle', { cx: x, cy: LANE + 14 - r, r, class: `${color} bold`, style: 'fill:var(--card)' });
    lane.add('circle', { cx: x, cy: LANE + 14 - r, r: 1.8, class: `${color} solid plain` });
  }
  function cycle(x, k) {
    const { color } = KINDS[k], frame = (d) => lane.add('path', { d, class: `${color} bold`, style: 'stroke-linecap:round;stroke-linejoin:round' });
    if (k) {
      wheel(x - 13, 5.5, color);
      wheel(x - 3, 5.5, color);
      wheel(x + 11, 8, color);
      frame(`M${x - 8} ${LANE + 3}L${x + 7} ${LANE - 3}M${x + 11} ${LANE + 6}L${x + 6} ${LANE - 9}h-5M${x - 8} ${LANE + 3}v-7h-4h8`);
    } else {
      wheel(x - 10, 7.5, color);
      wheel(x + 10, 7.5, color);
      frame(`M${x - 10} ${LANE + 6}L${x - 5} ${LANE - 4}H${x + 6}L${x} ${LANE + 6}ZM${x} ${LANE + 6}L${x - 6} ${LANE - 8}h-3h6M${x + 10} ${LANE + 6}L${x + 5} ${LANE - 9}h5`);
    }
  }
  const grip = svg.group(), end = () => [X(has[kind]) + 34, LANE];
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    dots.clear();
    lane.clear();
    const n = has[kind], { wheels, color } = KINDS[kind], all = n * wheels;
    KINDS.forEach((k, i) => {
      // The row of dots goes on, but between them there is nothing: half a bicycle has no place here.
      const far = Math.min(MOST, TOP / k.wheels);
      dots.add('path', { d: `M${X(0)} ${Y(0)}L${X(far)} ${Y(far * k.wheels)}`, class: `${k.color} dashed${i === kind ? ' bold' : ''}` });
    });
    dots.add('path', { d: `M${X(n)} ${BASE}V${Y(all)}H${X(0)}`, class: 'e bold' });
    KINDS.forEach((k, i) => { for (let v = 1; v <= has[i]; v++) dots.add('circle', { cx: X(v), cy: Y(v * k.wheels), r: i === kind ? 7 : 5, class: `${k.color} dot` }); });
    const left = kind === 1, last = n === MOST; // at the last one there is only room above
    dots.add('text', { x: last && !left ? 358 : X(n) + (left ? -10 : 10), y: Y(all) + (left ? -9 : last ? -13 : 20), class: `${color} ${left || last ? 'end' : ''}`, style: 'font-size:17px;font-weight:600;fill:var(--c);paint-order:stroke;stroke:var(--card);stroke-width:6' }, `(${n}, ${all})`);
    for (let v = 1; v <= n; v++) cycle(X(v), kind);
    lane.add('path', { d: `M${X(0)} ${LANE + 16}H${end()[0]}`, class: 'f bold' });
    svg.set(grip.root, { transform: `translate(${end().join(' ')})` });
  });
  stage.numbers(() => { const n = has[kind], k = KINDS[kind]; return `[${k.color}:${n} ${n > 1 ? k.name : k.one}] | ${n} × ${k.wheels} = **${n * k.wheels} wheels**`; });
  stage.handle({
    at: end, way: 'sideways', to: (x) => { has[kind] = limit(Math.round((x - 34 - LEFT) / S), 1, MOST); },
    axes: [{ label: 'How many are in the row', min: 1, max: MOST, step: 1, get: () => has[kind], set: (v) => { has[kind] = v; } }],
  });
  stage.choice({ label: 'What is in the row', options: ['Bicycles', 'Tricycles'], get: () => kind, set: (i) => { kind = i; } });
  const set = (k, n) => () => { kind = k; has[k] = n; stage.update(); };
  return {
    checks: { four: () => !kind && has[0] === 4, twelve: () => kind === 1 && has[1] === 4, same: () => !kind && has[0] === 6 },
    solve: { four: set(0, 4), twelve: set(1, 4), same: set(0, 6) },
  };
});
