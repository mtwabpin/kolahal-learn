// Stokes' theorem: a skin in a fixed ring is pulled up or down. Lines of a curl go through it. However it bulges, out less in stays the same.
// The lines of a source, which begin in space, don't obey this: pulled past it, the skin has the source on its other side.
visual('engineering-math-flux-bulge', (stage) => {
  const W = 360, H = 306, CX = 180, CY = 186, U = 84, TILT = 24 * Math.PI / 180, LEAN = Math.tan(50 * Math.PI / 180), SPRING = 0.625; // 84 units are 1
  const [ct, st] = [Math.cos(TILT), Math.sin(TILT)];
  let h = 0, which = 0; // the skin is z = h (1 - r²) inside the ring with the radius 1

  // ---- The lines: a place, a direction, and where they begin ----
  const AT = [-0.9, -0.3, 0.3, 0.9], curl = [];
  for (const y of AT) for (let k = -3; k <= 2; k++) curl.push({ p: [0.3 + 0.6 * k, y, 0], d: [LEAN, 0, 1], from: -Infinity });
  // Twelve lines, evenly in all directions: the corners of an icosahedron that stands on a face.
  const spring = [[37.377, 0], [79.188, 60], [100.812, 0], [142.623, 60]].flatMap(([a, turn]) => [0, 120, 240].map((b) => {
    const t = a * Math.PI / 180, f = (b + turn + 20) * Math.PI / 180;
    return { p: [0, 0, SPRING], d: [Math.sin(t) * Math.cos(f), Math.sin(t) * Math.sin(f), -Math.cos(t)], from: 0 };
  }));
  const on = (l, s) => l.p.map((v, i) => v + l.d[i] * s);
  // ---- The numbers ----
  /** Where a line goes through the skin: [s, +1 up through it or -1 down through it]. */
  function meets({ p, d, from }) {
    const a = h * (d[0] ** 2 + d[1] ** 2), b = d[2] + 2 * h * (p[0] * d[0] + p[1] * d[1]), c = p[2] - h * (1 - p[0] ** 2 - p[1] ** 2), all = [];
    if (Math.abs(a) < 1e-9) { if (Math.abs(b) > 1e-9) all.push(-c / b); } else { const q = b * b - 4 * a * c; if (q > 1e-9) for (const k of [-1, 1]) all.push((-b + k * Math.sqrt(q)) / 2 / a); }
    return all.filter((s) => s > from).filter((s) => { const [x, y] = on({ p, d }, s); return x * x + y * y < 1; }).map((s) => { const [x, y] = on({ p, d }, s); return [s, Math.sign(d[2] + 2 * h * (x * d[0] + y * d[1]))]; });
  }
  const lines = () => (which ? spring : curl);
  const count = () => { const all = lines().flatMap(meets), up = all.filter((m) => m[1] > 0).length; return [up, all.length - up]; };
  const put = (v) => { h = limit(snap(v, 0.05), -1.3, 1.7); };

  // ---- The drawing: x right, y toward the eye, z up, seen a little from above ----
  const at = ([x, y, z]) => [CX + U * x, CY - U * (z * ct - y * st)], dot = (p) => at(p).map((n) => n.toFixed(1)).join(' ');
  const svg = stage.svg(W, H, 'A round skin in a ring, pulled up or down, and lines that go through it');
  const cut = svg.add('clipPath', { id: 'flux-view' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const view = svg.group({ 'clip-path': 'url(#flux-view)' });
  const faint = view.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.45' }), strong = view.add('path', { class: 'a bold' }), heads = view.add('path', { class: 'a solid plain' });
  const rings = Array.from({ length: 10 }, () => view.add('ellipse', { class: 'e', style: 'fill:var(--c);fill-opacity:.055;stroke-width:1;stroke-opacity:.45' })), ribs = view.add('path', { class: 'e', style: 'stroke-width:1;stroke-opacity:.45' });
  view.add('ellipse', { cx: CX, cy: CY, rx: U, ry: U * st, class: 'heavy', style: 'stroke:var(--text)' });
  // The way around for which up is plus, by the right hand: counterclockwise seen from above, so to the right in front.
  const way = view.add('path', { d: [-50, 50, 130, 230].map((a) => { const t = a * Math.PI / 180, [x, y] = [CX + U * Math.sin(t), CY + U * st * Math.cos(t)], l = Math.hypot(Math.cos(t), st * Math.sin(t)), u = Math.cos(t) / l, v = -st * Math.sin(t) / l; return `M${(x + u * 9).toFixed(1)} ${(y + v * 9).toFixed(1)}L${(x - u * 6 - v * 7).toFixed(1)} ${(y - v * 6 + u * 7).toFixed(1)}L${(x - u * 6 + v * 7).toFixed(1)} ${(y - v * 6 - u * 7).toFixed(1)}Z`; }).join(''), style: 'fill:var(--text);stroke:var(--card)' });
  const source = view.add('circle', { cx: CX, cy: CY - SPRING * ct * U, r: 6, class: 'b dot' });
  const dots = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  /** How far along a line stays in the picture, from its place on or from the spring. */
  const edge = (l, way) => { let s = 0; for (let k = 0; k < 90; k++) { const [x, y] = at(on(l, s + way * 0.04)); if (x < 7 || x > W - 7 || y < 7 || y > H - 7) break; s += way * 0.04; } return s; };
  const ends = new Map([...curl, ...spring].map((l) => [l, [l.from === 0 ? 0 : edge(l, -1), edge(l, 1)]]));
  function draw() {
    let pale = '', bold = '', tips = '';
    dots.clear();
    for (const l of lines()) {
      const all = meets(l), [a, b] = ends.get(l);
      if (!all.length) { pale += `M${dot(on(l, a))}L${dot(on(l, b))}`; continue; }
      bold += `M${dot(on(l, a))}L${dot(on(l, b))}`;
      const [x, y] = at(on(l, b)), [ox, oy] = at(on(l, b - 0.1)), q = Math.hypot(x - ox, y - oy) || 1, u = (x - ox) / q, v = (y - oy) / q;
      tips += `M${(x + u * 2).toFixed(1)} ${(y + v * 2).toFixed(1)}L${(x - u * 9 - v * 4.5).toFixed(1)} ${(y - v * 9 + u * 4.5).toFixed(1)}L${(x - u * 9 + v * 4.5).toFixed(1)} ${(y - v * 9 - u * 4.5).toFixed(1)}Z`;
      for (const [s, sign] of all) { const [cx, cy] = at(on(l, s)); if (sign > 0) dots.add('circle', { cx, cy, r: 5.5, class: 'd dot' }); else dots.add('rect', { x: cx - 5, y: cy - 5, width: 10, height: 10, class: 'c dot' }); }
    }
    svg.set(faint, { d: pale });
    svg.set(strong, { d: bold });
    svg.set(heads, { d: tips });
    rings.forEach((e, k) => { const r = 1 - k / 10; svg.set(e, { cx: CX, cy: CY - U * ct * h * (1 - r * r), rx: U * r, ry: U * r * st }); });
    let d = '';
    for (let k = 0; k < 8; k++) { const f = k * Math.PI / 4; d += `M${Array.from({ length: 9 }, (_, i) => { const r = 1 - i / 8; return dot([r * Math.cos(f), r * Math.sin(f), h * (1 - r * r)]); }).join('L')}`; }
    svg.set(ribs, { d });
    svg.show(source, which);
    svg.show(way, !which);
    const [x, y] = at([0, 0, h]);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  stage.numbers(() => { const [up, down] = count(); return `[d:Up through it] ${up} | [c:Down through it] ${down} | **Total** = ${say(up - down)}`; });
  stage.handle({
    at: () => at([0, 0, h]), way: 'upright', to: (x, y) => put((CY - y) / U / ct),
    axes: [{ label: 'The skin, up or down', min: -1.3, max: 1.7, step: 0.05, get: () => h, set: put, say: (v) => { const [up, down] = count(); return `${say(v)}, up ${up}, down ${down}, total ${say(up - down)}`; } }],
  });
  stage.choice({ label: 'The lines', options: ['Lines of a curl', 'Lines of a source'], get: () => which, set: (k) => { if (k !== which) { which = k; h = 0; } } });
  const go = (k, v) => () => { which = k; h = v; stage.update(); };
  return {
    checks: { up: () => !stage.held && !which && count()[1] > 0 && h > 0, down: () => !stage.held && !which && h <= -0.8, past: () => !stage.held && which === 1 && h > SPRING },
    solve: { up: go(0, 1.5), down: go(0, -1), past: go(1, 1.2) },
  };
});
