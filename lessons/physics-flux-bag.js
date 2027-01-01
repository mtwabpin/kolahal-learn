// Gauss's law: two charges that a finger pulls into a closed surface and out of it. The flux out of the surface is calculated in space, piece by piece, and
// the field lines in the plane of both charges show where it goes out and in.
visual('physics-flux-bag', (stage) => {
  const W = 360, H = 300, CX = 226, CY = 150, PER = 112.94, N = 16, HIGH = 70, KEEP = 15, APART = 62; // PER: V m for each nC, 1 nC ÷ ε₀
  const charges = [{ q: 2, x: 52, y: 92, raw: [52, 92] }, { q: -2, x: 52, y: 216, raw: [52, 216] }];
  let shape = 0, changed = false; // whether another form was chosen since the charge was pulled in
  /** How far the surface is from its middle in each direction of the plane. */
  const REACH = [() => 96, (a) => 88 + 16 * Math.sin(3 * a + 0.5), (a) => 98 - 46 * Math.exp(-((((a + TAU) % TAU) - Math.PI) ** 2) / 0.5)];
  const reach = (a) => REACH[shape](a), edge = () => Array.from({ length: 120 }, (_, i) => { const a = TAU * i / 120, r = reach(a); return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; });
  const inside = (x, y) => Math.hypot(x - CX, y - CY) < reach(Math.atan2(y - CY, x - CX));

  // ---- The numbers ----
  /** The part of all directions that the whole surface takes up as seen from a charge, as the sum over its small triangles, each with the sign of its outside. Times the charge it is the flux. */
  let net = [];
  function weave() {
    const A = 48, B = 14, point = (i, j) => { const a = TAU * i / A, b = -Math.PI / 2 + Math.PI * j / B, r = reach(a); return [CX + r * Math.cos(b) * Math.cos(a), CY + r * Math.cos(b) * Math.sin(a), HIGH * Math.sin(b)]; };
    net = [];
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) net.push([point(i, j), point(i + 1, j), point(i + 1, j + 1)], [point(i, j), point(i + 1, j + 1), point(i, j + 1)]);
  }
  function seenFrom({ x, y }) {
    let all = 0;
    for (const t of net) {
      const [[ax, ay, az], [bx, by, bz], [cx, cy, cz]] = t, a = [ax - x, ay - y, az], b = [bx - x, by - y, bz], c = [cx - x, cy - y, cz];
      const [la, lb, lc] = [a, b, c].map((v) => Math.hypot(...v)), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const det = a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
      all += 2 * Math.atan2(det, la * lb * lc + dot(a, b) * lc + dot(b, c) * la + dot(c, a) * lb);
    }
    return all / (2 * TAU);
  }
  const flux = () => PER * charges.reduce((s, c) => s + c.q * seenFrom(c), 0), held = () => charges.reduce((s, c) => s + (inside(c.x, c.y) ? c.q : 0), 0);
  const field = (x, y) => charges.reduce(([u, v], c) => { const dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy) || 1, e = c.q / r ** 3; return [u + e * dx, v + e * dy]; }, [0, 0]);
  /** One line, from a charge on (way 1) or back (way -1), until it meets the other charge or is far away. */
  function trace(from, a, way) {
    const other = charges.find((c) => c !== from), list = [[from.x + 11 * Math.cos(a), from.y + 11 * Math.sin(a)]];
    const step = (x, y) => { const [u, v] = field(x, y), e = Math.hypot(u, v) || 1; return [way * u / e, way * v / e]; };
    for (let n = 0; n < 420; n++) {
      const [x, y] = list.at(-1), near = Math.hypot(x - other.x, y - other.y), off = Math.max(-x, x - W, -y, y - H, 0), h = Math.min(4 + off * 0.25, Math.max(near - 6, 2));
      const [u, v] = step(x, y), [s, t] = step(x + u * h / 2, y + v * h / 2);
      list.push([x + s * h, y + t * h]);
      if (Math.hypot(x + s * h - other.x, y + t * h - other.y) < 11) return { list, met: true };
      if (off > 1500) break;
    }
    return { list, met: false };
  }

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A positive and a negative charge with their field lines, and a closed surface around a part of the drawing');
  const bag = svg.add('path', { class: 'e area plain', style: 'fill:var(--c);fill-opacity:.16' }), lines = svg.add('path', { class: 'f' }), tips = svg.add('path', { class: 'f solid plain' }), rim = svg.add('path', { class: 'e heavy' });
  const marks = { out: svg.add('path', { class: 'c', style: 'stroke-width:8' }), in: svg.add('path', { class: 'a', style: 'stroke-width:8' }) };
  const balls = charges.map((c) => [svg.add('circle', { r: 16, class: `${c.q > 0 ? 'c' : 'a'} halo` }), svg.add('circle', { r: 11, class: `${c.q > 0 ? 'c' : 'a'} dot` }), svg.add('path', { style: 'stroke:var(--card);stroke-width:2.5' })]);
  const count = { out: 0, in: 0 };
  function draw() {
    const ring = edge();
    svg.set(bag, { d: `M${ring.map((q) => q.map((n) => round(n, 1)).join(' ')).join('L')}Z` });
    svg.set(rim, { d: bag.getAttribute('d') });
    const [plus, minus] = charges, along = Math.atan2(minus.y - plus.y, minus.x - plus.x);
    let d = '', heads = '', out = '', into = '';
    count.out = count.in = 0;
    const show = (list, way) => {
      let pen = false, length = 0, was = inside(...list[0]), arrow = false;
      list.forEach(([x, y], i) => {
        const on = x > -4 && x < W + 4 && y > -4 && y < H + 4, now = inside(x, y);
        if (on) d += `${pen ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`;
        pen = on;
        if (i && now !== was) {
          const [a, b] = list[i - 1], spot = `M${round((a + x) / 2, 1)} ${round((b + y) / 2, 1)}h.1`;
          if (now === (way < 0)) { out += spot; count.out++; } else { into += spot; count.in++; }
        }
        was = now;
        if (i) length += Math.hypot(x - list[i - 1][0], y - list[i - 1][1]);
        if (on && !arrow && length > 34) {
          const [a, b] = list[i - 1], l = Math.hypot(x - a, y - b) || 1, u = way * (x - a) / l, v = way * (y - b) / l;
          heads += `M${round(x + u * 5, 1)} ${round(y + v * 5, 1)}L${round(x - u * 4 - v * 4, 1)} ${round(y - v * 4 + u * 4, 1)}L${round(x - u * 4 + v * 4, 1)} ${round(y - v * 4 - u * 4, 1)}Z`;
          arrow = true;
        }
      });
    };
    // Both charges are equal, so a line that leaves the one at an angle to their axis comes to the other at the same angle: each is drawn once.
    for (let i = 0; i < N; i++) {
      const a = TAU * (i + 0.5) / N, one = trace(plus, along + a, 1);
      show(one.list, 1);
      if (!one.met) show(trace(minus, along + Math.PI - a, -1).list, -1);
    }
    svg.set(lines, { d });
    svg.set(tips, { d: heads });
    svg.set(marks.out, { d: out });
    svg.set(marks.in, { d: into });
    charges.forEach((c, i) => {
      for (const e of balls[i].slice(0, 2)) svg.set(e, { cx: c.x, cy: c.y });
      svg.set(balls[i][2], { d: `M${c.x - 5} ${c.y}h10${c.q > 0 ? `M${c.x} ${c.y - 5}v10` : ''}` });
    });
  }
  /** A charge goes where the finger is, but not onto the surface, where it would be neither in nor out, and not onto the other charge. */
  function put(c, x, y) {
    c.raw = [x, y] = [limit(x, 20, W - 20), limit(y, 20, H - 20)];
    const other = charges.find((o) => o !== c);
    let dx = x - other.x, dy = y - other.y, l = Math.hypot(dx, dy);
    if (l < APART) { if (l < 1) [dx, dy, l] = [0, -1, 1]; [x, y] = [other.x + dx / l * APART, other.y + dy / l * APART]; }
    for (let n = 0; n < 3; n++) {
      let best = null, least = KEEP;
      for (const [a, b] of edge()) { const r = Math.hypot(x - a, y - b); if (r < least) { least = r; best = [a, b]; } }
      if (!best) break;
      const was = inside(x, y), u = best[0] - CX, v = best[1] - CY, r = Math.hypot(u, v), k = (KEEP + 1) * (was ? -1 : 1);
      [x, y] = [best[0] + u / r * k, best[1] + v / r * k];
    }
    if (x < 12 || x > W - 12 || y < 12 || y > H - 12 || Math.hypot(x - other.x, y - other.y) < APART - 2) return; // no room there
    [c.x, c.y] = [x, y];
  }
  /** Another form. A charge that was inside stays inside. */
  const reshape = (n) => {
    const was = charges.map((c) => inside(c.x, c.y));
    shape = n;
    weave();
    charges.forEach((c, i) => {
      let [x, y] = [c.x, c.y];
      for (let k = 0; k < 40 && was[i] && !inside(x, y); k++) [x, y] = [x + (CX + 30 - x) * 0.08, y + (CY - y) * 0.02];
      put(c, x, y);
    });
    changed = true;
  };
  weave();
  stage.drawn(draw);
  const signed = (v) => `${v > 0 ? '+' : ''}${say(v)}`;
  stage.numbers(() => `Charge inside: **${signed(held())} nC** | [e:Flux] out of it: **${signed(Math.round(flux()) || 0)} V m** | Lines: [c:${count.out} out], [a:${count.in} in]`);
  for (const c of charges) {
    const name = c.q > 0 ? 'The positive charge' : 'The negative charge';
    stage.handle({
      at: () => [c.x, c.y], to: (x, y) => put(c, x, y),
      axes: [{ label: `${name}, across`, min: 20, max: W - 20, step: 5, get: () => c.raw[0], set: (v) => put(c, v, c.raw[1]) }, { label: `${name}, down`, min: 20, max: H - 20, step: 5, get: () => c.raw[1], set: (v) => put(c, c.raw[0], v) }],
    });
  }
  stage.choice({ label: 'The shape of the surface', options: ['Ball', 'Lumpy', 'Dented'], get: () => shape, set: (n) => { if (n !== shape) reshape(n); } });
  const [plus, minus] = charges, has = (c) => inside(c.x, c.y);
  return {
    checks: {
      one: () => { changed = false; return !stage.held && has(plus) && !has(minus); },
      form: () => !stage.held && changed && has(plus) && !has(minus),
      both: () => !stage.held && has(plus) && has(minus),
    },
    solve: {
      one: () => { put(plus, 250, 105); stage.update(); },
      form: () => { put(minus, 52, 216); put(plus, 250, 105); reshape(shape === 2 ? 1 : 2); stage.update(); },
      both: () => { put(plus, 250, 105); put(minus, 250, 200); stage.update(); },
    },
    film: { form: async (film) => { await film.set(2, 2); await film.wait(0.6); } },
  };
});
