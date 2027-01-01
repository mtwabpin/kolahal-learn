// The area under the bell exp(-x²): its square is the volume under a round hill over a square, and that lies between the volumes over two disks, which can be calculated.
visual('engineering-math-coord-bell', (stage) => {
  const W = 360, H = 322, CX = 180, CY = 108, U = 34, MOST = 2.8, BASE = 302, TALL = 76; // 34 units are 1
  let half = 1.3; // half of the square's side

  // ---- The numbers ----
  /** The area under exp(-x²) from -w to w, by Simpson's rule. */
  const strip = (w = half) => { const n = 60, h = w / n; let s = 1 + Math.exp(-w * w); for (let k = 1; k < n; k++) s += Math.exp(-((k * h) ** 2)) * (k % 2 ? 4 : 2); return 2 * s * h / 3; };
  /** The volume under exp(-r²) over a disk, in rings: 2πr exp(-r²) has an antiderivative. */
  const disk = (q) => Math.PI * (1 - Math.exp(-q * q));
  const small = () => disk(half), large = () => disk(half * Math.SQRT2), square = () => strip() ** 2;
  /** A finger is caught by the place where the small disk holds half of π from farther away than the arrow keys, which would stay there. */
  const put = (v, near = 0.01) => { half = limit(snap(v, 0.02), 0.4, MOST); if (Math.abs(half - 0.8326) < near) half = Math.sqrt(Math.log(2)); };

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A round hill seen from above, with a square, a disk inside it and a disk around it. Below, the hill cut through its middle: a bell curve');
  const shade = svg.add('radialGradient', { id: 'coord-hill', gradientUnits: 'userSpaceOnUse', cx: CX, cy: CY, r: 3 * U, class: 'b' });
  for (let k = 0; k <= 12; k++) shade.append(svg.add('stop', { offset: k / 12, style: `stop-color:var(--warn);stop-opacity:${(0.75 * Math.exp(-((k / 4) ** 2))).toFixed(3)}` }));
  const cut = svg.add('clipPath', { id: 'coord-view' });
  cut.append(svg.add('rect', { x: 2, y: 2, width: W - 4, height: 2 * CY - 4, rx: 10 }));
  svg.add('rect', { x: 2, y: 2, width: W - 4, height: 2 * CY - 4, rx: 10, class: 'f area plain', style: 'fill-opacity:.08' });
  svg.add('circle', { cx: CX, cy: CY, r: 3 * U, class: 'plain', style: 'fill:url(#coord-hill);stroke:none' });
  const view = svg.group({ 'clip-path': 'url(#coord-view)' });
  const outer = view.add('circle', { cx: CX, cy: CY, class: 'c bold' }), box = view.add('rect', { class: 'e bold' }), inner = view.add('circle', { cx: CX, cy: CY, class: 'd bold' });
  const drop = svg.add('path', { class: 'e dashed' }), under = svg.add('path', { class: 'b area plain', style: 'fill-opacity:.5' });
  const X = (x) => CX + x * U, Y = (x) => BASE - TALL * Math.exp(-x * x), bell = (a, b) => Array.from({ length: 61 }, (_, k) => { const x = a + (b - a) * k / 60; return `${X(x).toFixed(1)} ${Y(x).toFixed(1)}`; }).join('L');
  svg.add('path', { d: `M12 ${BASE}H348`, class: 'axis' });
  svg.add('path', { d: `M${bell(-4.8, 4.8)}`, class: 'b bold' });
  for (const k of [-4, -2, 0, 2, 4]) svg.add('text', { x: X(k), y: BASE + 16, class: 'middle' }, say(k));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const s = half * U;
    svg.set(outer, { r: s * Math.SQRT2 });
    svg.set(inner, { r: s });
    svg.set(box, { x: CX - s, y: CY - s, width: 2 * s, height: 2 * s });
    svg.set(drop, { d: `M${CX - s} ${CY + s}V${BASE}M${CX + s} ${CY + s}V${BASE}` });
    svg.set(under, { d: `M${X(-half)} ${BASE}L${bell(-half, half)}L${X(half)} ${BASE}Z` });
    for (const e of [halo, grip]) svg.set(e, { cx: CX + s, cy: CY - s });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:Small disk] ≈ ${say(small())} | [e:Square] ≈ ${say(square())} | [c:Large disk] ≈ ${say(large())} | [b:Strip below] ≈ ${say(strip())}`);
  stage.handle({
    at: () => [CX + half * U, CY - half * U], to: (x, y) => put((x - CX + CY - y) / 2 / U, 0.1),
    axes: [{ label: 'Half of the side of the square', min: 0.4, max: MOST, step: 0.02, get: () => half, set: (v) => put(v), say: (v) => `${say(v)}, volume over the square ${say(square())}` }],
  });
  const go = (v) => () => { put(v); stage.update(); };
  const same = () => [small(), square(), large()].every((v) => round(v) === 3.14);
  return { checks: { half: () => !stage.held && round(small()) === 1.57, same: () => !stage.held && same() }, solve: { half: go(0.83), same: go(2.7) } };
});
