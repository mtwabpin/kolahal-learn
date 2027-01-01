// A disk that fills from its rim inward. One track is unrolled under it: the further in, the shorter it is, and a turn always takes the same time.
visual('computers-disk-rim', (stage) => {
  const W = 360, H = 296, CX = 122, CY = 118, S = 2.4, OUT = 45, IN = 20, SPEED = 5, TURN = 60000 / 7200, BLOCKS = 18, LEFT = 14, LONG = W - 2 * LEFT, INK = 'stroke:none;fill:var(--text)';
  let r = 45, spin = 0; // r: the track under the head, in mm. All outside of it is full

  // ---- What the track holds ----

  const full = (q = r) => (OUT * OUT - q * q) / (OUT * OUT - IN * IN); // the share of the surface outside
  const speed = (q = r) => q * SPEED; // MB/s: what a track holds goes with its length, and a turn always takes 8.3 ms

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A disk from above, full from the rim up to the head, how fast it reads there, and the track under the head unrolled to a line'), g = svg.group();
  const ring = (a, b) => `M${CX - a} ${CY}a${a} ${a} 0 1 0 ${2 * a} 0a${a} ${a} 0 1 0 ${-2 * a} 0M${CX - b} ${CY}a${b} ${b} 0 1 1 ${2 * b} 0a${b} ${b} 0 1 1 ${-2 * b} 0`;
  const PL = 268, PR = 342, PT = 62, PB = 172, PX = (f) => PL + f * (PR - PL), PY = (v) => PB - v / 240 * (PB - PT);
  stage.drawn(() => {
    g.clear();
    const R = r * S;
    g.add('circle', { cx: CX, cy: CY, r: OUT * S, class: 'f area' });
    if (r < OUT) g.add('path', { d: ring(OUT * S, R), class: 'a area plain' });
    for (const q of [40, 35, 30, 25, 20]) g.add('circle', { cx: CX, cy: CY, r: q * S, class: 'f', style: 'stroke-opacity:.4' });
    g.add('circle', { cx: CX, cy: CY, r: 22, class: 'f solid', style: 'fill-opacity:.35' });
    g.add('circle', { cx: CX, cy: CY, r: R, class: 'b heavy' });
    // A mark goes round, and along the unrolled track at the same time.
    const a = -spin * TAU;
    g.add('circle', { cx: CX + R * Math.cos(a), cy: CY + R * Math.sin(a), r: 5, class: 'b solid plain' });
    g.add('circle', { cx: CX + R, cy: CY, r: 14, class: 'e halo' });
    g.add('circle', { cx: CX + R, cy: CY, r: 8, class: 'e grip' });
    // How fast it is, over how full it is.
    g.add('text', { x: PR, y: 18, class: 'end' }, 'MB each second');
    g.add('text', { x: PR, y: 42, class: 'strong end b', style: 'font-size:20px' }, Math.round(speed()));
    g.add('path', { d: `M${PL} ${PT}V${PB}H${PR}`, class: 'axis' });
    let d = '';
    for (let k = 0; k <= 24; k++) { const q = OUT - (OUT - IN) * k / 24; d += `${k ? 'L' : 'M'}${PX(full(q)).toFixed(1)} ${PY(speed(q)).toFixed(1)}`; }
    g.add('path', { d, class: 'b bold' });
    g.add('circle', { cx: PX(full()), cy: PY(speed()), r: 6, class: 'e solid plain' });
    g.add('text', { x: PL, y: PB + 16 }, 'empty');
    g.add('text', { x: PR, y: PB + 16, class: 'end' }, 'full');
    g.add('text', { x: LEFT, y: 250, class: 'strong' }, 'This track, unrolled');
    g.add('text', { x: W - LEFT, y: 250, class: 'end' }, 'one turn: 8.3 ms');
    const long = LONG * r / OUT, step = LONG / BLOCKS;
    g.add('rect', { x: LEFT, y: 260, width: LONG, height: 24, rx: 4, class: 'f dashed', style: 'stroke-opacity:.6' });
    g.add('rect', { x: LEFT, y: 260, width: long, height: 24, rx: 4, class: 'b area bold' });
    for (let k = 1; k * step < long - 1; k++) g.add('path', { d: `M${LEFT + k * step} 264v16`, class: 'b' });
    g.add('path', { d: `M${LEFT + long * spin} 256v32`, class: 'b heavy' });
  });

  // ---- What can be moved ----

  const turn = stage.motion((seconds) => {
    spin += seconds / 2;
    if (spin >= 1) { spin = 0; turn.rest(); }
    stage.draw();
  }, { held: false });
  const set = (v) => { const q = limit(Math.round(v * 2) / 2, IN, OUT); if (q !== r) { r = q; if (!stage.calm) turn.go(); } };
  stage.handle({
    at: () => [CX + r * S, CY], way: 'sideways', to: (x) => set((x - CX) / S),
    axes: [{ label: 'Distance of the head from the middle, in mm', min: IN, max: OUT, step: 0.5, get: () => r, set }],
  });
  stage.numbers(() => `Track at **${say(r)} mm** | [a:full] **${Math.round(full() * 100)}%**`);
  const go = (q) => () => { r = q; stage.update(); };
  return {
    checks: { half: () => !stage.held && Math.abs(full() - 0.5) < 0.03, two: () => !stage.held && r === 30, end: () => !stage.held && r === IN },
    solve: { half: go(35), two: go(30), end: go(IN) },
  };
});
