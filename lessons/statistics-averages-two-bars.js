// The spread of people and the error of their mean: two groups as clouds of dots, each with a long bar (standard deviation) and a short
// one (standard error). One group is pulled towards the other, and the number of people changes the short bars only.
visual('statistics-averages-two-bars', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 318, SPREAD = 10, A = 45, SIZES = [25, 100, 400], FROM = 12, SCALE = 3.72, X = (v) => 10 + (v - FROM) * SCALE, DOT = 4.1, PULL = 262, AXIS = 284;
  let gap = 26, size = 0;
  /** People made up by chance, then moved and stretched so that their mean is 0 and their standard deviation exactly 1. */
  function group(n, start) {
    const random = draws(start), list = Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random()));
    const m = list.reduce((s, v) => s + v, 0) / n, sd = Math.sqrt(list.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1));
    return list.map((v) => (v - m) / sd).sort((p, q) => p - q);
  }
  const groups = SIZES.map((n, i) => [group(n, 31 + i), group(n, 57 + i)]);
  const error = () => SPREAD / Math.sqrt(SIZES[size]);
  /** Of all pairs of one person from each group: the share in which the one of B has more points. */
  function above() {
    const [a, b] = groups[size];
    let i = 0, pairs = 0;
    for (const v of b) { while (i < a.length && a[i] * SPREAD < v * SPREAD + gap) i++; pairs += i; }
    return pairs / a.length / b.length;
  }

  const svg = stage.svg(W, H, 'Two groups of people as clouds of dots over an axis of points, with a long and a short bar for each group');
  for (let v = 20; v <= 100; v += 20) {
    svg.add('line', { x1: X(v), x2: X(v), y1: 8, y2: AXIS, class: 'grid' });
    svg.add('text', { x: X(v), y: AXIS + 18, class: 'middle' }, v === 100 ? '100 points' : v);
  }
  svg.add('line', { x1: 8, x2: 352, y1: AXIS, y2: AXIS, class: 'axis' });
  const rows = [['a', 52, 112], ['b', 196, 136]].map(([c, cloud, bars], i) => ({
    i, cloud, bars, dots: svg.add('path', { class: c, style: `stroke-width:3.5;stroke-opacity:.7` }),
    long: svg.add('path', { class: `${c} bold` }), short: svg.add('line', { y1: bars, y2: bars, class: c, style: 'stroke-width:10;stroke-linecap:butt' }),
  }));
  svg.add('text', { x: 352, y: 22, class: 'a strong end' }, 'group A');
  svg.add('text', { x: 8, y: 238, class: 'b strong' }, 'group B');
  const stem = svg.add('line', { y1: 142, y2: PULL, class: 'b dashed' }), halo = svg.add('circle', { cy: PULL, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: PULL, r: 8, class: 'b grip' });

  function draw() {
    for (const r of rows) {
      const mid = A + r.i * gap, full = {}, se = error();
      // Dots of about the same value go beside each other, from the middle of the cloud outward.
      svg.set(r.dots, { d: groups[size][r.i].map((z) => { const k = Math.round(z * SPREAD * SCALE / DOT), n = full[k] = (full[k] ?? -1) + 1; return `M${round(X(mid) + k * DOT, 1)} ${round(r.cloud + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * DOT, 1)}h0`; }).join('') });
      svg.set(r.long, { d: `M${X(mid - SPREAD)} ${r.bars}H${X(mid + SPREAD)}M${X(mid - SPREAD)} ${r.bars - 7}v14M${X(mid + SPREAD)} ${r.bars - 7}v14` });
      svg.set(r.short, { x1: X(mid - se), x2: X(mid + se) });
    }
    for (const c of [halo, grip]) svg.set(c, { cx: X(A + gap) });
    svg.set(stem, { x1: X(A + gap), x2: X(A + gap) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Gap ${say(gap, 1)} | long ± ${SPREAD} | short ± ${say(error(), 1)} | B is above A in ${Math.round(above() * 100)}% of pairs`);
  const set = (v) => { gap = limit(snap(v, 0.5), 0, 30); };
  stage.handle({ at: () => [X(A + gap), PULL], way: 'sideways', to: (x) => set((x - 10) / SCALE + FROM - A), axes: [{ label: 'How far the mean of group B is above that of group A', min: 0, max: 30, step: 0.5, get: () => gap, set, say: (v) => `${say(v, 1)} points` }] });
  stage.choice({ label: 'People in each group', options: ['25 people', '100', '400'], get: () => size, set: (v) => { size = v; } });
  return {
    checks: { people: () => gap <= 18, means: () => size === 0 && gap <= 3.5, more: () => size > 0 && gap <= 4 && gap >= 4 * error() },
    solve: { people: () => { gap = 15; stage.update(); }, means: () => { size = 0; gap = 3; stage.update(); }, more: () => { size = 2; gap = 3; stage.update(); } },
  };
});
