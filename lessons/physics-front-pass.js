// A warm and a cold front: a cut through the air over a town. The finger pulls the weather over it, from the first high clouds to the
// cold air behind the shower, and below is what the town measures meanwhile.
visual('physics-front-pass', (stage) => {
  // One unit is 4.5 km along the ground and 0.1 km up. rel: how far the town is ahead of the foot of the warm front, in units.
  const W = 360, H = 316, LAND = 156, TOWN = 190, AHEAD = 144, COLD = -67, KM = 4.5, SPEED = 40, LAST = 289;
  let pulled = 0;

  // ---- The numbers ----
  const rel = (p = pulled) => AHEAD - p;
  const hours = (p = pulled) => p * KM / SPEED;
  const soft = (v) => 1 / (1 + Math.exp(-v)); // from 0 to 1, near 0
  /** °C in the town: slowly from 6 to 8 under the clouds, 15 in the warm air, 5 behind it. */
  const heat = (r) => 8 - 2 * limit(r / AHEAD, 0, 1) + 7 * soft((2 - r) / 1.6) - 10 * soft((COLD - r) / 1.2);
  /** How hard it rains, from 0 to 1. */
  const rain = (r) => (r > 4 && r < 67 ? 0.35 : r > COLD - 11 && r < COLD + 5 ? 1 : 0);

  const svg = stage.svg(W, H, 'A cut through the air: warm air between two masses of cold air, with clouds and rain, over a town. Below is the temperature in the town');
  const clip = svg.add('clipPath', { id: 'front-pass-sky' });
  clip.append(svg.add('rect', { x: 0, y: 2, width: W, height: LAND - 2, rx: 10 }));
  const sky = svg.group({ 'clip-path': 'url(#front-pass-sky)' });
  sky.add('rect', { x: 0, y: 2, width: W, height: LAND, class: 'c area plain', style: 'fill-opacity:.2' });
  const all = sky.group(); // it moves as one, with the foot of the warm front at 0, 0
  const cold = (d) => { all.add('path', { d, style: 'fill:var(--card);stroke:none' }); all.add('path', { d, class: 'a area bold', style: 'fill-opacity:.35' }); };
  cold('M0 0L144 -100L230 -160H600V0Z');
  cold(`M${COLD} 0C${COLD - 4} -24 ${COLD - 30} -60 ${COLD - 67} -104L${COLD - 110} -160H-700V0Z`);
  // Rain: many thin lines under the warm front, few thick ones at the cold one.
  for (let x = 9; x < 66; x += 6) all.add('path', { d: `M${x} ${-x * 0.694 - 2}L${x - 3} 0`, class: 'a', style: 'stroke-dasharray:5 5' });
  for (let x = COLD - 10; x < COLD + 6; x += 4) all.add('path', { d: `M${x} -34L${x - 4} 0`, class: 'a bold' });
  const puff = (list, strength) => { for (const [cx, cy, rx, ry] of list) all.add('ellipse', { cx, cy, rx, ry, style: `fill:var(--muted);fill-opacity:${strength};stroke:none` }); };
  puff([[16, -20, 17, 10], [32, -33, 20, 13], [50, -46, 20, 13], [66, -57, 18, 11]], 0.75);
  puff([[84, -68, 17, 7], [102, -80, 16, 6]], 0.6);
  for (const [x, y] of [[112, -93], [124, -100], [136, -108]]) all.add('path', { d: `M${x} ${y}q9 -7 20 -3`, style: 'stroke:var(--muted);stroke-width:2.5' });
  puff([[COLD - 4, -42, 15, 12], [COLD - 8, -60, 16, 14], [COLD - 10, -80, 17, 14], [COLD - 12, -98, 21, 13], [COLD - 12, -110, 30, 8]], 0.8);

  svg.add('rect', { x: 0, y: LAND, width: W, height: 26, rx: 4, class: 'd area plain' });
  svg.add('path', { d: `M0 ${LAND}H${W}`, class: 'd bold' });
  svg.add('path', { d: `M${TOWN - 15} ${LAND}v-14l8 -8l8 8v14M${TOWN + 1} ${LAND - 14}v-10h12v24`, style: 'fill:var(--card);stroke:var(--text);stroke-width:2' });
  const names = ['cold air', 'warm', 'cold air'].map((t, i) => svg.add('text', { class: `${i === 1 ? 'c' : 'a'} middle strong` }, t));
  // The signs of the map: half circles for a warm front, triangles for a cold one.
  const warmSign = svg.add('path', { class: 'c solid plain' }), coldSign = svg.add('path', { class: 'a solid plain' });
  const halo = svg.add('circle', { cy: LAND, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: LAND, r: 8, class: 'e grip' });

  const plot = stage.plot({ svg, x: [0, hours(LAST)], y: [0, 20], box: [34, 204, 352, 292], xStep: 6, yStep: 10, xName: 'hours', yName: '°C in the town' });
  const wet = plot.inside.add('path', { class: 'a area plain', style: 'fill-opacity:.7' });
  const curve = plot.points([[0, 0]], 'c bold'), now = plot.over.add('circle', { r: 5, class: 'c solid' });
  const foot = () => TOWN - rel();

  function draw() {
    const x = foot(), list = [];
    svg.set(all.root, { transform: `translate(${x} ${LAND})` });
    [[x + 112, LAND - 34], [x - 24, LAND - 58], [x - 152, LAND - 44]].forEach(([a, b], i) => { svg.set(names[i], { x: a, y: b }); svg.show(names[i], a > 30 && a < W - 30); });
    for (const e of [halo, grip]) svg.set(e, { cx: x });
    svg.set(warmSign, { d: x + 34 < W ? `M${x + 18} ${LAND + 2}h16a8 8 0 0 1 -16 0Z` : '' });
    svg.set(coldSign, { d: x + COLD > 10 ? `M${x + COLD - 9} ${LAND + 2}h18l-9 13Z` : '' });
    for (let p = 0; p <= pulled; p++) list.push([hours(p), heat(rel(p))]);
    curve.redo(list);
    let d = '';
    for (let p = 0; p < pulled; p++) { const v = rain(rel(p)); if (v) d += `M${plot.X(hours(p))} ${plot.Y(0)}V${plot.Y(v * 7)}H${plot.X(hours(p + 1))}V${plot.Y(0)}Z`; }
    svg.set(wet, { d });
    svg.set(now, { cx: plot.X(hours()), cy: plot.Y(heat(rel())) });
  }
  function weather() {
    const r = rel();
    if (r > 105) return 'high, thin clouds';
    if (r >= 67) return 'gray sky, still dry';
    if (r > 4) return 'steady rain';
    if (r >= COLD + 5) return 'mild, mostly dry';
    if (r > COLD - 11) return 'heavy shower, gusts';
    return 'cold, clearing up';
  }
  stage.drawn(draw);
  stage.numbers(() => `after ${say(hours(), 0)} h | **${say(heat(rel()), 0)} °C** | ${weather()}`);
  const pull = (v) => { pulled = limit(Math.round(v), 0, LAST); };
  stage.handle({
    at: () => [foot(), LAND], to: (x) => pull(x - TOWN + AHEAD), way: 'sideways',
    axes: [{ label: 'How far the weather has moved on', min: 0, max: LAST, step: 1, get: () => pulled, set: pull, say: () => `after ${say(hours(), 0)} hours: ${weather()}, ${say(heat(rel()), 0)} °C` }],
  });
  const set = (r) => () => { pulled = AHEAD - r; stage.update(); };
  return {
    checks: { rain: () => rel() > 4 && rel() < 67, warm: () => rel() < -12 && rel() > COLD + 8, cold: () => rel() <= COLD - 20 },
    solve: { rain: set(34), warm: set(-34), cold: set(-125) },
  };
});
