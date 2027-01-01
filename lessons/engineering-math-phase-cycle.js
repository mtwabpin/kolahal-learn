// A swing that keeps itself going (van der Pol): small swings are pushed, large ones are braked. Wherever the finger puts the drop, its path ends on the same ring,
// and below, its curve over time becomes the same beat. The paths before stay in gray, so the ring draws itself.
visual('engineering-math-phase-cycle', (stage) => {
  const W = 360, H = 316, CX = 180, CY = 103, UX = 52, UY = 19, TALL = 206, L = 12, R = 348, SY = 262, SU = 14, LONG = 30, STEP = 0.02;
  let mu = 1, x0 = 2.9, y0 = 3.2, done = false;

  // ---- The numbers ----
  const rate = (x, v) => [v, mu * (1 - x * x) * v - x];
  /** Runge and Kutta with steps of 0.02. Half of that gives the same ring to four digits: for μ = 1 it is 2.009 wide to each side and a round takes 6.663. */
  function step([x, y], h = STEP) {
    const a = rate(x, y), b = rate(x + h / 2 * a[0], y + h / 2 * a[1]), c = rate(x + h / 2 * b[0], y + h / 2 * b[1]), d = rate(x + h * c[0], y + h * c[1]);
    return [x + h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), y + h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1])];
  }
  const ring = new Map();
  /** The ring for this μ: { time of a round, list of its points }. */
  function cycle() {
    if (ring.has(mu)) return ring.get(mu);
    let p = [2, 0];
    for (let i = 0; i < 100 / STEP; i++) p = step(p);
    const marks = [], list = [];
    for (let i = 0; marks.length < 2; i++) { const n = step(p); if (p[1] > 0 && n[1] <= 0) marks.push((i + p[1] / (p[1] - n[1])) * STEP); if (marks.length === 1) list.push(n); p = n; }
    ring.set(mu, { time: marks[1] - marks[0], list });
    return ring.get(mu);
  }
  const still = () => x0 === 0 && y0 === 0;
  const way = () => { const list = [[x0, y0]]; while (list.length <= LONG / STEP) list.push(step(list.at(-1))); return list; };
  /** Where the start is: -1 inside the ring, 1 outside. It is seen from the middle, along the same line. */
  function side() {
    const a = Math.atan2(y0, x0);
    let best = 9, far = 0;
    for (const [x, y] of cycle().list) { const d = Math.abs(Math.atan2(y, x) - a), e = Math.min(d, TAU - d); if (e < best) [best, far] = [e, Math.hypot(x, y)]; }
    return Math.hypot(x0, y0) < far * 0.9 ? -1 : Math.hypot(x0, y0) > far * 1.1 ? 1 : 0;
  }
  function put(x, y, near) { [x0, y0] = [limit(x, -3, 3), limit(y, -3.2, 3.2)]; if (Math.hypot(x0, y0 * UY / UX) < near) [x0, y0] = [0, 0]; }

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'Above, the phase plane with the path of a drop. Below, its place over time');
  const cut = svg.add('clipPath', { id: 'cycle-plane' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: TALL, rx: 10 }));
  const plane = svg.group({ 'clip-path': 'url(#cycle-plane)' });
  plane.add('rect', { x: 0, y: 0, width: W, height: TALL, rx: 10, class: 'f area plain', style: 'fill-opacity:.08' });
  plane.add('rect', { x: CX - UX, y: 0, width: 2 * UX, height: TALL, class: 'd area plain', style: 'fill-opacity:.16' });
  plane.add('path', { d: `M0 ${CY}H${W}M${CX} 0V${TALL}`, class: 'axis' });
  const arrows = plane.add('path', { class: 'f', style: 'stroke-opacity:.6;stroke-width:1.5' });
  plane.add('text', { x: CX, y: TALL - 8, class: 'middle' }, 'pushed on');
  for (const s of [-1, 1]) plane.add('text', { x: CX + s * 116, y: TALL - 8, class: 'middle' }, 'braked');
  for (const v of [-2, 2]) plane.add('text', { x: CX + v * UX + (v < 0 ? -5 : 5), y: CY + 16, class: v < 0 ? 'end' : '' }, say(v));
  svg.add('text', { x: W - 8, y: CY - 7, class: 'end' }, 'x');
  svg.add('text', { x: CX + 7, y: 15 }, 'speed x′');
  const gone = [0, 1, 2].map(() => plane.add('path', { class: 'f', style: 'stroke-opacity:.9' }));
  const track = plane.add('path', { class: 'a bold' });
  svg.add('path', { d: `M${L} ${SY}H${R}M${L} ${SY - 46}V${SY + 46}`, class: 'axis' });
  svg.add('path', { d: [-2, 2].map((v) => `M${L} ${SY - v * SU}H${R}`).join(''), class: 'grid' });
  svg.add('text', { x: R, y: SY + 52, class: 'end' }, 'x over time →');
  const beat = svg.add('path', { class: 'a bold' });
  const ball = plane.add('circle', { r: 6, class: 'a dot' }), dot = svg.add('circle', { r: 5, class: 'a dot' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  let before = '', list = [], inPlane = [], inTime = [], n = 0, field = -1;
  const whole = () => list.length - 1;
  const run = stage.motion((s) => {
    n = Math.min(whole(), n + s * 6.5 / STEP);
    if (n >= whole()) { run.rest(); done = true; stage.update(); } else draw();
  }, { go: false });
  function draw() {
    if (field !== mu) {
      field = mu;
      let d = '';
      for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) {
        const x = i * 0.8, y = j * 2, [u, v] = rate(x, y), l = Math.hypot(u * UX, v * UY);
        if (l < 1) continue;
        const ux = u * UX / l, uy = -v * UY / l, tx = CX + x * UX + ux * 7, ty = CY - y * UY + uy * 7;
        d += `M${(tx - ux * 14).toFixed(1)} ${(ty - uy * 14).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}M${(tx - ux * 4 - uy * 3).toFixed(1)} ${(ty - uy * 4 + ux * 3).toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}L${(tx - ux * 4 + uy * 3).toFixed(1)} ${(ty - uy * 4 - ux * 3).toFixed(1)}`;
      }
      svg.set(arrows, { d });
    }
    const now = [mu, x0, y0].join();
    if (now !== before) {
      // What is gone stays in gray, three paths at most, and none of another μ. While a finger still pulls, nothing is kept.
      if (before && !fresh) { if (before.split(',')[0] !== String(mu)) gone.forEach((g) => svg.set(g, { d: '' })); else { plane.root.insertBefore(gone[0], gone[2].nextSibling); gone.push(gone.shift()); svg.set(gone[2], { d: inPlane.join('') }); } }
      fresh = stage.held;
      list = way();
      const some = list.filter((_, i) => i % 3 === 0);
      inPlane = some.map(([x, y], i) => `${i ? 'L' : 'M'}${(CX + x * UX).toFixed(1)} ${(CY - y * UY).toFixed(1)}`);
      inTime = some.map(([x], i) => `${i ? 'L' : 'M'}${(L + i * 3 * STEP / LONG * (R - L)).toFixed(1)} ${(SY - x * SU).toFixed(1)}`);
      before = now;
      n = stage.calm ? whole() : 0;
      done = stage.calm;
      if (!stage.calm) run?.go();
    }
    if (!stage.held) fresh = false;
    const k = Math.floor(n / 3) + 1, [x, y] = list[Math.floor(n)];
    svg.set(track, { d: inPlane.slice(0, k).join('') });
    svg.set(beat, { d: inTime.slice(0, k).join('') });
    svg.set(ball, { cx: CX + x * UX, cy: CY - y * UY });
    svg.set(dot, { cx: L + n * STEP / LONG * (R - L), cy: SY - x * SU });
    for (const e of [halo, grip]) svg.set(e, { cx: CX + x0 * UX, cy: CY - y0 * UY });
  }
  let fresh = false;
  stage.drawn(draw);
  stage.numbers(() => (still() ? 'at rest in the middle | x = 0' : `starts ${side() < 0 ? 'inside the ring' : side() > 0 ? 'outside the ring' : 'close to the ring'} | swings to ±${say(Math.max(...cycle().list.map((p) => p[0])), 2)} | a round takes ${say(cycle().time, 1)}`));
  stage.handle({
    at: () => [CX + x0 * UX, CY - y0 * UY], to: (x, y) => put((x - CX) / UX, (CY - y) / UY, 0.2),
    axes: [
      { label: 'The start, x', min: -3, max: 3, step: 0.1, get: () => x0, set: (v) => put(v, y0, 0.03) },
      { label: 'The start, speed', min: -3.2, max: 3.2, step: 0.1, get: () => y0, set: (v) => put(x0, v, 0.03) },
    ],
  });
  stage.slider({ letter: 'μ', label: 'how strongly it is pushed and braked', color: 'd', min: 0.2, max: 2.5, step: 0.1, get: () => mu, set: (v) => { mu = round(v, 1); }, say: (v) => say(v) });
  const ran = () => !stage.held && done;
  const go = (x, y, m) => () => { [x0, y0] = [x, y]; if (m) mu = m; stage.update(); };
  return {
    checks: { inside: () => ran() && !still() && side() < 0, rest: () => !stage.held && still(), slow: () => ran() && !still() && cycle().time >= 7.9 },
    solve: { inside: go(0.3, 0.3), rest: go(0, 0), slow: go(-1, 1, 2.5) },
  };
});
