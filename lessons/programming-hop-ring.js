// Powers with remainders: a crank turns evenly, and with each step a point on a ring of 16 numbers is multiplied. It lands all over the ring.
visual('programming-hop-ring', (stage) => {
  const W = 360, H = 244, P = 17, BEN = 11, CRANK = [70, 134], ARM = 44, RING = [252, 134], R = 82, YOURS = 4, HIS = 7;
  let base = 3, hops = 1;
  /** The numbers the point comes to: 1, then each times base, less all whole 17s. */
  const path = () => { const list = [1]; for (let k = 0; k < hops; k++) list.push(list[k] * base % P); return list; };
  const turn = (v, of) => (v / of) * TAU, on = ([cx, cy], r, angle) => [cx + r * Math.sin(angle), cy - r * Math.cos(angle)];
  const spot = (n) => on(RING, R, turn(n - 1, P - 1)), grip = () => on(CRANK, ARM, turn(hops, 16));
  const svg = stage.svg(W, H, 'A crank with 16 positions, and a ring with the numbers 1 to 16');
  svg.add('circle', { cx: CRANK[0], cy: CRANK[1], r: ARM, class: 'f' });
  for (let k = 1; k <= 16; k++) { const a = turn(k, 16), [x1, y1] = on(CRANK, ARM + 17, a), [x2, y2] = on(CRANK, ARM + (k % 4 ? 20 : 23), a); svg.add('line', { x1, y1, x2, y2, class: 'f' }); }
  svg.add('circle', { cx: RING[0], cy: RING[1], r: R, class: 'grid' });
  const shapes = svg.group(), jump = svg.arrow('b bold'), over = svg.group();
  svg.add('text', { x: CRANK[0], y: 16, class: 'middle' }, 'number of hops');
  svg.add('text', { x: RING[0], y: 16, class: 'middle' }, 'where you land');
  function draw() {
    shapes.clear();
    over.clear();
    const list = path(), now = list[hops];
    for (let k = 1; k < hops; k++) { const [x1, y1] = spot(list[k - 1]), [x2, y2] = spot(list[k]); shapes.add('line', { x1, y1, x2, y2, class: 'b', style: `stroke-opacity:${0.2 + 0.4 * k / hops}` }); }
    const [x1, y1] = spot(list[hops - 1]), [x2, y2] = spot(now), l = Math.hypot(x2 - x1, y2 - y1) || 1;
    jump.to(x1, y1, x2 - (x2 - x1) / l * 11, y2 - (y2 - y1) / l * 11);
    for (let n = 1; n < P; n++) {
      const [x, y] = spot(n), here = n === now;
      over.add('circle', { cx: x, cy: y, r: here ? 13 : 10, class: here ? 'b dot' : list.includes(n) ? 'b' : 'f', style: here ? '' : 'fill:var(--card)' });
      over.add('text', { x, y: y + 4.5, class: `middle ${here ? 'on' : ''}`, style: here ? '' : 'stroke:none;fill:var(--text)' }, n);
    }
    const [x, y] = grip();
    over.add('line', { x1: CRANK[0], y1: CRANK[1], x2: x, y2: y, class: 'e bold' });
    over.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    over.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    over.add('text', { x: CRANK[0], y: 232, class: 'middle e strong', style: 'font-size:22px' }, hops);
    // The power, in the middle of the ring.
    over.add('text', { x: RING[0] - 5, y: RING[1] + 7, class: 'middle strong', style: 'font-size:22px;stroke-width:6px' }, base);
    over.add('text', { x: RING[0] + (base > 9 ? 9 : 3), y: RING[1] - 4, class: 'e', style: 'stroke-width:6px;font-weight:600' }, hops);
  }
  stage.drawn(draw);
  stage.numbers(() => { const from = path()[hops - 1], full = from * base; return `[b:${from}] · ${base} = ${full}${full > P ? ` = ${Math.floor(full / P)} · 17 + [b:${full % P}]` : ''}`; });
  stage.handle({ at: grip, to: (x, y) => { const v = Math.round(Math.atan2(x - CRANK[0], CRANK[1] - y) / TAU * 16); hops = v <= 0 ? v + 16 : v; }, axes: [{ label: 'Number of hops', min: 1, max: 16, step: 1, get: () => hops, set: (v) => { hops = Math.round(v); } }] });
  stage.choice({ label: 'What each hop multiplies by', options: ['Times 3', `Times Ben's ${BEN}`], get: () => Number(base === BEN), set: (i) => { const to = i ? BEN : 3; if (to !== base) { base = to; hops = 1; } } });
  const set = (g, n) => () => { [base, hops] = [g, n]; stage.update(); }, rests = (g, n) => base === g && hops === n && !stage.held;
  return {
    checks: { yours: () => rests(3, YOURS), his: () => rests(3, HIS), secret: () => rests(BEN, YOURS) },
    solve: { yours: set(3, YOURS), his: set(3, HIS), secret: set(BEN, YOURS) },
  };
});
