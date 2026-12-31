// Two complex numbers as arrows and their sum. The line of the real numbers is the edge of a lake: what is above it is seen
// upside down below, which is the conjugate.
visual('math-complex-water-mirror', (stage) => {
  const W = 360, H = 300, U = 29, CX = 176, CY = 150, WIDE = 3, HIGH = 2.5, NEAR = 1.8;
  let z = [2, 1], w = [-0.5, 2];
  const sum = () => [z[0] + w[0], z[1] + w[1]], see = ([x, y]) => [CX + x * U, CY - y * U];
  const name = ([x, y]) => (y === 0 ? say(x) : `${x ? `${say(x)} ${y < 0 ? '−' : '+'} ` : y < 0 ? '−' : ''}${Math.abs(y) === 1 ? '' : say(Math.abs(y))}i`);

  const svg = stage.svg(W, H, 'Two arrows from 0, their sum, and the mirror image of the first below the line of the real numbers');
  svg.add('rect', { x: 0, y: CY, width: W, height: H - CY, class: 'a plain', style: 'fill:color-mix(in srgb, var(--c) 10%, transparent)' });
  let d = '';
  for (let k = -5; k <= 5; k++) d += `M0 ${CY - k * U}H${W}`;
  for (let k = -6; k <= 6; k++) d += `M${CX + k * U} 0V${H}`;
  svg.add('path', { d, class: 'grid' });
  svg.add('path', { d: `M0 ${CY}H${W}M${CX} 0V${H}`, class: 'axis' });
  for (const k of [-4, -2, 2, 4]) svg.add('text', { x: CX + k * U, y: CY + 16, class: 'middle' }, say(k));
  for (const k of [-4, -2, 2, 4]) svg.add('text', { x: CX - 6, y: CY - k * U + 5, class: 'end' }, `${say(k)}i`);
  const sides = svg.add('path', { class: 'd dashed' }), drop = svg.add('path', { class: 'a dashed' });
  const image = svg.arrow('a'), imageName = svg.add('text', { class: 'a strong middle' }, 'z̄');
  for (const e of [image.line, image.head, imageName]) e.style.opacity = '.65';
  const total = svg.arrow('d heavy'), totalName = svg.add('text', { class: 'd strong middle' }, 'z + w');
  const arrows = ['a', 'b'].map((c, k) => ({ halo: svg.add('circle', { r: 14, class: `${c} area`, style: 'stroke-opacity:.5' }), arrow: svg.arrow(`${c} bold`), name: svg.add('text', { class: `${c} strong middle` }, 'zw'[k]) }));

  const out = (e, v, far, up = far) => { const [x, y] = see(v), l = Math.hypot(...v) || 1; svg.set(e, { x: limit(x + v[0] / l * far, 24, W - 24), y: limit(y - v[1] / l * up + 5, 14, H - 5) }); };
  function draw() {
    const s = sum(), [zx, zy] = see(z), [wx, wy] = see(w), [sx, sy] = see(s), below = [z[0], -z[1]];
    svg.set(sides, { d: `M${zx} ${zy}L${sx} ${sy}L${wx} ${wy}` });
    svg.set(drop, { d: `M${zx} ${zy}L${see(below).join(' ')}` });
    image.to(CX, CY, ...see(below));
    // Where the mirror image has another arrow on it, its name would lie on the other's.
    const free = (v) => Math.hypot(v[0] - below[0], v[1] - below[1]) > 0.9;
    svg.show(imageName, z[1] !== 0 && free(w) && free(s));
    out(imageName, below, 18);
    total.to(CX, CY, sx, sy);
    svg.show(totalName, Math.hypot(...s) > 0.4 && Math.hypot(s[0] - z[0], s[1] - z[1]) > 0.9 && Math.hypot(s[0] - w[0], s[1] - w[1]) > 0.9);
    // Beside the axes, where the numbers and the arrow itself are.
    if (!s[1]) svg.set(totalName, { x: limit(sx, 24, W - 24), y: sy - 13 });
    else if (!s[0]) svg.set(totalName, { x: sx + 32, y: sy + 5 });
    else out(totalName, s, 30, 18);
    [z, w].forEach((v, k) => {
      const [x, y] = see(v), { halo, arrow, name } = arrows[k];
      svg.set(halo, { cx: x, cy: y });
      arrow.to(CX, CY, x, y);
      out(name, v, 24, 23);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:z] = ${name(z)} | [b:w] = ${name(w)} | [d:z + w] = ${name(sum())} | $|\\a{z}|$ ${is(Math.hypot(...z))}`);
  const put = ([x, y], other) => {
    const v = [limit(snap(x, 0.5), -WIDE, WIDE), limit(snap(y, 0.5), -HIGH, HIGH)];
    return Math.hypot(v[0] - other[0], v[1] - other[1]) >= NEAR ? v : null;
  };
  const setZ = (p) => { z = put(p, w) ?? z; }, setW = (p) => { w = put(p, z) ?? w; };
  for (const [letter, get, set] of [['z', () => z, setZ], ['w', () => w, setW]]) {
    stage.handle({
      at: () => see(get()), to: (x, y) => set([(x - CX) / U, (CY - y) / U]),
      axes: ['real part', 'imaginary part'].map((way, i) => ({ label: `${letter}, ${way}`, min: i ? -HIGH : -WIDE, max: i ? HIGH : WIDE, step: 0.5, get: () => get()[i], set: (v) => { const p = [...get()]; p[i] = v; set(p); } })),
    });
  }
  const go = (p, q) => () => { [z, w] = [p, q]; stage.update(); };
  return {
    checks: { place: () => z.join() === '3,-2', upright: () => sum()[0] === 0 && sum()[1] !== 0, mirror: () => z[1] !== 0 && w[0] === z[0] && w[1] === -z[1] },
    solve: { place: go([3, -2], [-0.5, 2]), upright: go([3, -2], [-3, 0.5]), mirror: go([3, -2], [3, 2]) },
  };
});
