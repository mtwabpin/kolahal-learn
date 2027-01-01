// A high jump from the side. Gravity leads the center of mass along its arc, whatever the body does. Bent backward, the body passes over the bar while the center passes beside it.
visual('physics-sport-bar', (stage) => {
  const LONG = 1.8, HALF = 0.11, G = 9.81, FORWARD = 2.5, TURN = 4.75, BAR = 2, MOST = 150; // m, half the thickness of the body, m/s², m/s, rad/s, m, degrees
  const PARTS = [[0, 0.25, 0.081], [0.25, 0.9, 0.597], [0.9, 1.34, 0.2], [1.34, LONG, 0.122]]; // from the head: from, to, share of the mass
  let bend = 30, high = 2.05, t = 0; // how far the body bends in all, how high the center gets, and the moment that is shown
  /** The body as an even arc, as points from the head to the feet, measured from its center of mass. */
  function body(b = bend) {
    const k = b * Math.PI / 180 / LONG, at = (s) => { const a = (s - LONG / 2) * k; return k < 1e-6 ? [s - LONG / 2, 0] : [Math.sin(a) / k, (Math.cos(a) - 1) / k]; };
    let cx = 0, cy = 0;
    for (const [from, to, m] of PARTS) for (let i = 0; i < 10; i++) { const [x, y] = at(from + (to - from) * (i + 0.5) / 10); cx += x * m / 10; cy += y * m / 10; }
    return Array.from({ length: 61 }, (_, i) => { const [x, y] = at(LONG * i / 60); return [x - cx, y - cy]; });
  }
  /** Where it is at the time [t]: the center on its arc, the body turned evenly around it, head first. In meters from the bar. */
  function place(time = t, b = bend, h = high, points = body(b)) {
    const a = 0.21 * b / MOST - TURN * time, c = Math.cos(a), s = Math.sin(a), x = FORWARD * time, y = h - BAR - G * time * time / 2;
    return { center: [x, y], points: points.map(([p, q]) => [x - p * c - q * s, y - p * s + q * c]) };
  }
  /** How much room is left to the bar over the whole jump. Less than nothing: it is touched. */
  function room(b = bend, h = high) {
    let least = 9;
    const points = body(b);
    for (let time = -0.5; time <= 0.5; time += 0.01) for (const [x, y] of place(time, b, h, points).points) least = Math.min(least, Math.hypot(x, y));
    return least - HALF;
  }
  const clear = () => room() >= -0.0015;

  const W = 360, H = 318, BX = 180, BY = 150, M = 94, END = 0.34, px = ([x, y]) => [BX + x * M, BY - y * M];
  const svg = stage.svg(W, H, 'A high jump from the side: a body over a bar, its center of mass, and the arc on which the center moves');
  svg.add('path', { d: `M${BX} ${BY}V${H - 22}`, class: 'f', style: 'stroke-width:3;stroke-opacity:.5' });
  svg.add('rect', { x: BX + 24, y: H - 44, width: W - BX - 30, height: 40, rx: 8, class: 'a area plain' });
  svg.add('path', { d: `M4 ${H - 4}H${W - 4}`, class: 'axis' });
  const shape = (c, style) => { const g = svg.group({ style }), skin = g.add('path', { class: c, style: `stroke-width:${HALF * 2 * M * 0.86};stroke-linecap:round;stroke-linejoin:round` }); return { g, skin, head: g.add('circle', { r: HALF * M * 0.95, class: `${c} solid plain` }) }; };
  const shadows = [-END, -END / 2, END / 2, END].map(() => shape('f', 'opacity:.17'));
  const level = svg.add('path', { d: `M4 ${BY}H${W - 4}`, class: 'c dashed' });
  const arc = svg.add('path', { class: 'd bold dashed' }), now = shape('e', 'opacity:.8');
  const bar = svg.add('circle', { cx: BX, cy: BY, r: 5 }), mark = svg.add('circle', { r: 6, class: 'd dot' });
  const halo = svg.add('circle', { r: 15, class: 'd halo' }), haloF = svg.add('circle', { r: 14, class: 'b halo' }), gripF = svg.add('circle', { r: 8, class: 'b grip' });
  const words = svg.add('text', { x: W - 6, y: 16, class: 'strong end' });
  svg.add('text', { x: 188, y: 16, class: 'c strong middle' }, 'bar: 2.00 m');
  const topText = svg.add('text', { x: 6, y: 16, class: 'd strong' });
  function put(f, p) {
    const q = p.points.map(px), cut = 9; // the neck: the trunk begins under the head
    svg.set(f.skin, { d: q.slice(cut).filter((_, i) => i % 3 === 0).map(([x, y], i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`).join('') });
    svg.set(f.head, { cx: round(q[3][0], 1), cy: round(q[3][1], 1) });
  }
  function draw() {
    const points = body();
    [-END, -END / 2, END / 2, END].forEach((time, i) => put(shadows[i], place(time, bend, high, points)));
    const p = place(t, bend, high, points), [cx, cy] = px(p.center), [fx, fy] = px(p.points[60]), ok = clear();
    put(now, p);
    let d = '';
    for (let i = -17; i <= 17; i++) { const [x, y] = px(place(i * 0.02, bend, high, [[0, 0]]).center); d += `${i > -17 ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`; }
    svg.set(arc, { d });
    for (const e of [mark, halo]) svg.set(e, { cx: round(cx, 1), cy: round(cy, 1) });
    for (const e of [haloF, gripF]) svg.set(e, { cx: round(fx, 1), cy: round(fy, 1) });
    svg.set(bar, { class: ok ? 'd solid' : 'c solid', style: 'stroke:var(--card);stroke-width:1.5' });
    svg.set(words, { class: `strong end ${ok ? 'd' : 'c'}` }, ok ? 'over the bar' : 'touches the bar');
    svg.set(topText, {}, `center: up to ${high.toFixed(2)} m`);
    svg.set(level, { 'stroke-opacity': 0.7 });
  }
  const run = stage.motion((s) => { t += s * 0.45; if (t > END) { t = END; run.rest(); stage.update(); } else draw(); }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => { const d = Math.round((high - BAR) * 100), r = room(); return `Center at its highest: [d:${Math.abs(d)} cm ${d < 0 ? 'below' : d ? 'above' : 'apart from'}] the bar | Closest to the bar: ${r < 0 ? '[c:touched]' : `**${say(Math.max(0, r) * 100, 0)} cm** free`}`; });
  const setT = (v) => { t = limit(snap(v, 0.01), -END, END); run.rest(); }, setBend = (b) => { bend = limit(snap(b, 5), 0, MOST); run.rest(); };
  stage.handle({ at: () => px(place().center), way: 'sideways', to: (x) => setT((x - BX) / M / FORWARD), axes: [{ label: 'The moment of the jump', min: -END, max: END, step: 0.01, get: () => t, set: setT, say: (v) => `${say(v, 2)} s from the top` }] });
  stage.handle({
    at: () => px(place().points[60]),
    // The bend for which the feet are nearest to the finger.
    to: (x, y) => { let best = [1e9, bend]; for (let b = 0; b <= MOST; b += 5) { const [fx, fy] = px(place(t, b).points[60]), d = Math.hypot(fx - x, fy - y); if (d < best[0]) best = [d, b]; } setBend(best[1]); },
    axes: [{ label: 'How far the body bends back', min: 0, max: MOST, step: 5, get: () => bend, set: setBend, say: (b) => `${b}°` }],
  });
  stage.slider({ label: 'How high the jump lifts the center', color: 'd', min: 1.9, max: 2.2, step: 0.01, get: () => high, set: (v) => { high = v; run.rest(); }, say: (v) => `${v.toFixed(2)} m` });
  stage.buttons([['Jump', () => { if (stage.calm) return; t = -END; run.go(); }]]);
  const go = (b, h) => () => { bend = b; high = h; t = 0; run.rest(); stage.update(); };
  return {
    checks: {
      straight: () => !stage.held && bend <= 5 && clear() && high < 2.135,
      bent: () => !stage.held && clear() && high < 2.055,
      under: () => !stage.held && clear() && high < 1.995,
    },
    solve: { straight: go(0, 2.11), bent: go(90, 2.04), under: go(MOST, 1.99) },
  };
});
