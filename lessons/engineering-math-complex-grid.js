// Two planes side by side: z on the left, and w = f(z) on the right, with the grid of the left one as the function bends it. A finger carries z with a level and an
// upright line through it, and the images of both go along on the right.
visual('engineering-math-complex-grid', (stage) => {
  const S = 168, TOP = 24, LX = 4, RX = 188, MID = S / 2;
  // How much of each plane is seen, from the middle to the edge, and where z may go.
  const KINDS = [
    { f: (x, y) => [x * x - y * y, 2 * x * y], z: 2.4, w: 5, start: [1.3, 0.7], keep: (x, y) => { const k = Math.min(1, 2.2 / (Math.hypot(x, y) || 1)); return [x * k, y * k]; } },
    { f: (x, y) => [Math.exp(x) * Math.cos(y), Math.exp(x) * Math.sin(y)], z: 3.8, w: 3.5, start: [0.5, 1], keep: (x, y) => [limit(x, -3.4, 1.2), limit(y, -3.4, 3.4)] },
    { f: (x, y) => { const q = Math.max(1e-9, x * x + y * y); return [x / q, -y / q]; }, z: 2.4, w: 2.4, start: [1.2, 0.8], keep: (x, y) => { const l = Math.hypot(x, y) || 1e-6, k = limit(l, 0.5, 2.3) / l; return [x * k, y * k]; } },
  ];
  let which = 0, z = [...KINDS[0].start], seen = new Set();
  const kind = () => KINDS[which], now = () => kind().f(...z);
  const L = ([x, y]) => [LX + MID + x / kind().z * MID, TOP + MID - y / kind().z * MID], R = ([x, y]) => [RX + MID + x / kind().w * MID, TOP + MID - y / kind().w * MID];

  const svg = stage.svg(360, 198, 'On the left a plane with a point z, on the right the plane with its image w and the bent grid');
  const planes = [LX, RX].map((x, i) => {
    const id = `complexgrid${i}`, cut = svg.add('clipPath', { id });
    cut.append(svg.add('rect', { x, y: TOP, width: S, height: S, rx: 10 }));
    svg.add('rect', { x, y: TOP, width: S, height: S, rx: 10, class: 'f area plain', style: 'fill-opacity:.1' });
    svg.add('text', { x: x + MID, y: 15, class: 'strong middle' }, i ? 'w' : 'z');
    const g = svg.group({ 'clip-path': `url(#${id})` });
    g.add('path', { d: `M${x} ${TOP + MID}H${x + S}M${x + MID} ${TOP}V${TOP + S}`, class: 'axis', style: 'stroke-opacity:.5' });
    return { level: g.add('path', { class: 'a', style: 'stroke-width:1;stroke-opacity:.5' }), upright: g.add('path', { class: 'b', style: 'stroke-width:1;stroke-opacity:.5' }), a: g.add('path', { class: 'a heavy' }), b: g.add('path', { class: 'b heavy' }) };
  });
  const goal = svg.add('circle', { r: 11, class: 'd bold dashed' }), goalName = svg.add('text', { class: 'd strong middle' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), dot = svg.add('circle', { r: 6.5, class: 'e dot' });
  const AIMS = [-4, -1, null];
  /** A line through the left plane as a path on one of the sides. [fixed] is its height, or its place for an upright one. */
  const path = (to, upright, fixed) => {
    let d = '', pen = 'M';
    const far = kind().z;
    for (let i = 0; i <= 120; i++) {
      const v = -far + 2 * far * i / 120, p = upright ? [fixed, v] : [v, fixed], q = to === L ? L(p) : R(kind().f(...p));
      if (Math.abs(q[0]) > 3000 || Math.abs(q[1]) > 3000) { pen = 'M'; continue; }
      d += `${pen}${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
      pen = 'L';
    }
    return d;
  };
  let drawn = -1;
  stage.drawn(() => {
    if (drawn !== which) {
      drawn = which;
      const step = which === 1 ? 0.8 : 0.5, lines = Array.from({ length: 9 }, (_, i) => (i - 4) * step);
      planes.forEach((p, i) => { for (const [k, up] of [['level', false], ['upright', true]]) svg.set(p[k], { d: lines.map((v) => path(i ? R : L, up, v === 0 && which === 2 ? 0.001 : v)).join('') }); });
    }
    planes.forEach((p, i) => { svg.set(p.a, { d: path(i ? R : L, false, z[1]) }); svg.set(p.b, { d: path(i ? R : L, true, z[0]) }); });
    const [x, y] = L(z), [u, v] = R(now()), aim = AIMS[which];
    for (const g of [halo, grip]) svg.set(g, { cx: x, cy: y });
    svg.set(dot, { cx: u, cy: v });
    for (const g of [goal, goalName]) svg.show(g, aim !== null);
    if (aim !== null) { const [gx, gy] = R([aim, 0]); svg.set(goal, { cx: gx, cy: gy }); svg.set(goalName, { x: gx + (which ? -17 : 20), y: gy + 26 }, say(aim)); }
  });
  const word = ([x, y]) => `${say(x, 1)} ${y < -0.049 ? '−' : '+'} ${say(Math.abs(round(y, 1)), 1)}i`;
  stage.numbers(() => `[e:z] ≈ ${word(z)} | [e:w] ≈ ${word(now())}`);
  const aimed = () => { const [u, v] = now(); return AIMS[which] !== null && Math.hypot(u - AIMS[which], v) < (which ? 0.16 : 0.4); };
  const put = (x, y) => {
    z = kind().keep(x, y); const g = which ? [0, Math.PI] : [0, 2]; // close to a place that is looked for, z goes right onto it
    if (which < 2 && Math.hypot(z[0], Math.abs(z[1]) - g[1]) < (which ? 0.4 : 0.3)) z = [0, z[1] < 0 ? -g[1] : g[1]];
    if (!which && aimed()) seen.add(z[1] > 0 ? 'up' : 'down'); };
  const choose = (i) => { if (i !== which) { which = i; z = [...KINDS[i].start]; } };
  stage.choice({ label: 'The function', options: ['$w = z^2$', '$w = e^z$', '$w = \\frac{1}{z}$'], get: () => which, set: choose });
  stage.handle({ at: () => L(z), to: (x, y) => put((x - LX - MID) / MID * kind().z, (TOP + MID - y) / MID * kind().z), axes: ['to the right', 'up'].map((name, i) => ({
    label: `z, ${name}`, min: -3.4, max: 3.4, step: 0.1, get: () => z[i], set: (v) => put(...(i ? [z[0], v] : [v, z[1]])), say: () => `z is ${word(z)}, w is ${word(now())}` })) });
  const go = (i, ...at) => () => { choose(i); for (const [x, y] of at) put(x, y); stage.update(); }, film = (i, x, y) => async (f) => { if (which !== i) await f.set(0, i); await f.set(1, x, y); await f.wait(0.4); };
  return {
    checks: {
      minus: () => !stage.held && !which && aimed(), other: () => !stage.held && !which && aimed() && seen.size === 2,
      turn: () => !stage.held && which === 1 && aimed(), near: () => !stage.held && which === 2 && Math.hypot(...z) < 0.65,
    },
    solve: { minus: go(0, [0, 2]), other: go(0, [0, 2], [0, -2]), turn: go(1, [0, 3.14]), near: go(2, [0.42, 0.35]) },
    film: { minus: film(0, 0, 2), other: async (f) => { if (!seen.has('up')) await f.set(1, 0, 2); await f.set(1, 2, 0.1); await f.set(1, 0, -2); await f.wait(0.4); }, turn: film(1, 0, 3.14), near: film(2, 0.42, 0.35) },
  };
});
