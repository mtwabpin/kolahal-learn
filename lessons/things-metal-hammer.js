// A bar of copper under a hammer. Each blow puts the same work into it. Copper gets harder the more it is bent out of shape: stress = K · strain^0.54, so a
// strain of e has taken a work of K · e^1.54 / 1.54, and the next blow moves it less. Heat makes new grains and sets the strain to 0. It cracks at a strain of 0.9, which was chosen.
visual('things-metal-hammer', (stage) => {
  const W = 360, H = 292, ANVIL = 168, T0 = 58, L0 = 74, CX = 180, POW = 1.54, WORK = 0.06, CRACK = 0.9, UP = 30, HEAD = 30;
  let thick = 1, strain = 0, cracked = false, lift = 1, ready = true, blows = [], since = 0, grains = [], hot = 0;
  const full = () => thick <= 0.245; // then the bar is nearly as long as the anvil
  const top = () => ANVIL - T0 * thick, hash = (i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  /** Grains as wide as they are high in the bar as it is now: cells around points, in parts of its length and height. */
  function grow() {
    const l = L0 / thick, t = T0 * thick, size = 13, nx = Math.max(3, Math.round(l / size)), ny = Math.max(1, Math.round(t / size)), pts = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = i + j * nx + blows.length * 31; pts.push([(i + 0.5 + (hash(k) - 0.5) * 0.7 + (j % 2 ? 0.25 : -0.25)) / nx * l, (j + 0.5 + (hash(k + 500) - 0.5) * 0.5) / ny * t]); }
    grains = pts.map((p) => {
      let cell = [[0, 0], [l, 0], [l, t], [0, t]];
      for (const q of pts) {
        if (q === p || Math.hypot(q[0] - p[0], q[1] - p[1]) > size * 4) continue;
        const nxy = [q[0] - p[0], q[1] - p[1]], m = (nxy[0] * (p[0] + q[0]) + nxy[1] * (p[1] + q[1])) / 2, side = (v) => m - nxy[0] * v[0] - nxy[1] * v[1], out = [];
        cell.forEach((a, i) => { const b = cell[(i + 1) % cell.length], s = side(a), e = side(b); if (s >= 0) out.push(a); if (s * e < 0) out.push([a[0] + (b[0] - a[0]) * s / (s - e), a[1] + (b[1] - a[1]) * s / (s - e)]); });
        cell = out;
      }
      return cell.map(([x, y]) => [x / l, y / t]);
    });
  }
  const svg = stage.svg(W, H, 'A bar of copper on an anvil, with its grains, and a hammer above it');
  svg.add('path', { d: `M14 ${ANVIL}H346V${ANVIL + 12}H14Z`, class: 'f solid plain' });
  const bar = svg.add('path', { class: 'e solid plain' }), lines = svg.add('path', { style: 'stroke:var(--card);stroke-width:1.6' }), crack = svg.add('path', { style: 'stroke:var(--card);stroke-width:4.5;fill:var(--card)' });
  const hammer = svg.add('path', { class: 'f solid plain' }), shaft = svg.add('path', { class: 'f', style: 'stroke-width:8;stroke-linecap:round;stroke-opacity:.7' });
  const halo = svg.add('circle', { r: 15, class: 'a halo' }), grip = svg.add('circle', { r: 9, class: 'a grip' });
  const word = svg.add('text', { x: 14, y: 24, class: 'strong' });
  svg.add('text', { x: 14, y: 204 }, 'how much thinner each blow made it');
  svg.add('path', { d: 'M14 282H346', class: 'axis' });
  const chart = svg.group(), LOWEST = () => top() - HEAD / 2, handY = () => UP + 18 + (LOWEST() - UP - 18) * (1 - lift);
  function draw() {
    const l = L0 / thick, t = T0 * thick, x0 = CX - l / 2, y0 = ANVIL - t, glow = Math.round(hot * 75);
    svg.set(bar, { d: `M${round(x0, 1)} ${round(y0, 1)}h${round(l, 1)}v${round(t, 1)}h${round(-l, 1)}Z`, style: `fill:color-mix(in srgb, var(--warn) ${glow}%, var(--accent))` });
    svg.set(lines, { d: grains.map((c) => `M${c.map(([x, y]) => `${round(x0 + x * l, 1)} ${round(y0 + y * t, 1)}`).join('L')}Z`).join('') });
    svg.show(crack, cracked);
    svg.set(crack, { d: [0.3, 0.68].map((u, k) => { const x = x0 + u * l, d = k ? -1 : 1; return `M${round(x - 8, 1)} ${round(y0 - 1, 1)}L${round(x + 3 * d, 1)} ${round(y0 + t * 0.35, 1)}L${round(x - 2 * d, 1)} ${round(y0 + t * 0.6, 1)}L${round(x + 2, 1)} ${round(y0 + t * (k ? 0.8 : 1), 1)}L${round(x + 5, 1)} ${round(y0 + t * 0.3, 1)}L${round(x + 10, 1)} ${round(y0 - 1, 1)}Z`; }).join(''), style: 'stroke:var(--card);stroke-width:1.5;fill:var(--card)' });
    const y = handY();
    svg.set(hammer, { d: `M${CX - 24} ${y - HEAD / 2}h48v${HEAD - 5}q0 5 -5 5h-38q-5 0 -5 -5Z` });
    svg.set(shaft, { d: `M${CX + 28} ${y}H340` });
    for (const e of [halo, grip]) svg.set(e, { cx: CX, cy: y });
    svg.set(word, { class: `strong ${cracked ? 'c' : ''}` }, cracked ? 'cracked' : full() ? 'as long as the anvil: take a new piece' : strain === 0 ? 'soft' : strain < 0.55 ? 'harder' : 'hard');
    chart.clear();
    blows.slice(-20).forEach((b, i) => {
      const x = 22 + i * 16;
      if (b === 'heat') { chart.add('path', { d: `M${x + 5} 279c-7 -5 -5 -12 0 -18c1 5 8 9 0 18Z`, class: 'c solid plain' }); return; }
      const h = b * 300;
      chart.add('rect', { x, y: 281 - h, width: 11, height: h, rx: 2, class: 'a solid plain' });
    });
  }
  function strike() {
    if (cracked || full()) return;
    const next = (strain ** POW + POW * WORK) ** (1 / POW), by = next - strain;
    const was = thick;
    thick = Math.max(0.235, thick * Math.exp(-by));
    strain = next;
    hot = 0;
    since++;
    blows.push(1 - thick / was);
    if (strain > CRACK) cracked = true;
  }
  function move(v) { // 1 is up, 0 on the copper
    lift = limit(v, 0, 1);
    if (lift > 0.6) ready = true;
    if (ready && lift < 0.12) { ready = false; strike(); }
  }
  const heat = () => { if (cracked || !since) return; strain = 0; since = 0; hot = 1; blows.push('heat'); grow(); };
  const fresh = () => { thick = 1; strain = 0; since = 0; hot = 0; cracked = false; blows = []; lift = 1; ready = true; grow(); };
  grow();
  // When the finger lets go, the hammer is lifted again.
  stage.drawn(() => { if (!stage.held && lift < 1 && !keys) { lift = 1; ready = true; } draw(); });
  let keys = false;
  stage.numbers(() => { const last = blows.at(-1); return `Thickness: **${Math.round(thick * 100)}%** of the first | ${last === 'heat' ? 'heated' : last ? `last blow: ${say(last * 100, 0)}%` : 'no blow yet'}`; });
  stage.handle({
    at: () => [CX, handY()], way: 'upright',
    to: (x, y) => { keys = false; move((LOWEST() - y) / (LOWEST() - UP - 18)); },
    axes: [{ label: 'The hammer: down is a blow', min: 0, max: 100, step: 20, get: () => lift * 100, set: (v) => { keys = true; move(v / 100); }, say: () => `${since} blows, ${Math.round(thick * 100)} percent thick${cracked ? ', cracked' : ''}` }],
  });
  stage.buttons([['Heat it', heat], ['New piece', fresh]]);
  const many = (n) => { for (let i = 0; i < n; i++) strike(); };
  // In the film the finger stays on the hammer, and several blows follow each other quickly.
  const blow = (f, n) => {
    let struck = 0;
    return f.move([CX, 48], [CX, 50], 0.4 * n, (x, y) => { const c = (y - 48) / 2 * n; keys = true; lift = (1 + Math.cos(c * TAU)) / 2; for (; struck < Math.floor(c + 0.5); struck++) strike(); });
  };
  return {
    checks: { hard: () => !stage.held && !cracked && since >= 6, crack: () => !stage.held && cracked, thin: () => !stage.held && !cracked && thick <= 0.25 },
    solve: { hard() { fresh(); many(6); stage.update(); }, crack() { fresh(); many(12); stage.update(); }, thin() { fresh(); many(7); heat(); many(7); stage.update(); } },
    film: { hard: async (f) => { await blow(f, 6); }, crack: async (f) => { await blow(f, 5); await f.wait(0.4); }, thin: async (f) => { await f.press('New piece', 0.2); await blow(f, 7); await f.press('Heat it', 0.5); await blow(f, 7); } },
  };
});
