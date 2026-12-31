// One cone, four curves: a plane that a finger tilts cuts a double cone. On the left the cone, seen a little from above, on
// the right the edge of the cut as it looks from straight in front of it.
visual('math-conic-cut-cone', (stage) => {
  const W = 360, H = 322, U = 150, CX = 116, CY = 192; // the tip of the cone is here, and 1 is 150 units
  const K = 0.75, TOP = 1, LOW = -0.72, PIVOT = [-0.15, 0.4]; // radius = K · height; the plane turns about this place, x and height
  const SIDE = Math.atan(1 / K) * 180 / Math.PI, EYE = 20 * Math.PI / 180, ARM = 0.78; // the slant of the cone's side, 53.13°
  let tilt = 20;
  const place = (x, near, z) => [CX + x * U, CY - z * Math.cos(EYE) * U + near * Math.sin(EYE) * U];
  const kind = () => (tilt === 0 ? 0 : tilt < SIDE ? 1 : tilt === SIDE ? 2 : 3);

  /** The cut: for each piece a list of [s, w], s along the plane's slope from the pivot and w the half width there. */
  function pieces() {
    const c = Math.cos(tilt * Math.PI / 180), n = Math.sin(tilt * Math.PI / 180), [x0, z0] = PIVOT;
    const square = (s) => K * K * (z0 + s * n) ** 2 - (x0 + s * c) ** 2; // w²
    const a = K * K * n * n - c * c, b = 2 * (K * K * z0 * n - x0 * c), e = square(0);
    const flat = Math.abs(a) < 1e-9, root = Math.sqrt(b * b - 4 * a * e), ends = (flat ? [-e / b] : [(-b - root) / 2 / a, (-b + root) / 2 / a]).sort((p, q) => p - q);
    const top = n > 1e-9 ? (TOP - z0) / n : 9, low = n > 1e-9 ? (LOW - z0) / n : -9;
    const spans = flat ? [[ends[0], top]] : a < 0 ? [[ends[0], Math.min(ends[1], top)]] : [[ends[1], top], [low, ends[0]]];
    // Closer together at both ends, where the curve bends most.
    return spans.filter(([p, q]) => q > p + 0.01).map(([p, q]) => Array.from({ length: 61 }, (_, i) => { const s = (p + q) / 2 - (q - p) / 2 * Math.cos(i / 60 * Math.PI); return [s, Math.sqrt(Math.max(0, square(s)))]; }));
  }
  const svg = stage.svg(W, H, 'A double cone cut by a plane, and beside it the shape of the cut');
  /** One half of the cone: its rim, and its two edges where they touch the rim. */
  function half(z) {
    const [, y] = place(0, 0, z), rx = K * Math.abs(z) * U, ry = rx * Math.sin(EYE), far = Math.abs(CY - y), up = Math.sign(CY - y);
    const ty = y + up * ry * ry / far, tx = rx * Math.sqrt(1 - (ry / far) ** 2);
    svg.add('path', { d: `M${CX} ${CY}L${CX - tx} ${ty}A${rx} ${ry} 0 1 ${up > 0 ? 1 : 0} ${CX + tx} ${ty}Z`, class: 'f area plain', style: 'fill-opacity:.16' });
    svg.add('path', { d: `M${CX - tx} ${ty}L${CX} ${CY}L${CX + tx} ${ty}`, class: 'f' });
    return { rx, ry, y };
  }
  const low = half(LOW), top = half(TOP);
  svg.add('ellipse', { cx: CX, cy: top.y, rx: top.rx, ry: top.ry, class: 'f' });
  svg.add('path', { d: `M${CX - low.rx} ${low.y}A${low.rx} ${low.ry} 0 0 1 ${CX + low.rx} ${low.y}`, class: 'f dashed' });
  svg.add('path', { d: `M${CX - low.rx} ${low.y}A${low.rx} ${low.ry} 0 0 0 ${CX + low.rx} ${low.y}`, class: 'f' });
  svg.add('line', { x1: CX, x2: CX, y1: place(0, 0, TOP)[1], y2: place(0, 0, LOW)[1], class: 'f dashed' });
  const plane = svg.add('polygon', { class: 'a area' }), fill = svg.add('path', { class: 'e area plain' }), back = svg.add('path', { class: 'e dashed bold' }), front = svg.add('path', { class: 'e heavy' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  // From straight in front. The same scale as the cone.
  const FX = 293, frame = { x: 230, y: 34, width: 126, height: 280, rx: 12 };
  const clip = svg.add('clipPath', { id: 'cone-cut' });
  clip.append(svg.add('rect', frame));
  svg.add('rect', { ...frame, class: 'a area plain', style: 'fill-opacity:.12' });
  const flat = svg.group({ 'clip-path': 'url(#cone-cut)' }), shape = flat.add('path', { class: 'e area' }), rim = flat.add('path', { class: 'e heavy' });
  const name = svg.add('text', { x: FX, y: 20, class: 'e strong middle' });

  const line = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  function draw() {
    const c = Math.cos(tilt * Math.PI / 180), n = Math.sin(tilt * Math.PI / 180), all = pieces(), at = (s, w) => place(PIVOT[0] + s * c, w, PIVOT[1] + s * n);
    const [u, v] = [-0.72 - 0.45 * n ** 4, ARM]; // longer when steep, to reach the lower half
    svg.set(plane, { points: [at(u, 0.62), at(v, 0.62), at(v, -0.62), at(u, -0.62)].map((p) => p.map((q) => q.toFixed(1)).join(',')).join(' ') });
    const near = all.map((p) => p.map(([s, w]) => at(s, w))), far = all.map((p) => p.map(([s, w]) => at(s, -w)));
    svg.set(front, { d: near.map(line).join('') });
    svg.set(back, { d: far.map(line).join('') });
    svg.set(fill, { d: near.map((p, i) => `${line([...p, ...[...far[i]].reverse()])}Z`).join('') });
    const [gx, gy] = at(ARM, 0);
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
    // One closed curve is in the middle of its frame. The others go on beyond it.
    const [first] = all, middle = kind() < 2 ? (first[0][0] + first.at(-1)[0]) / 2 : kind() === 2 ? 0.2 : 0;
    const side = (p, sign) => p.map(([s, w]) => [FX + sign * w * U, 174 - (s - middle) * U]), closed = all.map((p) => line([...side(p, -1), ...side(p, 1).reverse()]));
    svg.set(shape, { d: closed.map((d) => `${d}Z`).join(''), class: 'e area plain' });
    svg.set(rim, { d: all.map((p) => line(side(p, -1)) + line(side(p, 1))).join('') });
    svg.set(name, {}, ['Circle', 'Ellipse', 'Parabola', 'Hyperbola'][kind()]);
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Plane] tilted by ${tilt === SIDE ? '≈ 53' : say(tilt)}° | side of the cone ≈ 53°`);
  // Within 2 degrees of the cone's side it is as steep as that, so that a finger can find the parabola.
  const set = (v) => { const n = limit(Math.round(v), 0, 90); tilt = Math.abs(n - SIDE) < 2 ? SIDE : n < 3 ? 0 : n; };
  stage.handle({
    at: () => { const t = tilt * Math.PI / 180; return place(PIVOT[0] + ARM * Math.cos(t), 0, PIVOT[1] + ARM * Math.sin(t)); },
    to: (x, y) => set(Math.atan2((CY - y) / U / Math.cos(EYE) - PIVOT[1], (x - CX) / U - PIVOT[0]) * 180 / Math.PI),
    // The keys go past the places that hold a finger.
    axes: [{ label: 'Tilt of the plane, in degrees', min: 0, max: 90, step: 1, get: () => Math.round(tilt), set: (v) => { tilt = Math.round(v) === 53 ? SIDE : Math.round(v); } }],
  });
  const go = (v) => () => { tilt = v; stage.update(); };
  return {
    checks: { circle: () => kind() === 0, parabola: () => kind() === 2, hyperbola: () => tilt >= 76 },
    solve: { circle: go(0), parabola: go(SIDE), hyperbola: go(85) },
  };
});
