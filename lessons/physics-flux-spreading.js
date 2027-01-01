// Why the field of a ball, a wire and a plate falls in three ways: the same lines go through a patch that a finger pulls away. It grows in two directions, in one, or in none.
visual('physics-flux-spreading', (stage) => {
  const FIRST = 3.6, FROM = 10, MOST = 40, WIDE = 0.28, NAMES = ['ball', 'wire', 'plate']; // kV/m at 10 cm, cm, and half of the patch as an angle
  let kind = 0, far = 10;

  // ---- The numbers: 4 nC on the ball, 20 nC on each meter of the wire, 64 nC on each m² of the plate give 3.6 kV/m at 10 cm each. ----
  const grows = () => (far / FROM) ** (2 - kind), field = () => FIRST / grows();

  // ---- From space to the drawing: x to the right, y away from the eye, z up ----
  const W = 360, H = 316, CX = 52, CY = 92, K = 6.5, DEG = Math.PI / 180, [ca, sa, ce, se] = [Math.cos(32 * DEG), Math.sin(32 * DEG), Math.cos(22 * DEG), Math.sin(22 * DEG)];
  const at = (x, y, z) => [CX + K * (x * ca + y * sa), CY - K * (z * ce + (y * ca - x * sa) * se)], p = (v) => at(...v).map((n) => round(n, 1)).join(' ');
  /** A place at the distance d, for s and t from -1 to 1 across the patch and up it. Around a ball both are angles, around a wire only s is. */
  function place(d, s, t) {
    const a = s * WIDE, b = t * WIDE, side = FROM * WIDE;
    if (kind === 2) return [d, s * side, t * side];
    if (kind === 1) return [d * Math.cos(a), d * Math.sin(a), t * side];
    return [d * Math.cos(a) * Math.cos(b), d * Math.sin(a) * Math.cos(b), d * Math.sin(b)];
  }
  const svg = stage.svg(W, H, 'Field lines from a charged body go through a patch that can be pulled away from it');
  const plate = svg.add('path', { class: 'c area' }), wire = svg.add('path', { class: 'c', style: 'stroke-width:7' }), ball = svg.add('circle', { cx: CX, cy: CY, r: 11, class: 'c dot' });
  const before = svg.add('path', { class: 'd' }), first = svg.add('path', { class: 'f bold dashed' }), patch = svg.add('path', { class: 'e area bold' }), net = svg.add('path', { class: 'e', style: 'stroke-opacity:.5' });
  const holes = svg.add('path', { class: 'd', style: 'stroke-width:6' }), after = svg.add('path', { class: 'd' }), tips = svg.add('path', { class: 'd solid plain' });
  const rule = svg.group(), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const RY = 272, RX = (d) => CX + K * ca * d;
  rule.add('path', { d: `M${RX(0)} ${RY}H${RX(MOST)}`, class: 'f' });
  for (const d of [0, 10, 20, 30, 40]) { rule.add('path', { d: `M${RX(d)} ${RY - 5}v10`, class: 'f' }); rule.add('text', { x: RX(d), y: RY + 34, class: 'middle' }, d === 40 ? '40 cm' : d); }
  const LINES = [-0.75, -0.25, 0.25, 0.75];

  function outline(d) {
    const e = [-1, -0.5, 0, 0.5, 1];
    return `M${[...e.map((s) => place(d, s, -1)), ...e.map((t) => place(d, 1, t)), ...e.map((s) => place(d, -s, 1)), ...e.map((t) => place(d, -1, -t))].map(p).join('L')}Z`;
  }
  function draw() {
    svg.show(ball, kind === 0); svg.show(wire, kind === 1); svg.show(plate, kind === 2);
    svg.set(wire, { d: `M${p([0, 0, -13])}L${p([0, 0, 13])}` });
    svg.set(plate, { d: `M${[[-9, -10], [9, -10], [9, 10], [-9, 10]].map(([y, z]) => p([0, y, z])).join('L')}Z` });
    let near = '', beyond = '', dots = '', ends = '', grid = '';
    for (const s of LINES) for (const t of LINES) {
      const start = place(kind === 0 ? 1.6 : kind === 1 ? 0.5 : 0, s, t), end = place(MOST + 4, s, t), mid = place(far, s, t);
      near += `M${p(start)}L${p(mid)}`;
      beyond += `M${p(mid)}L${p(end)}`;
      dots += `M${p(mid)}h.1`;
      const [ex, ey] = at(...end), [bx, by] = at(...place(MOST, s, t)), l = Math.hypot(ex - bx, ey - by), u = (ex - bx) / l, v = (ey - by) / l;
      ends += `M${round(ex, 1)} ${round(ey, 1)}L${round(ex - u * 7 - v * 3, 1)} ${round(ey - v * 7 + u * 3, 1)}L${round(ex - u * 7 + v * 3, 1)} ${round(ey - v * 7 - u * 3, 1)}Z`;
    }
    // A net on the patch, in pieces as large as the whole patch is at 10 cm.
    const across = kind < 2 ? far / FROM : 1, up = kind < 1 ? far / FROM : 1, e = [-1, -0.5, 0, 0.5, 1];
    for (let i = 1; i < across - 1e-6; i++) grid += `M${e.map((t) => p(place(far, -1 + 2 * i / across, t))).join('L')}`;
    for (let i = 1; i < up - 1e-6; i++) grid += `M${e.map((s) => p(place(far, s, -1 + 2 * i / up))).join('L')}`;
    svg.set(before, { d: near }); svg.set(after, { d: beyond }); svg.set(holes, { d: dots }); svg.set(tips, { d: ends }); svg.set(net, { d: grid });
    svg.set(first, { d: outline(FROM) });
    svg.set(patch, { d: outline(far) });
    for (const g of [halo, grip]) svg.set(g, { cx: RX(far), cy: RY });
  }
  stage.drawn(draw);
  stage.numbers(() => { const g = round(grows(), 2); return `The [e:patch]: ${g === 1 ? 'as at 10 cm' : `**${say(g)} times** as large`} | [d:Field] there: **${say(field(), field() < 1 ? 2 : 1)} kV/m**`; });
  const to = (d) => { far = limit(snap(d, 1), FROM, MOST); };
  stage.handle({ at: () => [RX(far), RY], to: (x) => to((x - CX) / K / ca), way: 'sideways', axes: [{ label: 'Distance of the patch', min: FROM, max: MOST, step: 1, get: () => far, set: to, say: (d) => `${d} centimeters from the ${NAMES[kind]}` }] });
  stage.choice({ label: 'What is charged', options: ['Ball', 'Wire', 'Plate'], get: () => kind, set: (n) => { kind = n; } });
  const on = (k, d) => () => !stage.held && kind === k && far === d, set = (k, d) => () => { kind = k; far = d; stage.update(); };
  return { checks: { ball: on(0, 20), wire: on(1, 20), plate: () => !stage.held && kind === 2 && far >= 30 }, solve: { ball: set(0, 20), wire: set(1, 20), plate: set(2, 40) } };
});
