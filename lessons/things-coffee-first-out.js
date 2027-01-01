// A paper filter that drips into eight glasses, one for each half minute. The strength falls tenfold from the first to the last, as a tasting at
// UC Davis measured; a smooth fall and a mean of 1.25% were chosen. Two grips choose which glasses go into the mug.
visual('things-coffee-first-out', (stage) => {
  const N = 8, FIRST = 3.02, c = (i) => FIRST * 10 ** (-i / 7), ALL = Array.from({ length: N }, (_, i) => c(i)).reduce((a, b) => a + b, 0);
  let t = 0.4, from = 0, to = 8; // glasses filled, and which go into the mug
  const full = (i) => limit(t - i, 0, 1);
  const mug = () => { let water = 0, solid = 0; for (let i = from; i < to; i++) { water += full(i); solid += full(i) * c(i); } return { water, strong: water ? solid / water : 0, share: solid / ALL }; };
  const W = 360, H = 326, L = 20, STEP = 40, GY = 104, GH = 52, TONE = 'color-mix(in srgb, var(--warn) 45%, black)', PALE = 'color-mix(in srgb, var(--warn) 22%, white)', shade = (k) => `color-mix(in srgb, ${TONE} ${round(k * 100)}%, ${PALE})`;
  const deep = (s) => round(0.06 + 0.86 * (1 - Math.exp(-s / 1.3)), 3), svg = stage.svg(W, H, 'A coffee filter over eight glasses, and a mug that some of them are poured into');
  const glasses = Array.from({ length: N }, (_, i) => {
    const x = L + i * STEP + 4, e = svg.add('rect', { x: x + 1.5, width: 29, style: 'stroke:none' });
    svg.add('path', { d: `M${x} ${GY}V${GY + GH - 4}Q${x} ${GY + GH} ${x + 4} ${GY + GH}H${x + 28}Q${x + 32} ${GY + GH} ${x + 32} ${GY + GH - 4}V${GY}`, class: 'f bold' });
    svg.add('text', { x: x + 16, y: GY + GH + 18, class: 'middle' }, `${i + 1}`);
    return e;
  });
  const cone = svg.group(); cone.add('path', { d: 'M-34 12H34L8 58H-8Z', style: 'fill:var(--card);stroke:none' }); cone.add('path', { d: 'M-29 22H29L8 58H-8Z', style: `fill:${TONE};stroke:none` }); cone.add('path', { d: 'M-34 12H34L8 58H-8Z', class: 'f bold' });
  const halo = cone.add('circle', { cy: 32, r: 15, class: 'a halo' }), grip = cone.add('circle', { cy: 32, r: 9, class: 'a grip' });
  const drops = Array.from({ length: 3 }, (_, i) => svg.add('circle', { r: 2.4, cy: 70 + i * 11, style: `fill:${TONE};stroke:none` }));
  const BY = 196, line = svg.add('path', { class: 'd heavy' }), ends = [0, 1].map(() => [svg.add('circle', { cy: BY, r: 15, class: 'd halo' }), svg.add('circle', { cy: BY, r: 9, class: 'd grip' })]);
  // The mug, and how it was rated.
  const MX = 24, MY = 232, MW = 84, MH = 78, cup = svg.add('rect', { x: MX + 2, width: MW - 4, style: 'stroke:none' });
  svg.add('path', { d: `M${MX} ${MY}V${MY + MH - 10}Q${MX} ${MY + MH} ${MX + 10} ${MY + MH}H${MX + MW - 10}Q${MX + MW} ${MY + MH} ${MX + MW} ${MY + MH - 10}V${MY}M${MX + MW} ${MY + 16}h8q14 0 14 18t-14 18h-8`, class: 'f heavy' });
  svg.add('text', { x: 150, y: 247 }, 'bitter and sour'); svg.add('text', { x: 150, y: 289 }, 'sweet');
  const bar = (y, k) => { svg.add('rect', { x: 150, y, width: 186, height: 10, rx: 5, class: 'f area plain', style: 'fill-opacity:.2' }); return svg.add('rect', { x: 150, y, height: 10, rx: 5, class: `${k} solid plain` }); };
  const bitter = bar(255, 'c'), sweet = bar(297, 'b');
  function draw() {
    glasses.forEach((e, i) => { const h = (GH - 9) * full(i); svg.set(e, { y: GY + GH - 1.5 - h, height: h, style: `fill:${shade(deep(c(i)))};stroke:none` }); });
    const x = L + limit(t, 0, 7.99) * STEP; const under = L + Math.min(7, Math.floor(t)) * STEP + 20;
    svg.set(cone.root, { transform: `translate(${round(limit(x, 36, 324), 1)} 0)` });
    drops.forEach((e) => { svg.show(e, t < 8); svg.set(e, { cx: under }); });
    const a = L + from * STEP + 4, b = L + to * STEP - 4, m = mug();
    svg.set(line, { d: `M${a} ${BY - 12}V${BY}H${b}V${BY - 12}` });
    [a, b].forEach((px, k) => ends[k].forEach((e) => svg.set(e, { cx: px })));
    const h = m.water ? (MH - 12) * (0.25 + 0.75 * m.water / 8) : 0;
    svg.set(cup, { y: MY + MH - 2 - h, height: h, style: `fill:${shade(deep(m.strong))};stroke:none` });
    const s = m.strong / FIRST; svg.set(bitter, { width: m.water ? 20 + 160 * s : 0 }); svg.set(sweet, { width: m.water ? 40 + 110 * (1 - s) : 0 });
  }
  stage.drawn(draw);
  stage.numbers(() => { const m = mug(); return m.water ? `In the mug: **${say(m.strong, 1)}%** dissolved coffee | [d:${Math.round(m.share * 100)}%] of all that comes out` : 'The mug is empty'; });
  const setT = (v) => { t = limit(round(v, 1), 0, 8); }, setA = (v) => { from = limit(Math.round(v), 0, to - 2); }, setB = (v) => { to = limit(Math.round(v), from + 2, 8); };
  const px = () => limit(L + t * STEP, 36, 324);
  stage.handle({ at: () => [px(), 32], way: 'sideways', to: (x) => setT(x >= 322 ? 8 : x <= 38 ? (t < 0.4 ? t : 0.4) : (x - L) / STEP), axes: [{ label: 'Let the water run through', min: 0, max: 8, step: 0.1, get: () => t, set: setT, say: (v) => `${round(v / 2, 1)} minutes` }] });
  stage.handle({ at: () => [L + from * STEP + 4, BY], way: 'sideways', to: (x) => setA((x - 4 - L) / STEP), axes: [{ label: 'First glass for the mug', min: 0, max: 6, step: 1, get: () => from, set: setA, say: (v) => `glass ${v + 1}` }] });
  stage.handle({ at: () => [L + to * STEP - 4, BY], way: 'sideways', to: (x) => setB((x + 4 - L) / STEP), axes: [{ label: 'Last glass for the mug', min: 2, max: 8, step: 1, get: () => to, set: setB, say: (v) => `glass ${v}` }] });
  const go = (a, b) => () => { t = 8; from = a; to = b; stage.update(); };
  return {
    checks: { run: () => !stage.held && t >= 7.9, early: () => !stage.held && t >= 7.9 && from === 0 && to === 2, late: () => !stage.held && t >= 7.9 && from >= 5 && to === 8 },
    solve: { run: () => { t = 8; stage.update(); }, early: go(0, 2), late: go(5, 8) },
    film: { run: async (f) => { await f.set(0, 8); }, early: async (f) => { await f.set(2, 2); await f.wait(0.5); }, late: async (f) => { await f.set(2, 8); await f.set(1, 5); await f.wait(0.5); } },
  };
});
