// A map of the plane, x = u and y = v (1 + u), takes a square to another shape. A finger moves the square, and the area of its image is the factor 1 + u, with a sign.
visual('engineering-math-coord-map', (stage) => {
  const W = 360, H = 268, S = 40, LEFT = 110, RIGHT = 288, CY = 138, MU = [-2.6, 1.6], MV = 1; // where u = 0 and x = 0 are
  let u = 0.1, v = 0.3; // the middle of the square with sides of 1

  // ---- The numbers ----
  const map = (a, b) => [a, b * (1 + a)];
  /** The determinant of the four derivatives (1, 0; v, 1 + u). It grows evenly with u, so its value in the middle is exact for the whole square. */
  const factor = () => round(1 + u, 6);
  /** The area of the image. Over u = -1 it is two triangles, one of them turned over: the larger less the smaller. */
  const image = () => {
    const s = Math.abs(factor()), part = (w) => round(w * w / 2, 3);
    return s < 0.5 ? `${say(part(0.5 + s), 3)} − ${say(part(0.5 - s), 3)} = ${say(s)}` : say(s);
  };
  const put = (a, b) => { u = limit(snap(a, 0.1), MU[0] + 0.5, MU[1] - 0.5); v = limit(snap(b, 0.1), -MV + 0.5, MV - 0.5); };

  // ---- The drawing ----
  const from = (a, b) => [LEFT + a * S, CY - b * S], to = (a, b) => { const [x, y] = map(a, b); return [RIGHT + x * S, CY - y * S]; };
  const path = (list) => `M${list.map((q) => q.map((n) => n.toFixed(1)).join(' ')).join('L')}`;
  const svg = stage.svg(W, H, 'On the left a grid with a square, on the right the image of both: a grid like a bow tie');
  for (const f of [from, to]) {
    let d = '';
    for (let k = 0; k <= 14; k++) { const a = MU[0] + k * 0.3; d += path([f(a, -MV), f(a, MV)]); }
    for (let k = -3; k <= 3; k++) d += path([f(MU[0], k / 3), f(MU[1], k / 3)]);
    svg.add('path', { d, class: 'f', style: 'stroke-width:1;stroke-opacity:.45' });
  }
  svg.add('path', { d: path([from(MU[0], 0), from(MU[1] + 0.1, 0)]) + path([from(0, -MV - 0.1), from(0, MV + 0.15)]) + path([[RIGHT + MU[0] * S, CY], [RIGHT + (MU[1] + 0.1) * S, CY]]) + path([[RIGHT, CY + 108], [RIGHT, CY - 110]]), class: 'axis' });
  for (const [x, y, t] of [[LEFT + 56, CY + 56, 'u'], [LEFT - 10, CY - 46, 'v'], [RIGHT - 10, CY - 100, 'y']]) svg.add('text', { x, y, class: 'middle' }, t);
  svg.add('text', { x: RIGHT + 60, y: CY + 118, class: 'middle' }, 'x');
  const two = [from, to].map((f) => ({ f, body: svg.add('path', { class: 'e area', style: 'fill-opacity:.35;stroke-width:1.5' }), du: svg.arrow('a heavy'), dv: svg.arrow('b heavy') }));
  const point = svg.add('circle', { r: 5, class: 'e dot' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const h = 0.5;
    for (const { f, body, du, dv } of two) {
      svg.set(body, { d: `${path([f(u - h, v - h), f(u + h, v - h), f(u + h, v + h), f(u - h, v + h)])}Z` });
      du.to(...f(u - h, v - h), ...f(u + h, v - h), 10);
      dv.to(...f(u - h, v - h), ...f(u - h, v + h), 10);
    }
    const [x, y] = from(u, v), [px, py] = to(u, v);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(point, { cx: px, cy: py });
  }
  stage.drawn(draw);
  stage.numbers(() => `$u$ = ${say(u)}, $v$ = ${say(v)} | Square = 1 | **Factor** $1 + u$ = ${say(factor())} | [e:Image] = ${image()}`);
  stage.handle({
    at: () => from(u, v), to: (x, y) => put((x - LEFT) / S, (CY - y) / S),
    axes: [
      { label: 'u', min: MU[0] + 0.5, max: MU[1] - 0.5, step: 0.1, get: () => u, set: (a) => put(a, v), say: (a) => `${say(a)}, factor ${say(factor())}` },
      { label: 'v', min: -0.5, max: 0.5, step: 0.1, get: () => v, set: (b) => put(u, b) },
    ],
  });
  const go = (a, b) => () => { put(a, b); stage.update(); };
  return {
    checks: { double: () => !stage.held && factor() === 2, none: () => !stage.held && factor() === 0, turned: () => !stage.held && factor() === -1 },
    solve: { double: go(1, 0.3), none: go(-1, 0.3), turned: go(-2, 0.3) },
  };
});
