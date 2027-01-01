// A chemical clock (the Brusselator) for every b at once: each slice across the picture is a phase plane, and b runs to the right. Left of 2 all paths end at the
// place of rest. Right of 2 that place pushes them away, and they end on a ring that opens like a horn. The rings stay where b has been.
visual('engineering-math-phase-horn', (stage) => {
  const W = 360, H = 318, L = 30, R = 336, LOW = 1.2, HIGH = 3, STEP = 0.02, AXIS = 288, BASE = 232, IN = 12, IX = 76, IY = 78; // the inset: one slice seen from the front
  let b = 1.5, seen = [1.5, 1.5];

  // ---- The numbers ----
  const rate = (x, y, k) => [1 - (k + 1) * x + x * x * y, k * x - x * x * y];
  function step([x, y], k, h = 0.02) {
    const a = rate(x, y, k), c = rate(x + h / 2 * a[0], y + h / 2 * a[1], k), d = rate(x + h / 2 * c[0], y + h / 2 * c[1], k), e = rate(x + h * d[0], y + h * d[1], k);
    return [x + h / 6 * (a[0] + 2 * c[0] + 2 * d[0] + e[0]), y + h / 6 * (a[1] + 2 * c[1] + 2 * d[1] + e[1])];
  }
  const rings = new Map();
  /** The ring for b = k, or null up to 2. It starts close to where the ring must be, so that it is on it soon. */
  function ringOf(k) {
    if (k <= 2) return null;
    if (rings.has(k)) return rings.get(k);
    let p = [1 + 1.15 * Math.sqrt(k - 2), k], turned = 0;
    for (let i = 0, n = limit(8 / (k - 2), 40, 400) / 0.02; i < n; i++) p = step(p, k);
    const list = [p];
    while (turned < TAU && list.length < 1500) { const n = step(p, k), d = Math.atan2(n[1] - k, n[0] - 1) - Math.atan2(p[1] - k, p[0] - 1); turned += Math.abs(d - Math.round(d / TAU) * TAU); p = n; list.push(p); }
    const xs = list.map((v) => v[0]), made = { list: list.filter((_, i) => i % 6 === 0), from: Math.min(...xs), to: Math.max(...xs) };
    rings.set(k, made);
    return made;
  }
  /** Paths from two starts: one near to the place of rest and one farther off. */
  const ways = () => [[1.12, b + 0.05], [1.9, b + 0.3]].map((p) => { const l = [p]; for (let i = 0; i < 2000; i++) l.push(step(l.at(-1), b)); return l.filter((_, i) => i % 5 === 0); });
  const real = () => round((b - 2) / 2, 2), imaginary = () => Math.sqrt(1 - ((b - 2) / 2) ** 2);

  // ---- The drawing ----
  const B = (k) => L + (k - LOW) / (HIGH - LOW) * (R - L);
  /** A point of the slice for b = k: x goes up, y goes into the depth. */
  const at = (x, y, k) => `${(B(k) + (y - k) * 9).toFixed(1)} ${(BASE - (x - 1) * 40 - (y - k) * 8).toFixed(1)}`;
  const path = (list, f) => list.map((v, i) => (i ? 'L' : 'M') + f(...v)).join('');
  const svg = stage.svg(W, H, 'Rings in many slices, one behind the other, that grow like a horn from b = 2 on. In a corner the slice of now from the front');
  svg.add('path', { d: `M${L} ${AXIS}H${R}`, class: 'axis' });
  for (const k of [1.5, 2, 2.5, 3]) { svg.add('path', { d: `M${B(k)} ${AXIS - 4}V${AXIS + 4}`, class: 'axis' }); svg.add('text', { x: B(k), y: AXIS + 24, class: 'middle' }, say(k)); }
  svg.add('text', { x: L - 4, y: AXIS + 24, class: 'middle b strong' }, 'b');
  const old = svg.group({ class: 'd' }), columns = new Map();
  const line = svg.add('path', { class: 'd bold' }), line2 = svg.add('path', { class: 'd bold dashed' });
  const slice = svg.add('path', { class: 'b area', style: 'fill-opacity:.16' }), now = svg.add('path', { class: 'e heavy' }), stem = svg.add('path', { class: 'b' });
  // The inset.
  const S = 134, IU = 38, IV = 26, iat = (x, y) => `${(IX + (x - 1.95) * IU).toFixed(1)} ${(IY - (y - 2.6) * IV).toFixed(1)}`;
  svg.add('rect', { x: IN, y: IN, width: S, height: S, rx: 10, class: 'b area', style: 'fill-opacity:.1' });
  const cut = svg.add('clipPath', { id: 'horn-in' });
  cut.append(svg.add('rect', { x: IN, y: IN, width: S, height: S, rx: 10 }));
  const inset = svg.group({ 'clip-path': 'url(#horn-in)' }), tracks = [0, 1].map(() => inset.add('path', { class: 'a', style: 'stroke-width:1.5' })), round1 = inset.add('path', { class: 'e heavy' }), mid = inset.add('circle', { r: 4.5 });
  svg.add('text', { x: IN + S - 7, y: IN + S - 8, class: 'end' }, 'x →');
  svg.add('text', { x: IN + 7, y: IN + 16 }, 'y ↑');
  const halo = svg.add('circle', { cy: AXIS, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: AXIS, r: 8, class: 'b grip' });
  const grid = (k) => round(Math.round(k / STEP) * STEP, 2);
  let before = -1;
  stage.drawn(() => {
    if (before === b) return;
    before = b;
    for (let k = Math.max(2 + STEP, seen[0]); k <= seen[1] + 1e-9; k = grid(k + STEP)) {
      k = grid(k);
      if (Math.round(k / STEP) % 2 || columns.has(k)) continue;
      columns.set(k, old.add('path', { d: `${path(ringOf(k).list, (x, y) => at(x, y, k))}Z`, class: 'd', style: 'stroke-opacity:.55;stroke-width:1.5' }));
    }
    const ring = ringOf(b), far = Math.min(2, seen[1]);
    svg.set(line, { d: seen[0] < 2 ? `M${at(1, seen[0], seen[0])}L${at(1, far, far)}` : '' });
    svg.set(line2, { d: seen[1] > 2 ? `M${at(1, 2, 2)}L${at(1, seen[1], seen[1])}` : '' });
    const tall = Math.max(1.9, (ring?.to ?? 0) + 0.2);
    svg.set(slice, { d: `M${at(0.1, b - 1.9, b)}L${at(0.1, b + 1.9, b)}L${at(tall, b + 1.9, b)}L${at(tall, b - 1.9, b)}Z` });
    svg.set(stem, { d: `M${B(b)} ${BASE + 40}V${AXIS}` });
    const list = ways();
    svg.set(now, { d: ring ? `${path(ring.list, (x, y) => at(x, y, b))}Z` : `M${at(1, b, b)}h.01`, style: ring ? 'stroke-width:3' : 'stroke-width:9;stroke-linecap:round' });
    tracks.forEach((t, i) => svg.set(t, { d: path(list[i], iat) }));
    svg.set(round1, { d: ring ? `${path(ring.list, iat)}Z` : '' });
    const [cx, cy] = iat(1, b).split(' ').map(Number);
    svg.set(mid, { cx, cy, style: `stroke:var(--text);stroke-width:2;fill:var(--${b < 2 ? 'text' : 'card'})` });
    for (const e of [halo, grip]) svg.set(e, { cx: B(b) });
  });
  const words = () => { const r = ringOf(b); return b < 2 ? 'comes to rest' : r ? `a ring, x from ${say(r.from, 1)} to ${say(r.to, 1)}` : 'on the edge'; };
  stage.numbers(() => `[b:b = ${say(b)}] | λ ${b === 2 ? '=' : '≈'} ${real() ? `${say(real())} ± ${imaginary() > 0.995 ? '' : say(imaginary(), 2)}i` : '±i'} | [e:${words()}]`);
  const set = (v) => { b = grid(limit(v, LOW, HIGH)); seen = [Math.min(seen[0], b), Math.max(seen[1], b)]; };
  stage.handle({ at: () => [B(b), AXIS], way: 'sideways', to: (x) => set(LOW + (x - L) / (R - L) * (HIGH - LOW)), axes: [{ label: 'b, how much of the second substance there is', min: LOW, max: HIGH, step: STEP, get: () => b, set, say: (v) => `${say(v)}, ${words()}` }] });
  const go = (v) => () => { set(v); stage.update(); }, wide = () => { const r = ringOf(b); return r ? r.to - r.from : 0; };
  return {
    checks: { ring: () => !stage.held && b >= 2.1, edge: () => !stage.held && Math.abs(b - 2) < 0.001, wide: () => !stage.held && wide() >= 1 && wide() <= 1.2 },
    solve: { ring: go(2.8), edge: go(2), wide: go(2.18) },
  };
});
