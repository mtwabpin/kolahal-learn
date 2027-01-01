// A leaf on water that turns like a disc. Each step of the calculation may look at the flow in one place, in two, or in four, and then goes on in a straight
// line. The finger pulls the end of the first step, and all others are like it. The leaf should be back at its start after one round.
visual('engineering-math-numeric-four-looks', (stage) => {
  const W = 360, H = 328, R = 96, CX = 180, CY = 164, EDGE = 158;
  const WAYS = [{ name: '1 look', looks: 1 }, { name: '2 looks', looks: 2 }, { name: '4 looks', looks: 4 }], COUNTS = [5, 6, 7, 8, 9, 10, 12, 16, 24, 32, 48];
  let way = 2, n = 9;

  // ---- The numbers ----
  // The flow at a place: at a right angle to the way from the middle, and as fast as that is long. One round takes 2π units of time.
  const flow = ([x, y]) => [-y, x];
  const go_ = ([x, y], [u, v], t) => [x + t * u, y + t * v];
  /** One step of length h from p: the places it looks at, and where it ends. */
  function step(p, h, looks = WAYS[way].looks) {
    const k1 = flow(p);
    if (looks === 1) return { at: [p], end: go_(p, k1, h) };
    const p2 = go_(p, k1, h / 2), k2 = flow(p2);
    if (looks === 2) return { at: [p, p2], end: go_(p, k2, h) };
    const p3 = go_(p, k2, h / 2), k3 = flow(p3), p4 = go_(p, k3, h), k4 = flow(p4);
    return { at: [p, p2, p3, p4], end: go_(p, [0, 1].map((i) => (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6), h) };
  }
  const walk = (count = n) => { const list = [[1, 0]]; for (let i = 0; i < count; i++) list.push(step(list[i], TAU / count).end); return list; };
  /** How far the leaf is from its start after a round, as a part of its distance from the middle. */
  const off = () => { const [x, y] = walk().at(-1); return Math.hypot(x - 1, y); };

  // ---- The drawing ----
  /** Where the finger holds the end of the first step: a little farther out, so that the looks beside it can be seen. */
  const hold = (p) => { const [x, y] = P(p), l = Math.hypot(...p); return [x + p[0] / l * 27, y - p[1] / l * 27]; };
  const P = ([x, y]) => [CX + x * R, CY - y * R], T = (p) => P(p).map((v) => v.toFixed(1)).join(' ');
  const svg = stage.svg(W, H, 'Water that turns in a round pool, the true way of a leaf, and its calculated way in straight steps');
  svg.add('circle', { cx: CX, cy: CY, r: EDGE, class: 'f' });
  for (const [r, count] of [[0.45, 6], [1.38, 16]]) for (let i = 0; i < count; i++) {
    const a = (i + 0.5) / count * TAU, p = [r * Math.cos(a), r * Math.sin(a)], q = go_(p, flow(p), 0.17);
    svg.arrow('f').to(...P(p), ...P(q), 6);
  }
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'd heavy' });
  const clip = svg.add('clipPath', { id: 'numeric-four-looks' });
  clip.append(svg.add('circle', { cx: CX, cy: CY, r: EDGE }));
  const inside = svg.group({ 'clip-path': 'url(#numeric-four-looks)' });
  const path = inside.add('path', { class: 'a bold' }), dots = Array.from({ length: 49 }, () => inside.add('circle', { class: 'a dot' }));
  const miss = inside.add('path', { class: 'c heavy' });
  const looks = [0, 1, 2, 3].map(() => ({ arrow: svg.arrow('b bold'), ring: svg.add('circle', { r: 4.5, class: 'b solid plain' }), name: svg.add('text', { class: 'b strong middle' }) }));
  const stem = svg.add('path', { class: 'a' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  function draw() {
    const list = walk(), first = step([1, 0], TAU / n);
    svg.set(path, { d: `M${list.map(T).join('L')}` });
    dots.forEach((d, i) => { svg.show(d, i > 0 && i <= n); if (i <= n) { const [x, y] = P(list[i]); svg.set(d, { cx: x, cy: y, r: i === n ? 6 : n > 16 ? 2.5 : 4 }); } });
    svg.set(miss, { d: `M${T([1, 0])}L${T(list[n])}` });
    // The places of the first step, each with the flow there. When the steps are short they would lie on each other, and only the first is shown.
    looks.forEach(({ arrow, ring, name }, i) => {
      const on = i < first.at.length && (i === 0 || n <= 10);
      for (const e of [ring, name]) svg.show(e, on);
      arrow.show(false);
      if (!on) return;
      const [x, y] = P(first.at[i]), [u, v] = flow(first.at[i]), l = Math.hypot(u, v);
      arrow.to(x, y, x + u / l * 32, y - v / l * 32, 9);
      svg.set(ring, { cx: x, cy: y });
      // Looks 2 and 3 lie side by side: their numbers stand outside and inside. The first one's stands where the red line doesn't go.
      const outside = i === 1 || (i === 0 && first.at.length === 4);
      svg.set(name, { x: x + (outside ? 14 : -14), y: y + (i === 3 ? 11 : 5) }, i + 1);
    });
    const [x, y] = hold(first.end);
    svg.set(stem, { d: `M${T(first.end)}L${x} ${y}` });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => { const e = off() * 100; return `${n} steps × ${WAYS[way].looks} = ${n * WAYS[way].looks} looks | after one round [c:off by] ≈ ${say(e, e < 0.95 ? 2 : e < 9.5 ? 1 : 0)}%`; });
  stage.handle({
    at: () => hold(step([1, 0], TAU / n).end),
    to: (x, y) => { const far = (c) => { const [a, b] = hold(step([1, 0], TAU / c).end); return Math.hypot(a - x, b - y); }; n = COUNTS.reduce((a, b) => (far(b) < far(a) ? b : a)); },
    axes: [{ label: 'The length of a step', min: 0, max: COUNTS.length - 1, step: 1, get: () => COUNTS.length - 1 - COUNTS.indexOf(n), set: (v) => { n = COUNTS[COUNTS.length - 1 - v]; }, say: () => `${n} steps for a round, off by ${say(off() * 100, 1)}%` }],
  });
  stage.choice({ label: 'How many looks each step takes', options: WAYS.map((w) => w.name), get: () => way, set: (k) => { way = k; } });
  const go = (k, count) => () => { way = k; n = count; stage.update(); };
  const is_ = (k, count) => () => !stage.held && way === k && n === count;
  return { checks: { four: is_(2, 6), one: is_(0, 24), finer: is_(2, 12) }, solve: { four: go(2, 6), one: go(0, 24), finer: go(2, 12) } };
});
