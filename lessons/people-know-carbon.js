// Carbon-14 as a clock: how much is left gives the age, and the count of atoms gives how wide the answer is. A finger pulls a point along the curve of decay.
visual('people-know-carbon', (stage) => {
  const W = 360, H = 306, HALF = 5700, MEAN = HALF / Math.LN2, COUNTS = [1000, 10000, 100000], MOST = 50000;
  let t = 1500, n = 0;
  const left = (age = t) => 0.5 ** (age / HALF), age = (share) => -MEAN * Math.log(share);
  // Of N atoms counted in fresh wood, the find has N · share, and chance moves that by its square root.
  const spread = () => Math.sqrt(left() / COUNTS[n]), range = () => [age(Math.min(1, left() + spread())), age(Math.max(1e-6, left() - spread()))];
  const big = (v) => String(Math.round(v)).replace(/(\d)(?=(\d{3})+$)/g, (m) => (v >= 10000 ? `${m}\u00a0` : m));

  const svg = stage.svg(W, H, 'The share of carbon-14 that is left, falling with the years, and a point on the curve');
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, 100], box: [40, 30, 346, 256], xStep: 10000, yStep: 25, numbers: false });
  for (let v = 10000; v <= MOST; v += 10000) svg.add('text', { x: plot.X(v) + (v === MOST ? 10 : 0), y: 282, class: v === MOST ? 'end' : 'middle' }, big(v));
  for (const v of [25, 50, 75, 100]) svg.add('text', { x: 33, y: plot.Y(v) + 4, class: 'end' }, `${v}%`);
  svg.add('text', { x: 40, y: 16, class: 'b' }, 'carbon-14 left'); svg.add('text', { x: 346, y: H - 5, class: 'end' }, 'years since death');
  const band = svg.add('rect', { y: 30, height: 226, class: 'c area plain', style: 'fill-opacity:.35' });
  plot.curve((x) => left(x) * 100, 'b bold');
  const lines = svg.add('path', { class: 'e dashed' });
  // A hundred atoms of the fresh wood, and how many of them are still there.
  const dot = (i) => [232 + i % 10 * 11, 42 + Math.floor(i / 10) * 11], order = Array.from({ length: 100 }, (_, i) => (i * 37 + 11) % 100);
  const dots = order.map((i) => { const [x, y] = dot(i); return svg.add('circle', { cx: x, cy: y, r: 3.6 }); });
  svg.add('text', { x: 281, y: 165, class: 'middle' }, 'of 100 atoms');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });

  function draw() {
    const [a, b] = range(), x = plot.X(t), y = plot.Y(left() * 100), wide = Math.max(1.5, plot.X(Math.min(b, MOST)) - plot.X(a));
    svg.set(band, { x: Math.min((plot.X(a) + plot.X(Math.min(b, MOST))) / 2 - wide / 2, 346 - wide), width: wide, y: x > 212 ? 176 : 30, height: x > 212 ? 80 : 226 }); // below the atoms
    svg.set(lines, { d: `M40 ${y}H${x}V256` });
    svg.set(halo, { cx: x, cy: y }); svg.set(grip, { cx: x, cy: y });
    const k = Math.round(left() * 100);
    dots.forEach((e, i) => svg.set(e, i < k ? { class: 'b solid plain' } : { class: 'f', style: 'stroke-width:1;stroke-opacity:.5' }));
    dots.forEach((e, i) => { if (i < k) svg.set(e, { style: null }); });
  }
  stage.drawn(draw);
  const near = (v) => { const s = v < 100 ? 5 : v < 1000 ? 10 : 100; return big(Math.round(v / s) * s); };
  stage.numbers(() => { const [a, b] = range(); return `[b:Left] ${say(left() * 100, left() < 0.1 ? 1 : 0)}% | [e:Age] ${big(Math.round(t / 100) * 100)} years | [c:give or take] ${near((b - a) / 2)}`; });
  stage.handle({
    at: () => [plot.X(t), plot.Y(left() * 100)], to: (x) => { t = limit(snap(plot.xAt(x), 100), 1500, MOST); }, // a finger goes down along the curve, so the page must not scroll
    axes: [{ label: 'Years since death', min: 1500, max: MOST, step: 100, get: () => t, set: (v) => { t = v; }, say: (v) => `${big(v)} years, ${say(left() * 100, 1)}% left` }],
  });
  stage.slider({ label: 'Atoms counted in fresh wood', color: 'c', min: 0, max: 2, step: 1, get: () => n, set: (v) => { n = Math.round(v); }, say: (v) => big(COUNTS[Math.round(v)]) });
  const share = (a, b) => !stage.held && left() * 100 >= a && left() * 100 <= b, go = (v, c) => () => { t = v; n = c; stage.update(); };
  return {
    checks: { half: () => share(47, 53), sharp: () => share(47, 53) && n === 2, tooth: () => share(0.8, 1.25) },
    solve: { half: go(5700, 0), sharp: go(5700, 2), tooth: go(37900, 2) },
  };
});
