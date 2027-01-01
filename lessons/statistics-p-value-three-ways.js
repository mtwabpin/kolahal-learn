// How rare is this? The changes of some people are a cloud of dots, whose middle and whose width are pulled. Below, on the same axis, what
// averages chance gives if the true change is 0. The part of it at least as far out as the average is the p-value: Student's t-test.
visual('statistics-p-value-three-ways', (stage) => {
  // Draws with a fixed start, so that a task and its words fit what is seen.
  const draws = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  const W = 360, H = 316, SIZES = [4, 16, 64], SCALE = 2.5, X = (v) => W / 2 + v * SCALE, CLOUD = 76, EDGE = 26, PULL = 128, FLOOR = 276, TALL = 104, DOT = 4.6;
  let mean = 6, spread = 20, size = 1;
  /** People made up by chance, then moved and stretched so that their mean is 0 and their standard deviation exactly 1. */
  const groups = SIZES.map((n, i) => {
    const random = draws(7 + i), list = Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(TAU * random()));
    const m = list.reduce((s, v) => s + v, 0) / n, sd = Math.sqrt(list.reduce((s, v) => s + (v - m) ** 2, 0) / (n - 1));
    return list.map((v) => (v - m) / sd).sort((p, q) => Math.abs(p) - Math.abs(q));
  });
  const people = () => SIZES[size], error = () => spread / Math.sqrt(people()), t = () => mean / error();
  /** Both tails of Student's t with f degrees of freedom: with t = √f · tan(a) its density is a power of cos(a), which Simpson's rule adds up. */
  function tails(v, f) {
    const part = (to) => { let s = 0; for (let k = 0; k <= 400; k++) s += Math.cos(to * k / 400) ** (f - 1) * (k % 400 ? (k % 2 ? 4 : 2) : 1); return s * to / 1200; };
    return Math.max(0, 1 - part(Math.atan(Math.abs(v) / Math.sqrt(f))) / part(Math.PI / 2));
  }
  const p = () => tails(t(), people() - 1);

  const svg = stage.svg(W, H, 'A cloud of people over an axis of minutes, and below it a heap of the averages that chance alone would give');
  for (let v = -60; v <= 60; v += 20) {
    svg.add('line', { x1: X(v), x2: X(v), y1: 44, y2: FLOOR, class: v ? 'grid' : 'f bold' });
    svg.add('text', { x: X(v), y: FLOOR + 18, class: 'middle' }, v > 0 ? `+${v}` : say(v));
  }
  svg.add('text', { x: W / 2, y: H - 4, class: 'middle' }, 'minutes of sleep more or less than before');
  const dots = svg.add('path', { class: 'a', style: 'stroke-width:4;stroke-opacity:.75' });
  const width = svg.add('path', { class: 'd bold' }), heap = svg.add('path', { class: 'f area' }), rare = svg.add('path', { class: 'c area', style: 'fill-opacity:.75' });
  svg.add('line', { x1: 6, x2: 354, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const stem = svg.add('line', { y1: CLOUD, y2: FLOOR, class: 'a bold' }), twin = svg.add('line', { y1: FLOOR - 34, y2: FLOOR, class: 'c dashed' });
  const [edge, edgeHalo, grip, halo] = [['d grip', 8, EDGE], ['d halo', 14, EDGE], ['a grip', 8, PULL], ['a halo', 14, PULL]].map(([c, r, y]) => svg.add('circle', { cy: y, r, class: c }));
  svg.add('text', { x: 6, y: CLOUD - 44, class: 'a strong' }, 'people');
  svg.add('text', { x: 6, y: FLOOR - 92, class: 'strong', style: 'fill:var(--muted)' }, 'if nothing');
  svg.add('text', { x: 6, y: FLOOR - 75, class: 'strong', style: 'fill:var(--muted)' }, 'happens');

  function draw() {
    const full = {}, se = error(), f = people() - 1, Y = (v) => FLOOR - TALL * (1 + (v / se) ** 2 / f) ** (-(f + 1) / 2), END = 69;
    // Dots of about the same value go beside each other, from the middle of the cloud outward.
    svg.set(dots, { d: groups[size].map((z) => { const k = Math.round(z * spread * SCALE / DOT), n = full[k] = (full[k] ?? -1) + 1; return `M${round(X(mean) + k * DOT, 1)} ${round(CLOUD + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * DOT, 1)}h0`; }).join('') });
    svg.set(width, { d: `M${X(mean - spread)} ${EDGE}H${X(mean + spread)}M${X(mean - spread)} ${EDGE - 7}v14` });
    for (const c of [edge, edgeHalo]) svg.set(c, { cx: X(mean + spread) });
    for (const c of [grip, halo]) svg.set(c, { cx: X(mean) });
    svg.set(stem, { x1: X(mean), x2: X(mean) });
    svg.set(twin, { x1: X(-mean), x2: X(-mean) });
    svg.show(twin, mean !== 0);
    const part = (from, to) => `M${round(X(from), 1)} ${FLOOR}${Array.from({ length: 81 }, (_, k) => { const v = from + (to - from) * k / 80; return `L${round(X(v), 1)} ${round(Y(v), 1)}`; }).join('')}L${round(X(to), 1)} ${FLOOR}Z`;
    const reach = Math.min(END, 9 * se), far = Math.abs(mean);
    svg.set(heap, { d: part(-reach, 0) + part(0, reach) });
    svg.set(rare, { d: far < END ? part(-END, -far) + part(far, END) : '' });
  }
  stage.drawn(draw);
  const words = (v) => (v >= 0.9995 ? '= 1' : v < 0.0001 ? '< 0.0001' : `≈ ${say(v, v < 0.01 ? 4 : 3)}`);
  stage.numbers(() => `Average [a:${say(mean)}] | spread [d:${spread}] | $\\c{p}$ [c:${words(p())}]`);
  const setMean = (v) => { mean = limit(Math.round(v), -20, 20); }, setSpread = (v) => { spread = limit(Math.round(v), 6, 20); };
  stage.handle({ at: () => [X(mean), PULL], way: 'sideways', to: (x) => setMean((x - W / 2) / SCALE), axes: [{ label: 'Average change of the people', min: -20, max: 20, step: 1, get: () => mean, set: setMean, say: (v) => `${say(v)} minutes` }] });
  stage.handle({ at: () => [X(mean + spread), EDGE], way: 'sideways', to: (x) => setSpread((x - W / 2) / SCALE - mean), axes: [{ label: 'Standard deviation of the people', min: 6, max: 20, step: 1, get: () => spread, set: setSpread, say: (v) => `${v} minutes` }] });
  stage.choice({ label: 'How many people', options: SIZES.map((n, i) => (i ? `${n}` : `${n} people`)), get: () => size, set: (v) => { size = v; } });
  const go = (...v) => () => { [mean, spread, size] = v; stage.update(); };
  return {
    checks: {
      larger: () => size === 1 && spread >= 18 && p() < 0.05,
      closer: () => size === 1 && mean !== 0 && Math.abs(mean) <= 6 && p() < 0.05,
      more: () => size === 2 && mean !== 0 && Math.abs(mean) <= 6 && spread >= 18 && p() < 0.05,
    },
    solve: { larger: go(12, 20, 1), closer: go(6, 10, 1), more: go(6, 20, 2) },
  };
});
