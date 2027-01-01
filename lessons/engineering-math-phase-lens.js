// A pendulum with friction in its phase plane: the angle to the right, the turning speed upward. A lens shows a tiny piece of the plane about 90 times as large. Anywhere
// else the paths in it are parallel. At a place of rest they are a spiral, a node or a saddle, and the matrix of the derivatives says which.
visual('engineering-math-phase-lens', (stage) => {
  const W = 360, H = 318, CX = 180, CY = 72, TALL = 144, UX = 44, UY = 28, LX = 92, LY = 232, LR = 78, EPS = 0.02;
  let c = 0.4, x0 = 1.4, y0 = 1.3;

  // ---- The numbers ----
  const rate = (x, y) => [y, -Math.sin(x) - c * y];
  function step([x, y], h, f = rate) {
    const a = f(x, y), b = f(x + h / 2 * a[0], y + h / 2 * a[1]), e = f(x + h / 2 * b[0], y + h / 2 * b[1]), d = f(x + h * e[0], y + h * e[1]);
    return [x + h / 6 * (a[0] + 2 * b[0] + 2 * e[0] + d[0]), y + h / 6 * (a[1] + 2 * b[1] + 2 * e[1] + d[1])];
  }
  const RESTS = [-Math.PI, 0, Math.PI];
  const rest = () => (y0 === 0 ? RESTS.findIndex((r) => r === x0) : -1); // 1 hangs, 0 and 2 are upright
  const root = () => c * c / 4 - (rest() === 1 ? 1 : -1);
  const kind = () => { const r = rest(); return r < 0 ? '' : r !== 1 ? 'saddle' : root() < 0 ? (c ? 'spiral' : 'rings') : 'node'; };
  function put(x, y, near) {
    [x0, y0] = [limit(x, -3.9, 3.9), limit(y, -2.1, 2.1)];
    for (const r of RESTS) if (Math.abs(x0 - r) < near && Math.abs(y0) < near) [x0, y0] = [r, 0];
  }
  /** The paths in the lens, in units of its radius. They are the real ones: the plane is only made larger. Each step is equally long in the picture. */
  function inside() {
    const f = (u, v) => { const [a, b] = rate(x0 + EPS * u, y0 + EPS * v), l = Math.hypot(a, b) || 1; return [a / l, b / l]; }, out = [], many = kind() === 'spiral' ? 5 : kind() === 'rings' ? 0 : 16;
    if (kind() === 'rings') for (const r of [0.25, 0.5, 0.75]) { const l = [[r, 0]]; for (let s = 0; s < r * TAU; s += 0.05) l.push(step(l.at(-1), 0.05, f)); out.push(l); }
    for (let k = 0; k < many; k++) {
      const a = (k + 0.5) / many * TAU, p = [Math.cos(a), Math.sin(a)], [u, v] = f(...p);
      if (u * p[0] + v * p[1] >= -0.02) continue; // here the paths leave
      const l = [p];
      for (let i = 0; i < 900; i++) { l.push(step(l.at(-1), 0.03, f)); const far = Math.hypot(...l.at(-1)); if (far > 1.02 || (rest() >= 0 && far < 0.04)) break; }
      out.push(l);
    }
    return out;
  }

  // ---- The drawing ----
  const at = (x, y) => [CX + x * UX, CY - y * UY], P = (x, y) => at(x, y).map((n) => n.toFixed(1)).join(' ');
  const svg = stage.svg(W, H, 'Above, the phase plane of a pendulum with a lens on it. Below left what the lens shows, below right the pendulum itself');
  const cut = svg.add('clipPath', { id: 'lens-plane' }), hole = svg.add('clipPath', { id: 'lens-hole' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: TALL, rx: 10 }));
  hole.append(svg.add('circle', { cx: LX, cy: LY, r: LR }));
  const plane = svg.group({ 'clip-path': 'url(#lens-plane)' });
  plane.add('rect', { x: 0, y: 0, width: W, height: TALL, rx: 10, class: 'f area plain', style: 'fill-opacity:.08' });
  plane.add('path', { d: `M0 ${CY}H${W}M${CX} 0V${TALL}`, class: 'axis' });
  const flow = plane.add('path', { class: 'f', style: 'stroke-opacity:.9' }), heads = plane.add('path', { class: 'f solid plain' }), edge = plane.add('path', { class: 'b bold' });
  for (const r of RESTS) plane.add('circle', { cx: at(r, 0)[0], cy: CY, r: 4, style: 'fill:var(--text);stroke:none' });
  plane.add('text', { x: CX + 7, y: 15 }, 'turning speed ω');
  plane.add('text', { x: W - 6, y: TALL - 8, class: 'end' }, 'angle θ');
  const cone = svg.add('path', { class: 'e', style: 'stroke-opacity:.6' });
  svg.add('circle', { cx: LX, cy: LY, r: LR, class: 'e area', style: 'fill-opacity:.1' });
  const glass = svg.group({ 'clip-path': 'url(#lens-hole)' }), seen = glass.add('path', { class: 'a bold' }), seenHeads = glass.add('path', { class: 'a solid plain' });
  const middle = svg.add('circle', { cx: LX, cy: LY, r: 4, style: 'fill:var(--text);stroke:none' });
  svg.add('circle', { cx: LX, cy: LY, r: LR, class: 'e bold' });
  const [px, py, rod] = [272, 232, 50];
  svg.add('path', { d: `M${px - 62} ${py}H${px + 62}`, class: 'grid' });
  const arm = svg.add('path', { class: 'f heavy' }), bob = svg.add('circle', { r: 10, class: 'd dot' }), turn = svg.arrow('d bold');
  svg.add('circle', { cx: px, cy: py, r: 4, class: 'f dot' });
  const halo = svg.add('circle', { r: 15, class: 'e bold' });
  const head = ([ax, ay], [bx, by], k = 5) => { const l = Math.hypot(bx - ax, by - ay) || 1, ux = (bx - ax) / l, uy = (by - ay) / l; return `M${(bx + ux * k).toFixed(1)} ${(by + uy * k).toFixed(1)}L${(bx - ux * 3 - uy * k).toFixed(1)} ${(by - uy * 3 + ux * k).toFixed(1)}L${(bx - ux * 3 + uy * k).toFixed(1)} ${(by - uy * 3 - ux * k).toFixed(1)}Z`; };
  let before = -1;
  stage.drawn(() => {
    if (before !== c) { // the paths of the plane change with the friction only
      before = c;
      let d = '', h = '';
      for (const s of [[-4.2, 0.7], [-4.2, 1.5], [-4.2, 2.3], [-2.2, 2.7], [-0.3, 2.7], [1.9, 2.7], [4.2, -0.7], [4.2, -1.5], [4.2, -2.3], [2.2, -2.7], [0.3, -2.7], [-1.9, -2.7]]) {
        const l = [s];
        for (let i = 0; i < 500; i++) { l.push(step(l.at(-1), 0.04)); if (Math.abs(l.at(-1)[0]) > 4.3) break; }
        d += l.filter((_, i) => i % 3 === 0).map((v, i) => (i ? 'L' : 'M') + P(...v)).join('');
        const k = Math.min(18, l.length - 1);
        h += head(at(...l[k - 1]), at(...l[k]), 4);
      }
      svg.set(flow, { d });
      svg.set(heads, { d: h });
      // The two paths that run into each upright place, followed back in time: they part the swings that end on different sides.
      const m = -c / 2 - Math.sqrt(c * c / 4 + 1);
      d = '';
      for (const r of [-Math.PI, Math.PI]) for (const s of [-1, 1]) { const l = [[r + s * 0.01, s * 0.01 * m]]; for (let i = 0; i < 400; i++) { l.push(step(l.at(-1), -0.04)); if (Math.abs(l.at(-1)[1]) > 2.7 || Math.abs(l.at(-1)[0]) > 4.4) break; } d += l.map((v, i) => (i ? 'L' : 'M') + P(...v)).join(''); }
      svg.set(edge, { d });
    }
    let d = '', h = '';
    const G = ([u, v]) => [LX + u * LR, LY - v * LR];
    for (const l of inside()) {
      d += l.filter((_, i) => i % 2 === 0 || i === l.length - 1).map((v, i) => (i ? 'L' : 'M') + G(v).map((n) => n.toFixed(1)).join(' ')).join('');
      const k = Math.min(l.length - 1, 12);
      h += head(G(l[k - 1]), G(l[k]));
    }
    svg.set(seen, { d });
    svg.set(seenHeads, { d: h });
    svg.show(middle, rest() >= 0);
    const [hx, hy] = at(x0, y0);
    svg.set(halo, { cx: hx, cy: hy });
    svg.set(cone, { d: `M${hx - 15} ${hy}L${LX - LR} ${LY - 8}M${hx + 15} ${hy}L${LX + LR} ${LY - 8}` });
    const bx = px + Math.sin(x0) * rod, by = py + Math.cos(x0) * rod;
    svg.set(arm, { d: `M${px} ${py}L${bx} ${by}` });
    svg.set(bob, { cx: bx, cy: by });
    turn.to(bx, by, bx + Math.cos(x0) * y0 * 20, by - Math.sin(x0) * y0 * 20, 9);
  });
  const two = (v) => say(round(v, 2)).replace('−', '-');
  stage.numbers(() => {
    if (rest() < 0) return 'In the lens: all go the same way | no place of rest';
    const r = root(), w = Math.sqrt(Math.abs(r)), J = `$\\matrix{0 & 1 \\\\ ${rest() === 1 ? -1 : 1} & ${two(-c)}}$`;
    return `${J} | ${{ rings: 'rings', spiral: 'a spiral, goes in', node: 'a node, goes in', saddle: 'a saddle' }[kind()]} | λ ≈ ${r < 0 ? `${c ? say(-c / 2, 2) : ''} ± ${say(w, 2)}i` : `${say(-c / 2 + w, 2)} and ${say(-c / 2 - w, 2)}`}`;
  });
  stage.handle({
    at: () => at(x0, y0), to: (x, y) => put((x - CX) / UX, (CY - y) / UY, 0.3),
    axes: [
      { label: 'The lens, angle', min: -3.9, max: 3.9, step: 0.1, get: () => x0, set: (v) => put(v, y0, 0.06), say: (v) => `${say(v, 1)}${kind() && `, ${kind()}`}` },
      { label: 'The lens, turning speed', min: -2.1, max: 2.1, step: 0.1, get: () => y0, set: (v) => put(x0, v, 0.06), say: (v) => `${say(v, 1)}${kind() && `, ${kind()}`}` },
    ],
  });
  stage.slider({ letter: 'c', label: 'friction', color: 'd', min: 0, max: 3, step: 0.1, get: () => c, set: (v) => { c = v; }, say: (v) => say(v) });
  const go = (x, k) => () => { [x0, y0] = [x, 0]; if (k) c = k; stage.update(); };
  return {
    checks: { hang: () => !stage.held && rest() === 1, upright: () => !stage.held && (rest() === 0 || rest() === 2), node: () => !stage.held && rest() === 1 && c > 2 },
    solve: { hang: go(0), upright: go(Math.PI), node: go(0, 2.5) },
  };
});
