// A glider's wing: lift over drag as a curve, and below how far it gets from a height of 1 km. A finger tilts the wing.
visual('engineering-lift-glide', (stage) => {
  const DEG = TAU / 360, ZERO = -3, LIMIT = 14, REST = 0.02, GOOD = 0.9; // angle without lift, angle of the stall, drag without lift, span efficiency
  let tilt = 1, slim = 8;
  const most = () => 2 * Math.PI * slim / (slim + 2) * (LIMIT - ZERO) * DEG;
  /** Lift and drag coefficients of the whole glider. Up to the stall a textbook model, behind it a sketch of what is measured. */
  function at(a) {
    const rise = 2 * Math.PI * slim / (slim + 2) * (Math.min(a, LIMIT) - ZERO) * DEG, past = Math.max(0, a - LIMIT), lift = rise * (1 - 0.4 * (1 - Math.exp(-past / 2.2)));
    return { lift, drag: REST + lift * lift / (Math.PI * GOOD * slim) + 0.02 * past ** 1.15 + (past ? 0.02 : 0) };
  }
  const ratio = (a = tilt) => { const c = at(a); return c.lift / c.drag; }, bestTilt = () => { let b = 0; for (let a = -2; a <= LIMIT; a += 0.25) if (ratio(a) > ratio(b)) b = a; return b; };
  const W = 360, H = 322, CX = 70, CY = 122;
  const svg = stage.svg(W, H, 'Left, a wing in the wind with arrows for lift and drag. Right, a curve of lift over drag. Below, the path of a glider from 1 km up');
  const air = svg.add('path', { class: 'f', style: 'stroke-opacity:.6' }), eddies = svg.add('path', { class: 'c bold' }), wing = svg.add('path', { class: 'e area bold' });
  const up = svg.arrow('a heavy'), along = svg.arrow('c heavy'), upText = svg.add('text', { class: 'a strong' }, 'lift'), alongText = svg.add('text', { class: 'c strong middle' }, 'drag');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const g = stage.plot({ svg, x: [0, 0.3], y: [-0.2, 1.8], box: [206, 8, 352, 196], xStep: 0.1, yStep: 0.5, xName: '', yName: '' });
  svg.add('text', { x: 214, y: 20, class: 'a' }, 'lift');
  svg.add('text', { x: 352, y: g.Y(0) - 7, class: 'c end' }, 'drag');
  const curve = g.points([[0, 0]], 'bold'), ray = g.inside.add('path', { class: 'd bold dashed' }), dot = svg.add('circle', { r: 6.5, class: 'e dot' });
  // Below: 30 km of ground.
  const GROUND = 300, TOP = 236, K = (km) => 14 + km * 10.9;
  svg.add('path', { d: `M4 ${GROUND}H356`, class: 'f bold' });
  for (const km of [0, 10, 20, 30]) svg.add('text', { x: K(km), y: GROUND + 17, class: 'middle' }, km === 30 ? '30 km' : km);
  const way = svg.add('path', { class: 'd heavy' }), plane = svg.add('path', { class: 'e solid' }), says = svg.add('text', { y: 226, class: 'strong d' });
  const place = ([x, y]) => { const c = Math.cos(tilt * DEG), s = Math.sin(tilt * DEG); return [CX + x * c - y * s, CY + x * s + y * c]; }, path = (l) => l.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L');
  const TAIL = [66, 3];
  function draw() {
    const c = at(tilt), off = tilt > LIMIT, r = ratio();
    const shape = Array.from({ length: 25 }, (_, i) => { const p = ((1 - i / 24)) ** 2, x = -44 + p * 100; return [x, 3 - 2.9 * (5 * (0.2969 * Math.sqrt(p) - 0.126 * p - 0.3516 * p * p + 0.2843 * p ** 3 - 0.1036 * p ** 4)) * 6 - Math.sin(p * Math.PI) * 3]; });
    svg.set(wing, { d: `M${path(shape.map(place))}L${path([[-40, 5], [-10, 4], [56, 3]].map(place))}Z`, class: `${off ? 'c' : 'e'} area bold` });
    // The way of the air is a sketch: it follows the wing, or leaves it at the front edge.
    const line = (h, below) => `M${path(Array.from({ length: 34 }, (_, i) => { const x = -66 + i * 5.2, in2 = limit(x, -44, 56), near = Math.exp(-h / 34), s = Math.tan(tilt * DEG), wingY = s * in2, dome = -(1 - (limit((x - 2) / 54, -1, 1)) ** 2) * 13, ease = x < -44 ? Math.exp(-(((x + 44) / 16) ** 2)) : 1;
      const follow = (x < -44 ? s * -44 * ease : wingY + (x > 56 ? s * (x - 56) * 0.6 : 0)) * near, free = (s * -44 * ease - (x > -44 ? Math.min(6, (x + 44) * 0.2) : 0)) * near;
      return [CX + x, CY + (below ? follow + h : (off ? free : follow + dome * near) - h)]; }))}`;
    svg.set(air, { d: [6, 20, 36].map((h) => line(h, false)).join('') + [12, 26].map((h) => line(h, true)).join('') });
    svg.set(eddies, { d: off ? [[2, 6, 1], [24, 8, -1], [52, 10, 1]].map(([x, q, turn]) => { const s = Math.tan(tilt * DEG), y = CY + s * (x - 44) / 2 - 4; return `M${path(Array.from({ length: 16 }, (_, i) => { const a = i / 15 * TAU * 1.2 * turn, k = q * (0.25 + 0.75 * i / 15); return [CX + x + k * Math.cos(a), y + k * Math.sin(a)]; }))}`; }).join('') : '' });
    const ax = CX - 18, ay = CY - 16;
    up.to(ax, ay, ax, ay - c.lift * 50, 13);
    along.to(ax, ay, ax + Math.max(8, c.drag * 330), ay, 12);
    svg.show(upText, c.lift > 0.15);
    svg.set(upText, { x: ax - 9, y: limit(ay - c.lift * 50 + 14, 14, ay - 4), class: 'a strong end' });
    svg.set(alongText, { x: ax + Math.max(8, c.drag * 330) + 21, y: ay - 8 });
    const t = place(TAIL);
    for (const e of [halo, grip]) svg.set(e, { cx: t[0], cy: t[1] });
    curve.redo(Array.from({ length: 97 }, (_, i) => { const q = at(-4 + i / 4); return [q.drag, q.lift]; }));
    svg.set(ray, { d: `M${g.X(0)} ${g.Y(0)}L${g.X(0.3)} ${g.Y(0.3 * r)}` });
    svg.set(dot, { cx: g.X(c.drag), cy: g.Y(c.lift) });
    const end = K(Math.max(0.3, r));
    svg.set(way, { d: `M${K(0)} ${TOP}L${round(Math.min(W, end), 1)} ${GROUND}` });
    const a = Math.atan2(GROUND - TOP, end - K(0)), px = K(0) + 0.3 * (end - K(0)), py = TOP + 0.3 * (GROUND - TOP) - 7, R = ([x, y]) => [px + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)];
    svg.set(plane, { d: `M${path([[15, 1], [8, -3], [2, -3], [-12, -1], [-16, -7], [-19, -7], [-17, 2], [6, 4]].map(R))}Z` });
    svg.set(says, { x: 130 }, off ? 'Stall: the air has left the wing' : r > 0 ? `goes ${say(r, 1)} km from 1 km up` : 'no lift: it only falls');
  }
  stage.drawn(draw);
  stage.numbers(() => { const c = at(tilt); return `[a:Lift] ${say(c.lift)} | [c:Drag] ${say(c.drag, 3)} | **[d:Lift ÷ drag] ≈ ${say(ratio(), 1)}**`; });
  const set = (v) => { tilt = limit(snap(v, 0.5), -2, 20); };
  stage.handle({
    at: () => place(TAIL), way: 'upright', to: (x, y) => set(Math.asin(limit((y - CY - 3) / TAIL[0], -1, 1)) / DEG),
    axes: [{ label: 'Tilt of the wing', min: -2, max: 20, step: 0.5, get: () => tilt, set, say: (v) => `${say(v, 1)} degrees` }],
  });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Span over width of the wing', letter: 'Λ', color: 'e', min: 4, max: 24, step: 1, get: () => slim, set: (v) => { slim = v; }, say: (v) => `${say(v)} to 1` });
  const go = (a, s) => () => { tilt = a; slim = s; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      most: () => free() && tilt >= 13 && tilt <= 14,
      stall: () => free() && tilt >= 16,
      far: () => free() && ratio() > 0.985 * ratio(bestTilt()),
      slim: () => free() && ratio() >= 24,
    },
    solve: { most: go(14, 8), stall: go(17, 8), far: go(4.5, 8), slim: go(5, 20) },
  };
});
