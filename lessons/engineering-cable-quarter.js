// A piece of another cable between a 50 Ω cable and a load of 200 Ω. Each joint sends an echo. A finger pulls the piece longer, the second echo comes later, and its arrow turns until both cancel.
visual('engineering-cable-quarter', (stage) => {
  const Z0 = 50, Z1 = 100, ZL = 200, SPEED = 20, FREQ = [100, 200]; // Ω, cm/ns, MHz
  const R1 = (Z1 - Z0) / (Z1 + Z0), R2 = (ZL - Z1) / (ZL + Z1);
  let length = 15, freq = 0, phase = 0;
  const wave = () => SPEED * 1000 / FREQ[freq], turn = () => 2 * TAU * length / wave(); // cm, and the angle by which the second echo is late
  /** All that comes back out of the piece, with every round trip in it: [real, imaginary]. The first echo is R1. */
  function rest() {
    const c = Math.cos(turn()), s = -Math.sin(turn()), k = (1 - R1 * R1) * R2, [a, b] = [1 + R1 * R2 * c, R1 * R2 * s], n = a * a + b * b;
    return [k * (c * a + s * b) / n, k * (s * a - c * b) / n];
  }
  const total = () => { const [x, y] = rest(); return [R1 + x, y]; }, size = () => round(Math.hypot(...total()), 6);

  const W = 360, H = 314, svg = stage.svg(W, H, 'A piece of cable between a cable and a load, and below the two echoes as arrows and as waves');
  const X0 = 74, PX = 1.25, Y = 54, x1 = () => X0 + length * PX;
  for (const y of [Y - 14, Y + 14]) svg.add('path', { d: `M6 ${y}H${X0}`, class: 'f heavy' });
  svg.add('path', { d: `M6 ${Y}H${X0}`, class: 'f bold' });
  svg.add('text', { x: 38, y: 90, class: 'middle' }, '50 Ω');
  const piece = svg.add('rect', { x: X0, y: Y - 14, height: 28, class: 'd area bold' }), ohms = svg.add('text', { y: 90, class: 'd middle' }, '100 Ω');
  const load = svg.add('rect', { y: Y - 18, width: 46, height: 36, rx: 5, class: 'c area bold' }), word = svg.add('text', { y: Y + 5, class: 'middle strong' }, '200 Ω');
  const long = svg.add('text', { y: 18, class: 'middle strong' });
  const echoes = [svg.arrow('a bold'), svg.arrow('b bold')];
  const halo = svg.add('circle', { cy: Y, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: Y, r: 8, class: 'e grip' });
  // The arrows: the second starts where the first ends, and the sum goes from the start to its end.
  const AX = 48, AY = 216, UNIT = 180;
  svg.add('path', { d: `M${AX - 20} ${AY}H178M${AX} ${AY - 70}V${AY + 70}`, class: 'grid' });
  const way = svg.add('path', { class: 'f dashed', style: 'fill:none' });
  svg.set(way, { d: `M${Array.from({ length: 73 }, (_, i) => { const keep = [length, freq]; [length, freq] = [i / 72 * 100, 0]; const [x, y] = total(); [length, freq] = keep; return `${round(AX + x * UNIT, 1)} ${round(AY - y * UNIT, 1)}`; }).join('L')}Z` });
  const sum = svg.arrow('e heavy'), first = svg.arrow('a bold'), second = svg.arrow('b bold'), nil = svg.add('circle', { cx: AX, cy: AY, r: 5, class: 'e solid' });
  // The same as waves along the cable: echoes run to the left, and the later one lies further to the right.
  const rows = [['a', 'first echo', 138], ['b', 'from the piece', 200], ['e', 'together', 278]].map(([c, t, y]) => { svg.add('path', { d: `M206 ${y}H350`, class: 'grid' }); svg.add('text', { x: 206, y: y - (c === 'e' ? 28 : 20), class: c }, t); return [svg.add('path', { class: `${c} bold`, style: 'fill:none' }), y]; });
  function swing() {
    const list = [[R1, 0], rest(), total()];
    rows.forEach(([e, y], i) => { const [a, b] = list[i]; svg.set(e, { d: Array.from({ length: 73 }, (_, k) => { const t = k / 72 * 2 * TAU + phase; return `${k ? 'L' : 'M'}${206 + k * 2} ${round(y - 36 * (a * Math.cos(t) - b * Math.sin(t)), 1)}`; }).join('') }); });
  }
  stage.drawn(() => {
    const x = x1(), [a, b] = total(), none = size() < 0.01;
    svg.set(piece, { width: Math.max(0.1, x - X0) });
    svg.set(ohms, { x: Math.max(X0 + 22, (X0 + x) / 2) });
    svg.set(load, { x: x + 18 });
    svg.set(word, { x: x + 41 });
    svg.set(long, { x: Math.max(X0 + 14, (X0 + x) / 2) }, `${length} cm`);
    for (const c of [halo, grip]) svg.set(c, { cx: x });
    echoes[0].to(62, 28, 28, 28, 9);
    if (length >= 20) echoes[1].to(x - 2, 32, x - 20, 32, 8); else echoes[1].show(false);
    const mid = AX + R1 * UNIT, ex = AX + a * UNIT, ey = AY - b * UNIT;
    first.to(AX, AY, mid, AY);
    second.to(mid, AY, ex, ey);
    if (none) sum.show(false); else sum.to(AX, AY, ex, ey);
    svg.show(nil, none);
    swing();
  });
  stage.motion((s) => { phase = (phase + s * 2.5) % TAU; swing(); });
  stage.numbers(() => `${length} cm is ${say(length / wave(), 3)} of a wave | [e:comes back] ${say(size() * 100, 0)}%`);
  const set = (v) => { length = limit(snap(v, 5), 0, 160); };
  stage.handle({ at: () => [x1(), Y], to: (x) => set((x - X0) / PX), way: 'sideways', axes: [{ label: 'Length of the piece', min: 0, max: 160, step: 5, get: () => length, set, say: (v) => `${v} cm` }] });
  stage.choice({ label: 'Frequency', options: ['100 MHz, 2 m', '200 MHz, 1 m'], get: () => freq, set: (i) => { freq = i; } });
  const at = (l, f) => () => !stage.held && length === l && freq === f, solve = (l, f) => () => { [length, freq] = [l, f]; stage.update(); };
  return { checks: { gone: at(50, 0), again: at(150, 0), twice: at(50, 1) }, solve: { gone: solve(50, 0), again: solve(150, 0), twice: solve(50, 1) } };
});
