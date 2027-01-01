// An arch of loose stones with a heavy load on it. The line along which the force runs down to the ground is searched for inside the stones: when there is none, the arch folds at four joints.
visual('things-standing-arch', (stage) => {
  // The inner radius is 128 units, about 4 m; 32 units are 1 m. A weight is an area in square units, as if the load were made of stone too.
  const M = 32, IN = 128, HALF = 75, DEG = TAU / 360, COUNT = 15, EACH = 2 * HALF / COUNT, CX = 180, CY = 268;
  const TONS = 2.4 / (M * M), LOAD = 25 / TONS; // stone of 2.4 t for each cubic meter, an arch 1 m deep, and 25 t on it
  let at = 0, thick = 20;

  const out = () => IN + thick, END = IN * Math.sin(HALF * DEG), XS = Array.from({ length: 61 }, (_, i) => -END + i / 60 * 2 * END);
  /** The highest or lowest value of f between a and b, where it has only one hill. */
  const top = (f, a, b) => { for (let k = 0; k < 30; k++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; if (f(p) < f(q)) a = p; else b = q; } return (a + b) / 2; };
  /**
   * The line of force that stays farthest from both edges of the stones. All lines that carry these weights are y = a + b x + c M(x), with M from the
   * weights alone. room is how far the best one is from the nearer edge: below 0, every line leaves the stones somewhere.
   */
  function search() {
    const R = out(), parts = [[at, LOAD]], n = 90;
    for (let i = 0; i < n; i++) {
      const a = (-HALF + (i + 0.5) * 2 * HALF / n) * DEG;
      parts.push([(2 / 3) * (R ** 3 - IN ** 3) / (R ** 2 - IN ** 2) * Math.sin(a), (R * R - IN * IN) * HALF * DEG / n]);
    }
    const all = parts.reduce((s, p) => s + p[1], 0), moment = XS.map((x) => parts.reduce((s, [u, w]) => s - w * Math.max(0, x - u), 0) / all);
    const low = XS.map((x) => Math.sqrt(IN * IN - x * x)), high = XS.map((x) => Math.sqrt(R * R - x * x));
    const ends = (b, c) => { let up = 1e9, down = -1e9; XS.forEach((x, i) => { const y = c * moment[i] + b * x; up = Math.min(up, high[i] - y); down = Math.max(down, low[i] - y); }); return [up, down]; };
    const room = (b, c) => { const [u, d] = ends(b, c); return (u - d) / 2; };
    const slope = (c) => top((b) => room(b, c), 0, 8), c = top((k) => room(slope(k), k), 0.1, 8), b = slope(c), [u, d] = ends(b, c);
    const y = XS.map((x, i) => (u + d) / 2 + b * x + c * moment[i]);
    return { room: (u - d) / 2, y, low, high, side: all / c, slopes: [y[1] - y[0], y[60] - y[59]].map((v) => v / (XS[1] - XS[0])) };
  }
  let key = '', found = null;
  const now = () => { const k = `${at} ${thick}`; if (k !== key) [key, found] = [k, search()]; return found; };
  const stands = () => now().room >= 0;

  // ---- How it falls: between four joints, where the line touches the edges, the stones turn as three stiff pieces. ----
  const spot = (r, a) => [CX + r * Math.sin(a * DEG), CY - r * Math.cos(a * DEG)];
  function hinges() {
    const { y, low, high } = now(), touch = [];
    // Where the line comes nearest to the outer and to the inner edge, one after the other.
    for (let i = 0; i < 61; i++) {
      const up = high[i] - y[i], down = y[i] - low[i], outer = up < down, v = Math.min(up, down), last = touch.at(-1);
      if (last && last.outer === outer) { if (v < last.v) Object.assign(last, { v, i }); } else touch.push({ outer, v, i });
    }
    while (touch.length > 4) { const k = touch.indexOf(touch.reduce((a, b) => (b.v > a.v ? b : a))); touch.splice(k, 1); for (let i = touch.length - 1; i; i--) if (touch[i].outer === touch[i - 1].outer) touch.splice(touch[i].v > touch[i - 1].v ? i : i - 1, 1); }
    if (touch.length < 4) return null;
    const joints = touch.map(({ outer, i }) => ({ outer, k: limit(Math.round((Math.atan2(XS[i], y[i]) / DEG + HALF) / EACH), 0, COUNT) }));
    for (let i = 1; i < 4; i++) if (joints[i].k <= joints[i - 1].k) joints[i].k = Math.min(COUNT, joints[i - 1].k + 1);
    return joints.map(({ outer, k }) => ({ k, outer, p: spot(outer ? out() : IN, -HALF + k * EACH) }));
  }
  /** The stiff moves of the pieces, each { from, turn, by } : turn around a point, and where that point goes. */
  function fall() {
    const h = hinges();
    if (!h) return null;
    const turn = (p, c, a) => { const [x, y] = [p[0] - c[0], p[1] - c[1]]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
    const far = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), angle = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]);
    const [A, B, C, D] = h.map((x) => x.p), size = limit(5 - now().room * 0.8, 5, 9) * DEG, tries = [size, -size].map((a) => {
      const b = turn(B, A, a), l = far(b, D), r1 = far(B, C), r2 = far(C, D), u = (l * l + r1 * r1 - r2 * r2) / (2 * l), v = Math.sqrt(Math.max(0, r1 * r1 - u * u)), [ux, uy] = [(D[0] - b[0]) / l, (D[1] - b[1]) / l];
      const c = [1, -1].map((s) => [b[0] + ux * u - uy * v * s, b[1] + uy * u + ux * v * s]).sort((p, q) => far(p, C) - far(q, C))[0];
      return [{ from: A, to: A, a }, { from: B, to: b, a: angle(b, c) - angle(B, C) }, { from: C, to: c, a: angle(c, D) - angle(C, D) }];
    });
    const k = (at2) => Math.atan2(at2, Math.sqrt(out() ** 2 - at2 ** 2)) / DEG, piece = h.filter((x) => -HALF + x.k * EACH <= k(at)).length - 1;
    // A joint turns on the edge that the line touches, and opens at the other one. That says which of the two ways is the fall.
    const opens = (m) => h.reduce((s, x, i) => s + (x.outer ? -1 : 1) * ((m[i]?.a ?? 0) - (m[i - 1]?.a ?? 0)), 0);
    return { h, piece, moves: opens(tries[0]) > opens(tries[1]) ? tries[0] : tries[1] };
  }
  const way = (m) => (m ? `translate(${round(m.to[0] - m.from[0])} ${round(m.to[1] - m.from[1])}) rotate(${round(m.a / DEG)} ${round(m.from[0])} ${round(m.from[1])})` : null);

  const svg = stage.svg(360, 300, 'An arch of fifteen loose stones between two blocks, with a heavy load on top and the line of force through the stones');
  const ground = [-1, 1].map(() => svg.add('path', { class: 'd area' }));
  svg.add('path', { d: 'M6 292H354', class: 'f bold' });
  const stones = Array.from({ length: COUNT }, () => svg.add('path', { class: 'f area' }));
  const load = svg.group(), crate = load.add('path', { d: 'M-26 -44h52v34h-52ZM-26 -44l52 34M26 -44l-52 34', class: 'b area' });
  load.add('path', { d: 'M-20 -10L0 0L20 -10Z', class: 'b solid' });
  load.add('rect', { x: -20, y: -36, width: 40, height: 18, rx: 4, class: 'plain', style: 'fill:var(--card);stroke:none' });
  load.add('text', { x: 0, y: -22, class: 'b strong middle' }, '25 t');
  const grips = [load.add('circle', { cx: 0, cy: -58, r: 14, class: 'b halo' }), load.add('circle', { cx: 0, cy: -58, r: 8, class: 'b grip' })];
  const line = svg.add('path', { class: 'c heavy' }), dots = Array.from({ length: 4 }, () => svg.add('circle', { r: 5, class: 'c dot' }));
  const feet = [0, 1].map(() => svg.arrow('c heavy')), says = svg.add('text', { x: CX, y: 222, class: 'strong middle' }), side = svg.add('text', { x: CX, y: 242, class: 'middle' });

  function draw() {
    const R = out(), { y, slopes } = now(), down = stands() ? null : fall();
    [-1, 1].forEach((s, i) => {
      const a = spot(IN - 4, s * HALF), b = spot(R + 5, s * HALF);
      svg.set(ground[i], { d: `M${a.join(' ')}L${b.join(' ')}L${CX + s * 174} ${b[1]}V292H${a[0]}Z` });
    });
    stones.forEach((e, i) => {
      const a = -HALF + i * EACH, b = a + EACH, p = [spot(IN, a), spot(R, a), spot(R, b), spot(IN, b)].map((q) => q.map((v) => round(v, 1)).join(' '));
      const piece = down ? down.h.filter((x) => x.k <= i).length - 1 : -1;
      svg.set(e, { d: `M${p[0]}L${p[1]}A${R} ${R} 0 0 1 ${p[2]}L${p[3]}A${IN} ${IN} 0 0 0 ${p[0]}Z`, transform: way(down?.moves[piece]), class: i === (COUNT - 1) / 2 ? 'e area' : 'f area' });
    });
    const sit = `translate(${round(CX + at)} ${round(CY - Math.sqrt(R * R - at * at))})`, m = way(down?.moves[down.piece]);
    svg.set(load.root, { transform: m ? `${m} ${sit}` : sit });
    svg.set(line, { d: XS.map((x, i) => `${i ? 'L' : 'M'}${round(CX + x, 1)} ${round(CY - y[i], 1)}`).filter((_, i) => i % 2 === 0).join('') });
    svg.show(line, !down);
    dots.forEach((e, i) => { svg.show(e, !!down); if (down) { const q = i < 3 ? down.moves[i].to : down.h[3].p; svg.set(e, { cx: q[0], cy: q[1] }); } });
    feet.forEach((a, i) => {
      if (down) { a.show(false); return; }
      const k = i ? 60 : 0, l = Math.hypot(1, slopes[i]), s = i ? 1 : -1, x = CX + XS[k], h = CY - y[k];
      a.to(x, h, x + s * 30 / l, h + s * -slopes[i] * 30 / l, 12);
    });
    svg.set(says, {}, down ? 'The arch folds' : 'The arch stands');
    svg.set(side, {}, down ? 'at four joints' : 'the line stays in the stones');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const s = now();
    return `Stones ${say(thick / M, 2)} m thick | ${stands() ? `[c:Push] to each side: ${say(snap(s.side * TONS, 1), 0)} t` : 'No [c:line of force] fits inside them'}`;
  });
  const move = (v) => { at = limit(snap(v, 2), -100, 100); };
  stage.handle({
    at: () => [CX + at, CY - Math.sqrt(out() ** 2 - at ** 2) - 58], way: 'sideways', to: (x) => move(x - CX),
    axes: [{ label: 'Place of the load', min: -100, max: 100, step: 2, get: () => at, set: move, say: (v) => (v ? `${say(Math.abs(v) / M, 1)} m ${v < 0 ? 'left' : 'right'} of the middle` : 'in the middle') }],
  });
  stage.slider({ label: 'Thickness of the stones', min: 14, max: 36, step: 1, get: () => thick, set: (v) => { thick = v; }, say: (v) => `${say(v / M, 2)} m` });
  const put = (x, t) => () => { at = x; thick = t; stage.update(); };
  return {
    checks: { leave: () => !stands() && thick >= 18, thick: () => stands() && Math.abs(at) >= 54, thin: () => stands() && thick <= 17 },
    solve: { leave: put(64, 20), thick: put(64, 28), thin: put(0, 17) },
  };
});
