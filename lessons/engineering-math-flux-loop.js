// A field without a swirl, but with two holes: the magnetic field of two wires. A finger bends a closed loop, and the sum around it changes only when the loop passes over a wire.
visual('engineering-math-flux-loop', (stage) => {
  const W = 360, H = 286, CX = 180, CY = 143, U = 52, MX = 3, MY = 2.3, APART = 1.16, N = 160; // 52 units are 1 m
  const WIRES = [{ x: -1.2, y: 0, amps: 3 }, { x: 1.2, y: 0, amps: -1 }]; // plus: the current comes toward the eye
  let bends = [[-2.4, -1.5], [2.4, -1.5], [2.4, 1.5], [-2.4, 1.5]];

  // ---- The numbers ----
  /** The loop: a smooth curve through the four points and back to the first (Catmull-Rom). */
  function loop() {
    const out = [];
    for (let k = 0; k <= N; k++) {
      const i = Math.floor(k / N * 4) % 4, t = k / N * 4 - Math.floor(k / N * 4), g = [3, 0, 1, 2].map((d) => bends[(i + d) % 4]);
      out.push([0, 1].map((c) => 0.5 * (2 * g[1][c] + (g[2][c] - g[0][c]) * t + (2 * g[0][c] - 5 * g[1][c] + 4 * g[2][c] - g[3][c]) * t * t + (3 * g[1][c] - g[0][c] - 3 * g[2][c] + g[3][c]) * t ** 3)));
    }
    return out;
  }
  /** H in A/m: around each wire, I / (2πr). */
  const field = (x, y) => WIRES.reduce(([a, b], w) => { const dx = x - w.x, dy = y - w.y, k = w.amps / TAU / Math.max(1e-6, dx * dx + dy * dy); return [a - k * dy, b + k * dx]; }, [0, 0]);
  /** The share of each short piece. Along it, the field of a wire adds its current times the angle that the piece takes, seen from the wire, as a part of a full turn. */
  const shares = (list) => list.slice(1).map((p, i) => WIRES.reduce((sum, w) => { const [a, b, c, d] = [list[i][0] - w.x, list[i][1] - w.y, p[0] - w.x, p[1] - w.y]; return sum + w.amps * Math.atan2(a * d - b * c, a * c + b * d) / TAU; }, 0));
  const around = (list = loop()) => round(shares(list).reduce((a, b) => a + b, 0), 6);
  // A point stays off the other points, and off a wire with its number.
  const put = (i, x, y) => { const p = [limit(x, -MX, MX), limit(y, -MY, MY)]; if (WIRES.every((w) => Math.abs(p[0] - w.x) > 0.52 || p[1] > 0.42 || p[1] < -0.85) && bends.every((o, k) => k === i || Math.hypot(o[0] - p[0], o[1] - p[1]) >= APART)) bends = bends.map((b, k) => (k === i ? p : b)); };

  // ---- The drawing ----
  const at = ([x, y]) => [CX + x * U, CY - y * U], dot = (p) => at(p).map((n) => n.toFixed(1)).join(' ');
  const svg = stage.svg(W, H, 'Field arrows around two wires, and a closed loop that can be bent at four points');
  svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 12, class: 'f area plain', style: 'fill-opacity:.08' });
  let d = '';
  for (let i = -5; i <= 5; i++) for (let j = -4; j <= 4; j++) {
    const x = i * 0.6, y = j * 0.6, [a, b] = field(x, y), v = Math.hypot(a, b);
    if (WIRES.some((w) => Math.hypot(x - w.x, y - w.y) < 0.35)) continue;
    const l = limit(6 + v * 26, 8, 25), [ux, uy] = [a / v, -b / v], [mx, my] = at([x, y]), [tx, ty] = [mx + ux * l / 2, my + uy * l / 2];
    d += `M${(mx - ux * l / 2).toFixed(1)} ${(my - uy * l / 2).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}M${(tx - ux * 5 - uy * 3.5).toFixed(1)} ${(ty - uy * 5 + ux * 3.5).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(tx - ux * 5 + uy * 3.5).toFixed(1)} ${(ty - uy * 5 - ux * 3.5).toFixed(1)}`;
  }
  svg.add('path', { d, class: 'a', style: 'stroke-width:1.5;stroke-opacity:.7' });
  const helps = svg.add('path', { class: 'd', style: 'stroke-width:5' }), hinders = svg.add('path', { class: 'c', style: 'stroke-width:5' }), heads = svg.add('path', { style: 'fill:var(--text);stroke:var(--card)' });
  for (const w of WIRES) {
    const [x, y] = at([w.x, w.y]);
    svg.add('circle', { cx: x, cy: y, r: 10, style: 'fill:var(--card);stroke:var(--text);stroke-width:2' });
    if (w.amps > 0) svg.add('circle', { cx: x, cy: y, r: 3, style: 'fill:var(--text);stroke:none' }); else svg.add('path', { d: `M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10`, style: 'stroke:var(--text);stroke-width:2' });
    svg.add('text', { x, y: y + 27, class: 'strong middle' }, `${Math.abs(w.amps)} A`);
  }
  const grips = bends.map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  function draw() {
    const list = loop(), two = ['', ''];
    shares(list).forEach((v, k) => { two[v >= 0 ? 0 : 1] += `M${dot(list[k])}L${dot(list[k + 1])}`; });
    svg.set(helps, { d: two[0] });
    svg.set(hinders, { d: two[1] });
    let tips = '';
    for (const k of [20, 60, 100, 140]) {
      const [x, y] = at(list[k]), [ox, oy] = at(list[k - 1]), l = Math.hypot(x - ox, y - oy) || 1, u = (x - ox) / l, v = (y - oy) / l;
      tips += `M${(x + u * 9).toFixed(1)} ${(y + v * 9).toFixed(1)}L${(x - u * 6 - v * 8).toFixed(1)} ${(y - v * 6 + u * 8).toFixed(1)}L${(x - u * 6 + v * 8).toFixed(1)} ${(y - v * 6 - u * 8).toFixed(1)}Z`;
    }
    svg.set(heads, { d: tips });
    bends.forEach((b, i) => { const [x, y] = at(b); for (const e of grips[i]) svg.set(e, { cx: x, cy: y }); });
  }
  stage.drawn(draw);
  stage.numbers(() => `**Around the loop** ${is(around())} A`);
  bends.forEach((_, i) => stage.handle({
    at: () => at(bends[i]), to: (x, y) => put(i, (x - CX) / U, (CY - y) / U),
    axes: ['x', 'y'].map((name, c) => ({ label: `Point ${i + 1}, ${name}`, min: c ? -MY : -MX, max: c ? MY : MX, step: 0.05, get: () => bends[i][c], set: (v) => { const p = [...bends[i]]; p[c] = v; put(i, ...p); }, say: () => `around the loop ${say(around())} amperes` })),
  }));
  const FIRST = bends, go = (...list) => () => { bends = list; stage.update(); }, near = (v) => () => !stage.held && Math.abs(around() - v) < 1e-3;
  stage.buttons([['Back to the start', () => { bends = FIRST; }]]);
  return {
    checks: { three: near(3), minus: near(-1), none: near(0), eight: () => near(4)() || near(-4)() },
    solve: {
      three: go([-2.4, -1.5], [0, -1.5], [0, 1.5], [-2.4, 1.5]), minus: go([0, -1.5], [2.4, -1.5], [2.4, 1.5], [0, 1.5]),
      none: go([-1.5, -2.1], [1.5, -2.1], [1.5, -0.9], [-1.5, -0.9]), eight: go([-1.6, -2.2], [1.3, 2.2], [2.4, -1.5], [-2.4, 1.5]),
    },
  };
});
