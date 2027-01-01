// Gauss's theorem in the plane: air flows through a ring. It is cooled on the left and shrinks there, and it is warmed on the right and swells.
// Spikes show what goes in and out at each place of the edge. The difference of both is what the air in the ring gains.
visual('engineering-math-flux-ring', (stage) => {
  const W = 360, H = 222, U = 46, CX = 172, CY = 124, FAR = 3, HIGH = 2, SHORT = 0.2; // 46 units are 1 m; spikes show 0.2 s
  let x = -1.2, y = 0.2, size = 0.8;

  // ---- The numbers: the speed is 1 + x²/4, so each square meter makes x/2 m³ in a second, for a flow 1 m deep ----
  const speed = (a) => 1 + a * a / 4;
  const N = 200;
  /** What is made inside: the sum of x/2 over thin upright strips of the ring. It knows nothing of the edge. */
  const made = () => { let s = 0; for (let k = 0; k < N; k++) { const t = (k + 0.5) / N * Math.PI; s += (x + size * Math.cos(t)) / 2 * 2 * size * Math.sin(t) * size * Math.sin(t); } return round(s * Math.PI / N, 9); };
  /** What goes through the right half of the edge (side 1) or the left one (-1), by the middle of many short pieces. */
  const through = (side) => { let s = 0; for (let k = 0; k < N; k++) { const t = -Math.PI / 2 + (k + 0.5) / N * Math.PI; s += speed(x + side * size * Math.cos(t)) * Math.cos(t); } return s * size * Math.PI / N; };
  const out = () => through(1), into = () => through(-1), net = () => round(out() - into(), 9);
  const put = (a, b) => { x = limit(snap(a, 0.05), size - FAR, FAR - size); y = limit(snap(b, 0.05), size - HIGH, HIGH - size); if (Math.abs(x) < 0.1) x = 0; };

  // ---- The drawing ----
  const X = (a) => CX + a * U, Y = (b) => CY - b * U;
  const svg = stage.svg(W, H, 'Air flows from left to right, cooled on the left and warmed on the right, and a ring in it with spikes for what goes in and out');
  for (const [id, c, a, b] of [['flux-cool', 'info', 0, 1], ['flux-warm', 'warn', 1, 0]]) {
    const g = svg.add('linearGradient', { id });
    g.append(svg.add('stop', { offset: a, style: `stop-color:var(--${c});stop-opacity:.5` }), svg.add('stop', { offset: b, style: `stop-color:var(--${c});stop-opacity:0` }));
    if (a) g.replaceChildren(...[...g.children].reverse());
  }
  const [top, high] = [Y(HIGH) - 2, 2 * HIGH * U + 4];
  svg.add('rect', { x: X(-FAR) - 30, y: top, width: FAR * U + 30, height: high, class: 'plain', style: 'fill:url(#flux-cool);stroke:none' });
  svg.add('rect', { x: X(0), y: top, width: FAR * U + 44, height: high, class: 'plain', style: 'fill:url(#flux-warm);stroke:none' });
  svg.add('text', { x: X(-FAR) - 24, y: top - 9, class: 'a' }, 'cooled');
  svg.add('text', { x: X(FAR) + 38, y: top - 9, class: 'b end' }, 'warmed');
  svg.add('path', { d: `M${X(0)} ${top}v${high}`, class: 'f dashed' });
  for (let j = -3; j <= 3; j++) for (let i = -3; i <= 2; i++) {
    const a = svg.arrow('f'), s = i + 0.1;
    a.line.style.strokeOpacity = a.head.style.fillOpacity = a.head.style.strokeOpacity = '.7';
    a.to(X(s), Y(j * 0.58), X(s) + speed(s) * 15, Y(j * 0.58), 7);
  }
  const disk = svg.add('circle', { class: 'e area', style: 'fill-opacity:.2' }), lost = svg.add('path', { class: 'a solid plain' }), gained = svg.add('path', { class: 'b solid plain' }), ins = svg.add('path', { class: 'c', style: 'stroke-width:3.5' }), outs = svg.add('path', { class: 'd', style: 'stroke-width:3.5' }), rim = svg.add('circle', { class: 'e bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const two = ['', ''];
    for (let k = 0; k < 40; k++) {
      const t = (k + 0.5) / 40 * TAU, c = Math.cos(t), s = Math.sin(t), a = x + size * c, b = y + size * s, l = speed(a) * c * SHORT, q = Math.abs(l) * U;
      if (q > 1) two[l > 0 ? 1 : 0] += `M${X(a).toFixed(1)} ${Y(b).toFixed(1)}l${(c * q).toFixed(1)} ${(-s * q).toFixed(1)}`;
    }
    // What each square of 0.2 m makes: its area in the drawing goes with x/2.
    const parts = ['', ''];
    for (let i = -15; i < 15; i++) for (let j = -10; j < 10; j++) {
      const a = (i + 0.5) * 0.2, b = (j + 0.5) * 0.2, h = 3.6 * Math.sqrt(Math.abs(a) / 3);
      if (Math.hypot(a - x, b - y) < size - 0.1) parts[a > 0 ? 1 : 0] += `M${(X(a) - h).toFixed(1)} ${(Y(b) - h).toFixed(1)}h${(2 * h).toFixed(1)}v${(2 * h).toFixed(1)}h${(-2 * h).toFixed(1)}Z`;
    }
    svg.set(lost, { d: parts[0] });
    svg.set(gained, { d: parts[1] });
    svg.set(ins, { d: two[0] });
    svg.set(outs, { d: two[1] });
    for (const e of [disk, rim]) svg.set(e, { cx: X(x), cy: Y(y), r: size * U });
    for (const e of [halo, grip]) svg.set(e, { cx: X(x), cy: Y(y) });
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:Out] ${say(out())} − [c:In] ${say(into())} ≈ **${say(net())} m³/s** | [e:Made inside] ≈ ${say(made())} m³/s`);
  stage.handle({
    at: () => [X(x), Y(y)], to: (a, b) => put((a - CX) / U, (CY - b) / U),
    axes: [
      { label: 'The ring, along the flow', min: -2.5, max: 2.5, step: 0.05, get: () => x, set: (v) => put(Math.abs(v) < 0.1 && v ? (Math.abs(v) > Math.abs(x) ? 0.1 * Math.sign(v) : 0) : v, y), say: () => `out less in ${say(net())} cubic meters per second` },
      { label: 'The ring, across the flow', min: -1.5, max: 1.5, step: 0.05, get: () => y, set: (v) => put(x, v) },
    ],
  });
  stage.slider({ label: 'Radius of the ring', color: 'e', min: 0.5, max: 1.2, step: 0.05, get: () => size, set: (v) => { size = round(v, 2); put(x, y); }, say: (v) => `${say(v)} m` });
  const go = (a, s) => () => { size = s ?? size; put(a, 0); stage.update(); };
  return {
    checks: { even: () => !stage.held && x === 0, warm: () => !stage.held && round(net()) >= 2, cool: () => !stage.held && round(net()) <= -3 },
    solve: { even: go(0), warm: go(1.8, 1), cool: go(-1.7, 1.2) },
  };
});
