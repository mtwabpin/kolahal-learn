// A paper plane goes from one way of lying to another. Each of three angles in equal steps, or all in one turn: a track on a ball shows where the nose goes.
visual('programming-turning-halfway', (stage) => {
  const W = 360, H = 262, CX = 180, CY = 132, R = 108, FROM = 45, LONG = 74;
  const dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => a.map((v) => v / Math.hypot(...a));
  const EYE = unit([0.15, 1, 0.5]), SIDE = unit(cross([0, 0, 1], EYE)), UP = cross(EYE, SIDE);
  const see = (p) => [CX + dot(p, SIDE), CY - dot(p, UP)], text = (p) => see(p).map((v) => v.toFixed(1)).join(' ');
  let goal = 80, way = 0, one = 0; // goal: how far the nose is tipped up from the level, past 90 it leans over to the other side

  // ---- The numbers ----
  const times = (a, b) => a.map((row) => [0, 1, 2].map((k) => row.reduce((t, v, i) => t + v * b[i][k], 0))), put = (m, p) => m.map((row) => dot(row, p));
  const cs = (g) => [Math.cos(g * TAU / 360), Math.sin(g * TAU / 360)];
  const lie = (h, p, r) => { const [a, b] = cs(h), [c, d] = cs(p), [e, f] = cs(r); return times([[a, -b, 0], [b, a, 0], [0, 0, 1]], times([[c, 0, -d], [0, 1, 0], [d, 0, c]], [[1, 0, 0], [0, e, -f], [0, f, e]])); };
  /** The three angles of the goal, as a program gets them: the nose at most 90° up, and the rest in heading and roll. */
  const three = () => (goal > 90 ? [180, 180 - goal, 180] : [0, goal, 0]);
  const mixed = (t) => { const [h, p, r] = three(); return lie(h * t, FROM + (p - FROM) * t, r * t); };
  const single = (t) => lie(0, FROM + (goal - FROM) * t, 0); // here the one turn is about the line through the wings
  const now = (t) => (one ? single(t) : mixed(t));
  /** How much is turned on a way in all, in degrees. */
  const turned = (f) => { let sum = 0; for (let k = 0; k < 180; k++) { const a = f(k / 180), b = f((k + 1) / 180), trace = a.reduce((t, row, i) => t + dot(row, b[i]), 0); sum += Math.acos(limit((trace - 1) / 2, -1, 1)) * 360 / TAU; } return sum; };

  const svg = stage.svg(W, H, 'A ball with a paper plane in its middle, and the track of its nose from a start to a goal');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f area', style: 'fill-opacity:.1' });
  const ring = (f) => { let d = '', pen = false; for (let k = 0; k <= 72; k++) { const p = f(k * 5), on = dot(p, EYE) >= 0; if (on) d += `${pen ? 'L' : 'M'}${text(p)}`; pen = on; } return d; };
  svg.add('path', { class: 'grid', d: ring((g) => { const [c, s] = cs(g); return [c * R, s * R, 0]; }) + ring((g) => { const [c, s] = cs(g); return [c * R * 0.7071, s * R * 0.7071, R * 0.7071]; }) });
  const other = svg.add('path', { class: 'f dashed bold' }), track = svg.add('path', { class: 'a heavy' });
  const plane = Array.from({ length: 3 }, () => svg.add('path', { style: 'stroke:var(--card)' }));
  const P = { n: [1, 0, 0.02], l: [-0.75, 0.62, 0.12], r: [-0.75, -0.62, 0.12], k: [-0.75, 0, -0.3], m: [-0.75, 0, 0.06] };
  const line = svg.add('line', { class: 'e dashed' }), first = svg.add('circle', { r: 6, class: 'b dot' }), runner = svg.add('circle', { r: 6, class: 'e dot' });
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  const nose = (m) => put(m, [R, 0, 0]), [sx, sy] = see(nose(lie(0, FROM, 0)));
  svg.set(first, { cx: sx, cy: sy });
  svg.add('text', { x: sx - 14, y: sy, class: 'b strong end' }, 'start');
  const goalName = svg.add('text', { class: 'd strong' }, 'goal');

  stage.drawn(() => {
    const path = (f) => `M${Array.from({ length: 49 }, (_, k) => text(nose(f(k / 48)))).join('L')}`;
    svg.set(track, { d: path(one ? single : mixed) });
    svg.set(other, { d: path(one ? mixed : single) });
    const m = now(way);
    ['nlm', 'nrm', 'nkm'].map((names) => { const f = [...names].map((k) => put(m, P[k].map((v) => v * LONG))), n = unit(cross(f[1].map((v, i) => v - f[0][i]), f[2].map((v, i) => v - f[0][i]))); return { f, c: names === 'nkm' ? 'f' : 'e', light: Math.abs(dot(n, EYE)), deep: f.reduce((t, p) => t + dot(p, EYE), 0) }; })
      .sort((a, b) => a.deep - b.deep).forEach((q, i) => svg.set(plane[i], { d: `M${q.f.map(text).join('L')}Z`, class: `${q.c} solid`, style: `stroke:var(--card);fill-opacity:${round(0.55 + 0.45 * q.light, 2)}` }));
    const [nx, ny] = see(nose(m)), [tx, ty] = see(put(m, [LONG, 0, 0])), [gx, gy] = see(nose(lie(0, goal, 0)));
    svg.set(line, { x1: tx, y1: ty, x2: nx, y2: ny });
    svg.set(runner, { cx: nx, cy: ny });
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
    const [c] = cs(goal);
    svg.set(goalName, { x: gx + (c < -0.1 ? 18 : 0), y: gy - (c < -0.1 ? 8 : 20), class: `d strong ${c < -0.1 ? '' : 'middle'}` });
  });
  stage.handle({
    at: () => see(nose(lie(0, goal, 0))),
    to: (x, y) => { let best = Infinity, to = goal; for (let p = 70; p <= 160; p += 5) { const [a, b] = see(nose(lie(0, p, 0))), d = Math.hypot(a - x, b - y); if (d < best) [best, to] = [d, p]; } goal = to; },
    axes: [{ label: 'The goal: how far the nose is tipped', min: 70, max: 160, step: 5, get: () => goal, set: (v) => { goal = v; }, say: (v) => `${v}°` }],
  });
  stage.slider({ label: 'Along the way', color: 'e', min: 0, max: 1, step: 0.05, get: () => way, set: (v) => { way = v; }, say: (v) => `${Math.round(v * 100)}%` });
  stage.choice({ label: 'How to go', options: ['Three angles', 'One turn'], get: () => one, set: (v) => { one = v; } });
  stage.numbers(() => { const [h, p, r] = three(); return `[d:Goal: heading ${h}°, nose ${p}°, roll ${r}°] | Turned in all: **${Math.round(turned(one ? single : mixed))}°**`; });
  const near = () => !stage.held && goal >= 130 && goal <= 140 && Math.abs(way - 0.5) < 0.03;
  return {
    checks: { over: () => !stage.held && goal >= 130 && goal <= 140, mixed: () => near() && !one, single: () => near() && one === 1 },
    solve: { over: () => { goal = 135; stage.update(); }, mixed: () => { if (goal < 130 || goal > 140) goal = 135; one = 0; way = 0.5; stage.update(); }, single: () => { if (goal < 130 || goal > 140) goal = 135; one = 1; way = 0.5; stage.update(); } },
  };
});
