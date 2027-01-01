// Two equations that pull at each other: above, the way of a point that starts where the finger puts it. Below, a map of all such pairs,
// where the finger chooses what the eigenvalues are: node, saddle or spiral.
visual('engineering-math-eigen-flow', (stage) => {
  const W = 360, H = 330, U = 42, CX = 180, CY = 96, TALL = 192, MAPY = 265, MP = 118, MR = 29;
  // x' = p x + y and y' = r x + p y. The eigenvalues are p ± √r.
  let p = -1, r = 0.4, x0 = -1.8, y0 = 1;

  // ---- The numbers ----
  const field = (x, y) => [p * x + y, r * x + p * y];
  /** Where the point is after the time t, worked out exactly. */
  function after(t) {
    const w = Math.sqrt(Math.abs(r)), [c, s] = w < 1e-6 ? [1, t] : r > 0 ? [Math.cosh(w * t), Math.sinh(w * t) / w] : [Math.cos(w * t), Math.sin(w * t) / w], e = Math.exp(p * t);
    return [e * (c * x0 + s * y0), e * (r * s * x0 + c * y0)];
  }
  const kind = () => (Math.abs(r) < 1e-9 ? (p < 0 ? 'Node, goes in' : p > 0 ? 'Node, goes out' : 'Glides') : r < 0 ? (p < 0 ? 'Spiral, goes in' : p > 0 ? 'Spiral, goes out' : 'Round and round')
    : r > p * p + 1e-9 ? 'Saddle' : r < p * p - 1e-9 ? (p < 0 ? 'Node, goes in' : 'Node, goes out') : 'One direction stands still');
  const steep = () => Math.sqrt(Math.max(0, r)); // the eigenvectors are (1, ±steep)
  const onLine = (s) => Math.abs(y0 - s * steep() * x0) < 1e-6 * (1 + Math.abs(x0));
  /** Close to a line that stays, the start is put exactly on it. */
  function put(x, y, near = 0.2) {
    [x0, y0] = [limit(x, -3.8, 3.8), limit(y, -1.9, 1.9)];
    if (Math.hypot(x0, y0) < 0.5) { const k = 0.5 / (Math.hypot(x0, y0) || 1); [x0, y0] = x0 || y0 ? [x0 * k, y0 * k] : [0.5, 0]; }
    if (r > 0.02) for (const s of [-1, 1]) {
      const m = s * steep(), q = (x0 + m * y0) / (1 + m * m);
      if (Math.abs(y0 - m * x0) / Math.hypot(1, m) < near && Math.abs(q) > 0.3) { x0 = q; y0 = m * q; break; }
    }
  }
  /** The way from the start: points at equal times, until it is far away or in the middle. */
  function way() {
    const out = [];
    for (let t = 0; t < 14; t += 0.06) {
      const [x, y] = after(t);
      out.push([x, y]);
      if (Math.hypot(x, y) > 14 || Math.hypot(x, y) < 0.03) break;
    }
    return out;
  }

  // ---- The drawing ----
  const at = (x, y) => [CX + x * U, CY - y * U];
  const svg = stage.svg(W, H, 'Above, a plane with arrows and the way of a point. Below, a map with regions for saddle, node and spiral');
  const clip = svg.add('clipPath', { id: 'flow' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: TALL, rx: 10 }));
  const plane = svg.group({ 'clip-path': 'url(#flow)' });
  plane.add('rect', { x: 0, y: 0, width: W, height: TALL, rx: 10, class: 'f area plain', style: 'fill-opacity:.08' });
  plane.add('path', { d: `M0 ${CY}H${W}M${CX} 0V${TALL}`, class: 'axis' });
  const arrows = plane.add('path', { class: 'f', style: 'stroke-opacity:.8' });
  const stays = [1, -1].map(() => plane.add('path', { class: 'd dashed bold' }));
  const track = plane.add('path', { class: 'a heavy' }), head = plane.add('path', { class: 'a solid' });
  const ball = plane.add('circle', { r: 6, class: 'a dot' });
  const from = svg.add('circle', { r: 8, class: 'a grip' }), fromHalo = svg.add('circle', { r: 14, class: 'a halo' });
  svg.add('text', { x: W - 8, y: CY - 7, class: 'end' }, 'x');
  svg.add('text', { x: CX + 7, y: 15 }, 'y');
  // The map: p to the right, r upward, and the curve r = p² between saddle and node.
  const map = svg.group(), mx = (v) => CX + v * MP, my = (v) => MAPY - v * MR, L = CX - 1.5 * MP, R = CX + 1.5 * MP, T = my(2), B = my(-2);
  const bow = (a, b) => Array.from({ length: 25 }, (_, i) => { const v = a + (b - a) * i / 24; return `${mx(v).toFixed(1)} ${my(v * v).toFixed(1)}`; }).join('L');
  const q = Math.SQRT2;
  map.add('path', { d: `M${bow(-q, q)}Z`, class: 'c area plain', style: 'fill-opacity:.28' });
  for (const s of [-1, 1]) map.add('path', { d: `M${bow(0, s * q)}L${mx(1.5 * s)} ${T}V${MAPY}H${CX}Z`, class: 'b area plain', style: 'fill-opacity:.28' });
  map.add('rect', { x: L, y: MAPY, width: R - L, height: B - MAPY, class: 'e area plain', style: 'fill-opacity:.22' });
  map.add('path', { d: `M${bow(-q, q)}M${L} ${MAPY}H${R}M${CX} ${T}V${B}`, class: 'f' });
  for (const [v, w, text] of [[-0.5, 1.3, 'saddle'], [-1.28, 1.0, 'node'], [1.28, 1.0, 'node'], [-0.75, -1.55, 'spiral, goes in'], [0.75, -1.55, 'spiral, goes out']]) map.add('text', { x: mx(v), y: my(w) + 4, class: 'middle' }, text);
  map.add('text', { x: R + 1, y: MAPY + 15, class: 'end strong' }, 'p');
  map.add('text', { x: CX + 6, y: T + 12, class: 'strong' }, 'r');
  const pin = svg.add('circle', { r: 8, class: 'e grip' }), pinHalo = svg.add('circle', { r: 14, class: 'e halo' });

  let time = 0, before = '', list = [];
  const run = stage.motion((s) => {
    time += s * 1.6;
    if (time > list.length * 0.06 || time > 9) { time = 0; run.rest(); }
    draw();
  }, { go: false });
  function draw() {
    const now = [p, r, x0, y0].join();
    if (now !== before) {
      list = way();
      if (before && !stage.calm) { time = 0; run?.go(); }
      before = now;
      let d = '';
      for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) {
        const gx = i * 0.95, gy = j * 0.92, [vx, vy] = field(gx, gy), v = Math.hypot(vx, vy);
        if (v < 0.02) continue;
        const l = 6 + Math.min(9, v * 2.6), [ux, uy] = [vx / v, -vy / v], [cx, cy] = at(gx, gy), [tx, ty] = [cx + ux * l / 2, cy + uy * l / 2];
        d += `M${(cx - ux * l / 2).toFixed(1)} ${(cy - uy * l / 2).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}M${(tx - ux * 4 - uy * 3).toFixed(1)} ${(ty - uy * 4 + ux * 3).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(tx - ux * 4 + uy * 3).toFixed(1)} ${(ty - uy * 4 - ux * 3).toFixed(1)}`;
      }
      svg.set(arrows, { d });
      [1, -1].forEach((s, i) => { svg.show(stays[i], r > 0.02); const m = s * steep(); svg.set(stays[i], { d: `M${at(-5, -5 * m).join(' ')}L${at(5, 5 * m).join(' ')}` }); });
      svg.set(track, { d: list.map((v, i) => `${i ? 'L' : 'M'}${at(...v).map((n) => n.toFixed(1)).join(' ')}`).join('') });
      // A head on the way, where it has gone about 1.1 units.
      let far = 0, k = 1;
      while (k < list.length - 1 && far < 1.1) { far += Math.hypot(list[k][0] - list[k - 1][0], list[k][1] - list[k - 1][1]); k++; }
      const [hx, hy] = at(...list[Math.min(k, list.length - 1)]), [vx, vy] = field(...list[Math.min(k, list.length - 1)]), v = Math.hypot(vx, vy);
      svg.show(head, v > 0.05 && far > 0.5);
      if (v > 0.05) { const ux = vx / v, uy = -vy / v; svg.set(head, { d: `M${hx + ux * 9} ${hy + uy * 9}L${hx - ux * 5 - uy * 7} ${hy - uy * 5 + ux * 7}L${hx - ux * 5 + uy * 7} ${hy - uy * 5 - ux * 7}Z` }); }
    }
    svg.show(ball, time > 0);
    if (time > 0) { const [bx, by] = at(...after(time)); svg.set(ball, { cx: limit(bx, -20, W + 20), cy: limit(by, -20, TALL + 20) }); }
    const [fx, fy] = at(x0, y0);
    for (const e of [from, fromHalo]) svg.set(e, { cx: fx, cy: fy });
    for (const e of [pin, pinHalo]) svg.set(e, { cx: mx(p), cy: my(r) });
  }
  stage.drawn(draw);
  const num = (v) => say(v).replace('−', '-');
  stage.numbers(() => {
    const w = Math.sqrt(Math.abs(r)), whole = Math.abs(w * 10 - Math.round(w * 10)) < 1e-6, values = r < 0 ? `${p ? `${say(p)} ` : ''}±${p ? ' ' : ''}${round(w, 1) === 1 ? '' : say(w, 1)}i` : `${say(p + w, whole ? 2 : 1)} and ${say(p - w, whole ? 2 : 1)}`;
    return `$\\matrix{${num(p)} & 1 \\\\ ${num(r)} & ${num(p)}}$ | ${kind()} | λ ${whole ? '=' : '≈'} ${values}`;
  });
  const setP = (v) => { p = Math.abs(v) < 0.04 ? 0 : limit(round(v, 2), -1.5, 1.5); }, setR = (v) => { r = limit(round(v, 2), -2, 2); };
  stage.handle({
    at: () => at(x0, y0), to: (x, y) => put((x - CX) / U, (CY - y) / U),
    axes: [
      { label: 'The start, x', min: -3.8, max: 3.8, step: 0.1, get: () => x0, set: (v) => put(v, y0, 0.05) },
      { label: 'The start, y', min: -1.9, max: 1.9, step: 0.1, get: () => y0, set: (v) => put(x0, v, 0.05) },
    ],
  });
  stage.handle({
    at: () => [mx(p), my(r)], to: (x, y) => { const v = (x - CX) / MP; setP(Math.abs(v) < 0.08 ? 0 : snap(v, 0.05)); setR(snap((MAPY - y) / MR, 0.05)); },
    axes: [
      { label: 'p, how each one changes by itself', min: -1.5, max: 1.5, step: 0.1, get: () => p, set: setP, say: () => `${say(p)}, ${kind()}` },
      { label: 'r, how x pulls at y', min: -2, max: 2, step: 0.1, get: () => r, set: setR, say: () => `${say(r)}, ${kind()}` },
    ],
  });
  const saddle = () => r > p * p + 0.05;
  const go = (a, b, start) => () => { [p, r] = [a, b]; if (start) [x0, y0] = start; stage.update(); };
  return {
    checks: {
      spiral: () => !stage.held && p < -0.04 && r < -0.2,
      ring: () => !stage.held && p === 0 && r < -0.2,
      into: () => !stage.held && saddle() && onLine(-1),
    },
    solve: { spiral: go(-0.25, -1.3), ring: go(0, -1), into: go(0, 1, [-1.6, 1.6]) },
  };
});
