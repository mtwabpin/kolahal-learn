// A hollow ball of metal, and a charge that a finger carries from outside into it. The charges in the metal move until there is no field in the metal. For a
// ball this can be calculated exactly, with a second charge that stands in for those in the metal (the method of images).
visual('physics-flux-shell', (stage) => {
  const W = 360, H = 306, CX = 196, CY = 146, IN = 68, OUT = 86, N = 16, KEEP = 17; // units of the drawing
  let x = 48, y = 92, raw = [48, 92], ground = false;
  const apart = () => Math.hypot(x - CX, y - CY), inside = () => apart() < IN;

  // ---- The numbers ----
  /** The charges that make the field where the charge is, in parts of it: itself, its image, and, if the shell isn't grounded, what the image leaves over, at the middle. */
  function makers() {
    const d = apart(), r = inside() ? IN : OUT, list = [[1, x, y]];
    if (d > 1e-6) { const k = r * r / (d * d); list.push([-r / d, CX + (x - CX) * k, CY + (y - CY) * k]); }
    if (!inside() && !ground) list.push([r / d, CX, CY]);
    return list;
  }
  const field = (list, px, py) => list.reduce(([u, v], [q, a, b]) => { const dx = px - a, dy = py - b, e = q / Math.hypot(dx, dy) ** 3; return [u + e * dx, v + e * dy]; }, [0, 0]);
  /** The line that leaves the charge at the angle a. Where it meets the metal it ends. */
  function trace(list, a) {
    const way = [[x + 11 * Math.cos(a), y + 11 * Math.sin(a)]], within = inside();
    for (let n = 0; n < 500; n++) {
      const [px, py] = way.at(-1), off = Math.max(-px, px - W, -py, py - H, 0), h = 3 + off * 0.2, unit = (q, r) => { const [u, v] = field(list, q, r), e = Math.hypot(u, v) || 1; return [u / e, v / e]; };
      const [u, v] = unit(px, py), [s, t] = unit(px + u * h / 2, py + v * h / 2), qx = px + s * h, qy = py + t * h, r = Math.hypot(qx - CX, qy - CY);
      if (within ? r >= IN : r <= OUT) { const k = (within ? IN : OUT) / r; way.push([CX + (qx - CX) * k, CY + (qy - CY) * k]); return { way, met: Math.atan2(qy - CY, qx - CX) }; }
      way.push([qx, qy]);
      if (off > 1200) break;
    }
    return { way, met: null };
  }
  /** Where lines leave the far side of a shell that isn't grounded, one for each that came in: as much flux leaves around the far pole as came in around the axis. Angles from that pole. */
  function partners(list, shares) {
    const M = 240, axis = Math.atan2(CY - y, CX - x), out = [];
    let sum = 0, i = 0;
    for (let k = 0; k < M && i < shares.length; k++) {
      const t = Math.PI * (k + 0.5) / M, px = CX + OUT * Math.cos(axis + t), py = CY + OUT * Math.sin(axis + t), [u, v] = field(list, px, py);
      const add = (u * Math.cos(axis + t) + v * Math.sin(axis + t)) * OUT * OUT * Math.sin(t) * (Math.PI / M) / 2;
      while (i < shares.length && sum + add >= shares[i]) { out.push(Math.PI * (k + limit((shares[i] - sum) / add, 0, 1)) / M); i++; }
      sum += Math.max(add, 0);
    }
    return { axis, out };
  }
  function trail(list, a) { // from the shell outward
    const way = [[CX + OUT * Math.cos(a), CY + OUT * Math.sin(a)]];
    for (let n = 0; n < 200; n++) {
      const [px, py] = way.at(-1), [u, v] = field(list, px, py), e = Math.hypot(u, v) || 1;
      way.push([px + u / e * 4, py + v / e * 4]);
      if (px < -6 || px > W + 6 || py < -6 || py > H + 6) break;
    }
    return way;
  }

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A hollow metal ball cut open, a charge that can be carried in and out, and its field lines');
  const circle = (r) => `M${CX - r} ${CY}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const earth = svg.add('path', { d: `M${CX} ${CY + OUT}V284M${CX - 16} 284h32M${CX - 10} 290h20M${CX - 4} 296h8`, class: 'e bold' });
  const lines = svg.add('path', { class: 'd' }), tips = svg.add('path', { class: 'd solid plain' });
  svg.add('path', { d: circle(OUT) + circle(IN), 'fill-rule': 'evenodd', class: 'f area' });
  const pluses = svg.add('path', { class: 'c bold' }), minuses = svg.add('path', { class: 'a bold' });
  const calm = [svg.add('text', { x: CX, y: CY - 3, class: 'strong middle' }, 'no field'), svg.add('text', { x: CX, y: CY + 16, class: 'middle' }, 'in here')];
  const halo = svg.add('circle', { r: 16, class: 'c halo' }), grip = svg.add('circle', { r: 11, class: 'c dot' }), plus = svg.add('path', { style: 'stroke:var(--card);stroke-width:2.5' });
  function draw() {
    const list = makers(), within = inside(), toMiddle = apart() > 1e-6 ? Math.atan2(CY - y, CX - x) : 0;
    let d = '', heads = '', plusses = '', minus = '';
    const add = (way, back) => {
      let pen = false, length = 0, done = false;
      way.forEach(([a, b], i) => {
        const on = a > -4 && a < W + 4 && b > -4 && b < H + 4;
        if (on) d += `${pen ? 'L' : 'M'}${round(a, 1)} ${round(b, 1)}`;
        pen = on;
        if (!i) return;
        const [p, q] = way[i - 1], l = Math.hypot(a - p, b - q) || 1, u = (a - p) / l, v = (b - q) / l;
        length += l;
        if (on && !done && length > back) { done = true; heads += `M${round(a + u * 5, 1)} ${round(b + v * 5, 1)}L${round(a - u * 4 - v * 4, 1)} ${round(b - v * 4 + u * 4, 1)}L${round(a - u * 4 + v * 4, 1)} ${round(b - v * 4 - u * 4, 1)}Z`; }
      });
    };
    const sign = (r, a, more) => { const px = CX + r * Math.cos(a), py = CY + r * Math.sin(a), s = `M${round(px - 3, 1)} ${round(py, 1)}h6`; if (more) plusses += `${s}M${round(px, 1)} ${round(py - 3, 1)}v6`; else minus += s; };
    const taken = [];
    for (let i = 0; i < N; i++) {
      const a = TAU * (i + 0.5) / N, { way, met } = trace(list, toMiddle + a);
      add(way, within ? 16 : 30);
      if (met === null) continue;
      sign(within ? IN + 5 : OUT - 5, met, false);
      if (i < N / 2) taken.push((1 - Math.cos(a)) / 2); // of the two lines at the same angle to the axis, one
    }
    if (!ground && within) for (let i = 0; i < N; i++) { const a = TAU * (i + 0.5) / N; add(trail([[1, CX, CY]], a), 24); sign(OUT - 5, a, true); }
    if (!ground && !within) { const { axis, out } = partners(list, taken); for (const t of out) for (const a of [axis + t, axis - t]) { add(trail(list, a), 24); sign(OUT - 5, a, true); } }
    svg.set(lines, { d }); svg.set(tips, { d: heads }); svg.set(pluses, { d: plusses }); svg.set(minuses, { d: minus });
    svg.show(earth, ground);
    for (const t of calm) svg.show(t, !within);
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    svg.set(plus, { d: `M${x - 5} ${y}h10M${x} ${y - 5}v10` });
  }
  /** The charge is in the hollow or outside. It doesn't stop in the metal. */
  function put(px, py) {
    raw = [px, py] = [limit(px, 20, W - 20), limit(py, 20, H - 20)];
    const dx = px - CX, dy = py - CY, l = Math.hypot(dx, dy) || 1, r = l < (IN + OUT) / 2 ? Math.min(l, IN - KEEP) : Math.max(l, OUT + KEEP);
    const [nx, ny] = [CX + dx / l * r, CY + dy / l * r];
    if (nx < 14 || nx > W - 14 || ny < 14 || ny > H - 14) return; // no room between the shell and the edge
    [x, y] = [nx, ny];
  }
  stage.drawn(draw);
  const signed = (v) => (Math.abs(v) < 0.05 ? '0' : `${v > 0 ? '+' : ''}${say(v, 1)}`);
  stage.numbers(() => `Inner surface: **${inside() ? '−1' : '0'} nC** | Outer surface, in total: **${signed(inside() ? (ground ? 0 : 1) : ground ? -OUT / apart() : 0)} nC**`);
  stage.handle({
    at: () => [x, y], to: put,
    axes: [{ label: 'The charge, across', min: 20, max: W - 20, step: 4, get: () => raw[0], set: (v) => put(v, raw[1]) }, { label: 'The charge, down', min: 20, max: H - 20, step: 4, get: () => raw[1], set: (v) => put(raw[0], v) }],
  });
  stage.choice({ label: 'The metal', options: ['Shell on its own', 'Joined to the ground'], get: () => (ground ? 1 : 0), set: (n) => { ground = !!n; } });
  const set = (px, py, g) => () => { ground = g; put(px, py); stage.update(); };
  return {
    checks: { close: () => !stage.held && !inside() && apart() < OUT + 30, within: () => !stage.held && inside() && !ground, wall: () => !stage.held && inside() && !ground && apart() > IN - 30, ground: () => !stage.held && inside() && ground },
    solve: { close: set(96, 120, false), within: set(CX - 8, CY + 4, false), wall: set(CX + 44, CY - 24, false), ground: set(CX + 44, CY - 24, true) },
  };
});
