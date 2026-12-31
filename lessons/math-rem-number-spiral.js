// Counting in circles: the whole numbers wound up, so that a week or half a day is one turn. Numbers with the same remainder lie on one
// line from the middle, also those below zero.
visual('math-rem-number-spiral', (stage) => {
  const X = 180, Y = 158, R = 67, DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const TURNS = [{ size: 7, from: -7, to: 27, out: 27 }, { size: 12, from: -5, to: 35, out: 34 }];
  let kind = 0, at = 2; // the number under the finger, not whole while it is pulled
  const { round: whole } = Math, now = () => TURNS[kind];
  const rest = (n, m) => ((n % m) + m) % m;
  const place = (v) => { const t = v / now().size, a = t * TAU - Math.PI / 2, r = R + now().out * t; return [X + r * Math.cos(a), Y + r * Math.sin(a)]; };
  const setAt = (v) => { const w = whole(v); at = limit(Math.abs(v - w) < 0.3 ? w : v, now().from, now().to); };
  /** The number on the spiral that is nearest to a place. Pulled straight outward, it goes on by whole turns. */
  function pull(x, y) {
    const { size, from, to } = now(), part = (Math.atan2(y - Y, x - X) + Math.PI / 2) / TAU * size;
    let best = at, far = Infinity;
    for (let k = -2; k <= 4; k++) {
      const v = limit(part + k * size, from, to), [u, w] = place(v), d = Math.hypot(u - x, w - y);
      if (d < far) [best, far] = [v, d];
    }
    setAt(best);
  }

  const svg = stage.svg(360, 316, 'The whole numbers on a spiral, with a point that can be pulled along it');
  const ray = svg.add('line', { class: 'c heavy', 'stroke-opacity': 0.45 }), thread = svg.add('path', { class: 'grid' }), way = svg.add('path', { class: 'a heavy' });
  const numbers = svg.group();
  svg.add('circle', { cx: X, cy: Y, r: 27, class: 'c area' });
  const middle = svg.add('text', { x: X, class: 'c strong middle', style: 'font-size:22px;stroke:none' }), name = svg.add('text', { x: X, y: Y + 17, class: 'c middle', style: 'stroke:none' });
  const halo = svg.add('circle', { r: 19, class: 'a halo' }), grip = svg.add('circle', { r: 14, class: 'a grip' }), value = svg.add('text', { class: 'on middle' });
  const path = (from, to) => { let d = ''; const n = Math.max(1, Math.ceil(Math.abs(to - from) * 8)); for (let i = 0; i <= n; i++) d += `${i ? 'L' : 'M'}${place(from + (to - from) * i / n).map((v) => round(v, 1)).join(' ')}`; return d; };
  stage.drawn(() => {
    const { size, from, to } = now(), n = whole(at), r = rest(n, size);
    svg.set(thread, { d: path(from, to) });
    svg.set(way, { d: path(0, at) });
    const a = r / size * TAU - Math.PI / 2;
    svg.set(ray, { x1: X + 27 * Math.cos(a), y1: Y + 27 * Math.sin(a), x2: X + 150 * Math.cos(a), y2: Y + 150 * Math.sin(a) });
    numbers.clear();
    for (let v = from; v <= to; v++) {
      const [x, y] = place(v);
      if (Math.abs(v - at) * TAU * Math.hypot(x - X, y - Y) / size < 24) continue; // it would lie under the point
      numbers.add('text', { x, y: y + 5, class: `middle ${rest(v, size) === r ? 'c strong' : ''}` }, say(v));
    }
    svg.set(middle, { y: Y + (kind ? 8 : 3) }, r);
    svg.set(name, {}, kind ? '' : DAYS[r]);
    const [x, y] = place(at);
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    svg.set(value, { x, y: y + 4.5 }, say(n));
  });
  stage.numbers(() => {
    const { size } = now(), n = whole(at), r = rest(n, size), q = (n - r) / size;
    return `[a:${say(n)}] = ${size} · ${q < 0 ? `(${say(q)})` : q} + [c:${r}] | remainder [c:${r}]`;
  });
  stage.handle({ at: () => place(at), to: pull, axes: [{ label: 'The number', min: -7, max: 35, step: 1, get: () => at, set: setAt }] });
  stage.choice({ label: 'One turn is', options: ['A turn is 7 days', 'A turn is 12 h'], get: () => kind, set: (i) => { if (i !== kind) { kind = i; at = i ? 9 : 2; } } });
  const go = (k, v) => () => { kind = k; at = v; stage.update(); }, is_ = (k, v) => () => kind === k && at === v;
  return {
    checks: { days: is_(0, 24), same: is_(0, 3), ago: is_(0, -3), clock: is_(1, 29) },
    solve: { days: go(0, 24), same: go(0, 3), ago: go(0, -3), clock: go(1, 29) },
  };
});
