// Two plates that slide past each other, from above. The finger moves the right one on through the years. Where they touch they are stuck, so the ground bends,
// until the fault gives way with a jerk. The bending is that of an elastic ground over a stuck fault: an arctangent (Savage and Burford, 1973).
visual('earth-plates-past', (stage) => {
  const W = 360, MAP = 186, H = 276, NAMES = MAP + 15, FAULT = 180, METER = 10, MOST = 12, SPEED = 0.04; // m of plate motion at most, and m in a year
  const QUAKES = [3.2, 7.6, 10.4]; // after so much motion the fault gives way: not in equal steps
  let moved = 0;

  // ---- The numbers ----
  const years = (m) => Math.round(m / SPEED);
  const slipped = (m) => QUAKES.filter((q) => q <= m + 1e-9).at(-1) ?? 0;
  const stuck = () => moved - slipped(moved);
  // A unit is 0.5 km, so the fault is stuck down to 12 km.
  /** How far the ground at x has moved, in m, from the left plate: the slip at the fault, and the bending on both sides of it. */
  const bend = (x) => 0.5 + 0.5 * Math.atan((x - FAULT) / 24) / Math.atan(FAULT / 24);
  const shift = (x, right = x > FAULT) => (right ? slipped(moved) : 0) + stuck() * bend(x);

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'Two plates from above, with roads across the fault between them. The right plate can be moved on. Below, how far the fault is stuck, year by year');
  const clip = svg.add('clipPath', { id: 'earth-past-clip' });
  clip.append(svg.add('rect', { width: W, height: MAP, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-past-clip)' });
  map.add('rect', { width: FAULT, height: MAP, class: 'b area plain', style: 'fill-opacity:.2' });
  map.add('rect', { x: FAULT, width: FAULT, height: MAP, class: 'd area plain', style: 'fill-opacity:.2' });
  const ROWS = Array.from({ length: 7 }, (_, i) => 18 + i * 50), XS = [0, 40, 80, 110, 130, 145, 155, 163, 170, 175, FAULT];
  const trees = [];
  for (let i = 0; i < 90; i++) { const x = (i * 0.618034 % 1) * W, y = ((i * 0.381966 + i * i * 0.0137) % 1) * 310 + 4; if (Math.abs(x - FAULT) > 9 && Math.min(...ROWS.map((r) => Math.abs(r - y))) > 13) trees.push([x, y, map.add('circle', { cx: x, r: 3.6, class: 'd solid plain', style: 'fill-opacity:.6' })]); }
  const roads = ROWS.map(() => [0, 1].map(() => [map.add('path', { class: 'f', style: 'stroke-width:8;stroke-linecap:butt' }), map.add('path', { style: 'stroke:var(--card);stroke-width:1.2;stroke-dasharray:6 6;stroke-linecap:butt' })]));
  const fault = map.add('path', { d: `M${FAULT} 0V${MAP}`, class: 'c bold' });
  svg.add('text', { x: FAULT / 2, y: NAMES, class: 'b middle' }, 'left plate');
  svg.add('text', { x: FAULT * 1.5, y: NAMES, class: 'd middle' }, 'right plate');
  const faultText = svg.add('text', { x: FAULT, y: NAMES, class: 'c middle strong' });
  const ways = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const hold = () => [322, 156 - moved * METER];

  // How far it is stuck, over the years.
  const [LEFT, RIGHT, LOW, UP] = [34, 348, 256, 220], X = (m) => LEFT + m / MOST * (RIGHT - LEFT), Y = (m) => LOW - m / 4.8 * (LOW - UP);
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: LOW, y2: LOW, class: 'axis' });
  for (let y = 0; y <= 300; y += 50) { svg.add('line', { x1: X(y * SPEED), x2: X(y * SPEED), y1: LOW, y2: LOW + 3, class: 'axis' }); if (y < 300) svg.add('text', { x: X(y * SPEED), y: H - 4, class: 'middle' }, String(y)); }
  svg.add('text', { x: W - 4, y: H - 4, class: 'end' }, 'years');
  const stress = svg.add('path', { class: 'c bold' }), under = svg.add('path', { class: 'c area plain' });
  const stars = QUAKES.map((q) => svg.add('path', { d: [...Array(16)].map((_, i) => { const r = i % 2 ? 4 : 9, a = i * TAU / 16; return `${i ? 'L' : 'M'}${round(X(q) + r * Math.cos(a), 1)} ${round(Y(0) - 2 + r * Math.sin(a), 1)}`; }).join('') + 'Z', class: 'c solid', style: 'stroke:var(--card);stroke-width:1' }));
  const stressText = svg.add('text', { x: LEFT - 4, y: UP + 2, class: 'c' }, 'stuck by');
  let shake = 0;

  function draw() {
    const jolt = shake > 0 ? 2.5 * Math.sin(shake * 70) * shake : 0;
    for (const [x, y, e] of trees) svg.set(e, { cy: round(y - shift(x) * METER + jolt, 1) });
    roads.forEach((sides, r) => sides.forEach((lines, s) => {
      const xs = s ? XS.map((x) => W - x) : XS, d = xs.map((x, i) => `${i ? 'L' : 'M'}${x} ${round(ROWS[r] - shift(x, !!s) * METER + jolt, 1)}`).join('');
      for (const e of lines) svg.set(e, { d });
    }));
    const fresh = QUAKES.some((q) => moved >= q && moved < q + 0.35);
    svg.set(faultText, {}, fresh ? 'earthquake' : 'stuck');
    svg.set(fault, { class: fresh ? 'c heavy' : 'c bold dashed' });
    let d = `M${X(0)} ${Y(0)}`, last = 0;
    for (const q of QUAKES) if (q <= moved) { d += `L${X(q)} ${Y(q - last)}V${Y(0)}`; last = q; }
    d += `L${X(moved)} ${Y(moved - last)}`;
    svg.set(stress, { d });
    svg.set(under, { d: `${d}V${Y(0)}Z` });
    stars.forEach((e, i) => svg.show(e, QUAKES[i] <= moved));
    svg.show(stressText, moved < 1.6);
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 5} ${y - 19}l5 -5l5 5` });
  }
  stage.drawn(draw);
  const jerk = stage.motion((s) => { shake = Math.max(0, shake - s * 1.6); draw(); if (!shake) jerk.rest(); }, { go: false, held: false });
  stage.numbers(() => `After **${years(moved)} years** | stuck by ${say(stuck(), 1)} m | slipped at the fault: ${say(slipped(moved), 1)} m`);
  const put = (m) => { const before = slipped(moved); moved = limit(snap(m, 0.2), 0, MOST); if (slipped(moved) > before && !stage.calm) { shake = 1; jerk.go(); } };
  stage.handle({
    at: hold, to: (_, y) => put((156 - y) / METER), way: 'upright',
    axes: [{ label: 'How far the right plate has moved', min: 0, max: MOST, step: 0.2, get: () => moved, set: put, say: (v) => `${round(v, 1)} m, after ${years(v)} years` }],
  });
  const set = (m) => () => { put(m); stage.update(); };
  return {
    checks: { bent: () => !stage.held && stuck() >= 2 && moved < QUAKES[0], jerk: () => moved >= QUAKES[0], third: () => moved >= QUAKES[2] },
    solve: { bent: set(2.8), jerk: set(3.4), third: set(10.6) },
  };
});
