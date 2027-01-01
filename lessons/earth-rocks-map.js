// A tilted layer in a valley: its stripe on the map above, and the cut along the stream below, to the same scale and without stretching. The finger tilts the layer in the cut.
// The land rises evenly to the right, with a smooth valley along the middle. Where land and layer have the same height, the layer comes to light.
visual('earth-rocks-map', (stage) => {
  const W = 360, MAP = [10, 176], MID = 93, H = 322, M = 5, X0 = 180, BED = 262, RISE = 0.15, WIDTH = 190, THICK = 32, R = 50; // a unit is 5 m; RISE is the slope of the stream
  let angle = 150, deep = 120; // angle: where the handle is, 0 to the right, 90 up; deep: the valley, in m

  // ---- The numbers ----
  const sides = (y) => deep * (1 - Math.exp(-((((y - MID) * M) / WIDTH) ** 2))); // how much higher the land is than the stream
  const sin = () => Math.sin(angle / 360 * TAU), cos = () => Math.cos(angle / 360 * TAU);
  /** Where the land at y meets the lower (−1) or the upper (+1) side of the layer: a place along the map. */
  const meets = (y, edge) => { const c = cos(), down = RISE * c - sin(), safe = Math.abs(down) < 1e-3 ? (down < 0 ? -1e-3 : 1e-3) : down; return limit(X0 + (edge * THICK / 2 - sides(y) * c) / safe / M, -900, 1300); };
  const dip = () => (angle <= 90 ? angle : 180 - angle), toward = () => (dip() < 1 ? 'level' : dip() > 89 ? 'upright' : `${dip()}° down to the ${angle < 90 ? 'left' : 'right'}`);

  const svg = stage.svg(W, H, 'A map of a valley with a stripe where a layer comes to light, and below it a cut along the stream with the tilted layer');
  const clips = [['map', MAP[0], MAP[1] - MAP[0]], ['cut', 196, H - 196]].map(([n, y, h]) => { const c = svg.add('clipPath', { id: `rocks-${n}` }); c.append(svg.add('rect', { x: 4, y, width: W - 8, height: h, rx: 10 })); return `url(#rocks-${n})`; });
  const map = svg.group({ 'clip-path': clips[0] });
  map.add('rect', { x: 0, y: 0, width: W, height: 200, class: 'd area plain', style: 'fill-opacity:.16' });
  const stripe = map.add('path', { class: 'c area', style: 'fill-opacity:.55' }), lines = map.add('path', { style: 'stroke:var(--muted);stroke-width:1' });
  const stream = map.add('path', { d: `M0 ${MID}H${W}`, class: 'a heavy' });
  map.add('path', { d: `M34 ${MID - 7}l-9 7l9 7`, class: 'a bold' });
  svg.add('path', { d: `M14 166v-6m0 3h40m0 -3v6`, style: 'stroke:var(--text)' });
  svg.add('text', { x: 60, y: 167, style: 'fill:var(--text)' }, '200 m');

  const ground = (x) => BED - (x - X0) * RISE, cut = svg.group({ 'clip-path': clips[1] });
  const sky = cut.add('path', { class: 'd area plain', style: 'fill-opacity:.2' }), rock = cut.add('path', { class: 'd area plain', style: 'fill-opacity:.38' });
  const inside = svg.add('clipPath', { id: 'rocks-below' }), under = svg.add('path', { d: `M0 ${ground(0)}L${W} ${ground(W)}V${H}H0Z` });
  inside.append(under);
  const ghost = cut.add('path', { class: 'c dashed' }), low = cut.group({ 'clip-path': 'url(#rocks-below)' }), layer = low.add('path', { class: 'c area', style: 'fill-opacity:.6' });
  cut.add('path', { d: `M0 ${ground(0)}L${W} ${ground(W)}`, class: 'a heavy' });
  const shoulder = cut.add('path', { class: 'd bold' });
  const drop = svg.add('path', { class: 'c dashed', style: 'stroke-width:1.5' });
  const way = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const place = () => [X0 + R * cos(), BED - R * sin()];

  function draw() {
    const ys = Array.from({ length: 84 }, (_, i) => MAP[0] + (MAP[1] - MAP[0]) * i / 83), line = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
    svg.set(stripe, { d: `${line(ys.map((y) => [meets(y, -1), y]))}${line(ys.map((y) => [meets(y, 1), y]).reverse()).replace('M', 'L')}Z` });
    let d = '';
    for (let h = -240; h <= 300; h += 20) { const at = (y) => X0 + (h - sides(y)) / RISE / M; if (at(MID) > 0 && at(MAP[0]) < W) d += line(ys.filter((_, i) => i % 2 === 0 || i === 83).map((y) => [at(y), y])); }
    svg.set(lines, { d });
    const up = deep * (1 - Math.exp(-((((MAP[0] - MID) * M) / WIDTH) ** 2))) / M;
    svg.set(shoulder, { d: `M0 ${ground(0) - up}L${W} ${ground(W) - up}` });
    svg.set(sky, { d: `M0 ${ground(0) - up}L${W} ${ground(W) - up}V${ground(W)}L0 ${ground(0)}Z` });
    svg.set(rock, { d: `M0 ${ground(0)}L${W} ${ground(W)}V${H}H0Z` });
    const [c, s, t] = [cos(), sin(), THICK / 2 / M], band = `M${X0 - 400 * c - t * s} ${BED + 400 * s - t * c}L${X0 + 400 * c - t * s} ${BED - 400 * s - t * c}L${X0 + 400 * c + t * s} ${BED - 400 * s + t * c}L${X0 - 400 * c + t * s} ${BED + 400 * s + t * c}Z`;
    svg.set(layer, { d: band });
    svg.set(ghost, { d: band });
    svg.set(drop, { d: `M${X0} ${MID + 8}V${BED - R - 16}` });
    const [x, y] = place();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(way, { d: [1, -1].map((k) => { const a = (angle + k * 23) / 360 * TAU, b = (angle + k * 15) / 360 * TAU, p = (r, q) => `${round(X0 + r * Math.cos(q), 1)} ${round(BED - r * Math.sin(q), 1)}`; return `M${p(R - 6, b)}L${p(R, a)}L${p(R + 6, b)}`; }).join('') });
  }
  stage.drawn(draw);
  const shape = () => { if (deep < 10) return 'no valley, a straight stripe'; const k = meets(MAP[0], 0) - meets(MID, 0); return Math.abs(k) < 3 ? 'a straight stripe' : k < 0 ? 'the stripe points upstream' : 'the stripe points downstream'; };
  stage.numbers(() => `The [c:layer]: **${toward()}** | ${shape()}`);
  const turn = (a) => { angle = limit(Math.round(a), 0, 180); };
  stage.handle({
    at: place, to: (x, y) => { const a = Math.atan2(BED - y, x - X0) / TAU * 360; turn(a < -90 ? 180 : Math.max(0, a)); },
    axes: [{ label: 'How the layer is tilted', min: 0, max: 180, step: 1, get: () => angle, set: turn, say: toward }],
  });
  stage.slider({ label: 'Depth of the valley', color: 'd', min: 0, max: 160, step: 10, get: () => deep, set: (v) => { deep = v; }, say: (v) => `${v} m` });
  const solve = (a, d) => () => { [angle, deep] = [a, d]; stage.update(); };
  return {
    checks: {
      upright: () => !stage.held && deep >= 60 && Math.abs(angle - 90) <= 3, level: () => !stage.held && deep >= 60 && dip() < 1,
      down: () => !stage.held && deep >= 60 && shape().endsWith('downstream'), even: () => !stage.held && deep < 10 && dip() >= 15,
    },
    solve: { upright: solve(90, 120), level: solve(180, 120), down: solve(40, 120), even: solve(40, 0) },
  };
});
