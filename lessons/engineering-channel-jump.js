// Water shoots out under a gate and jumps up where the push of the deeper water downstream holds it. The jet's depth along the bed, the jump and its loss are calculated.
visual('engineering-channel-jump', (stage) => {
  const G = 9.81, HIGH = 3, N = 0.014, SHARE = 0.61, LONG = 40, STEP = 0.25; // m behind the gate, Manning's n, how far the jet contracts, m of bed
  let gate = 0.4, tail = 1.1, phase = 0;
  const froude = (q, y) => q / Math.sqrt(G * y ** 3), partner = (q, y) => y / 2 * (Math.sqrt(1 + 8 * froude(q, y) ** 2) - 1);
  /** The jet slows along the level bed and gets deeper. The jump stands where its partner depth is the depth downstream. */
  function find() {
    const y0 = SHARE * gate, q = y0 * Math.sqrt(2 * G * (HIGH - y0)), jet = [y0];
    if (partner(q, y0) < tail - 0.004) return { q, jet, at: 0, drowned: true };
    for (let x = 0; x < LONG; x += STEP) {
      const y = jet.at(-1), lost = (N * q / y) ** 2 / y ** (4 / 3);
      if (partner(q, y) <= tail) {
        const f = froude(q, y), before = y + (q / y) ** 2 / 2 / G;
        return { q, jet, at: x, y, f, loss: (tail - y) ** 3 / (4 * y * tail) / before };
      }
      jet.push(y + STEP * lost / (f2(q, y) - 1));
    }
    return { q, jet, at: LONG, gone: true };
  }
  const f2 = (q, y) => froude(q, y) ** 2;
  let now = find();
  const W = 360, H = 250, GATE = 62, M = 7.1, FLOOR = 212, V = 54, X = (m) => GATE + m * M, Y = (m) => FLOOR - m * V, MARK = 20;
  const svg = stage.svg(W, H, 'A channel from the side. Left a deep pool behind a gate, then a thin fast jet along the bed, then a foaming jump up to deeper water');
  const pool = svg.add('path', { d: `M0 ${Y(HIGH)}H${GATE}V${FLOOR}H0Z`, class: 'a area plain' }), water = svg.add('path', { class: 'a area plain' }), top = svg.add('path', { class: 'a bold' });
  svg.add('path', { d: `M0 ${Y(HIGH)}H${GATE - 2}`, class: 'a bold' });
  const foam = svg.add('path', { class: 'c bold' }), dots = svg.add('path', { class: 'f', style: 'stroke-width:4' });
  svg.add('path', { d: `M0 ${FLOOR + 2}H${W}`, class: 'f heavy' });
  for (const m of [10, 20, 30, 40]) svg.add('text', { x: X(m), y: FLOOR + 20, class: 'middle' }, m);
  svg.add('text', { x: X(5), y: FLOOR + 20, class: 'middle' }, 'meters');
  svg.add('path', { d: `M${X(MARK)} ${FLOOR + 24}v8m-5 -3l5 -6l5 6`, class: 'e bold' });
  const board = svg.add('path', { class: 'd', style: 'stroke-width:7;stroke-linecap:butt' }), says = svg.add('text', { x: W - 6, y: 20, class: 'strong end' }), second = svg.add('text', { x: W - 6, y: 39, class: 'end' });
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  const GY = () => 66 - (gate - 0.2) * V;
  function draw() {
    const { jet, at, drowned, gone } = now, y0 = jet[0], list = [[GATE, Y(gate)], [GATE + 5, Y((gate + y0) / 2)]];
    jet.forEach((y, i) => { if (i % 4 === 0 || i === jet.length - 1) list.push([Math.max(GATE + 8, X(i * STEP)), Y(y)]); });
    const start = list.at(-1)[0], long = drowned ? 30 : Math.min(6 * tail * M, 60);
    if (drowned) list.splice(1, list.length, [GATE, Y(tail * 0.86)], [GATE + 40, Y(tail)], [W, Y(tail)]);
    else if (!gone) { for (let i = 1; i <= 10; i++) { const p = i / 10; list.push([start + long * p, Y(jet.at(-1) + (tail - jet.at(-1)) * Math.sin(p * Math.PI / 2))]); } list.push([W, Y(tail)]); }
    else list.push([W, Y(jet.at(-1))]);
    const d = list.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L');
    svg.set(water, { d: `M${GATE} ${FLOOR}L${d}V${FLOOR}Z` });
    svg.set(top, { d: `M${d}` });
    // Rollers in the jump: three small turns under its slope.
    svg.show(foam, !gone);
    const from = drowned ? GATE + 8 : start, size = Math.max(4, (tail - (drowned ? gate : jet.at(-1))) * V * 0.17);
    svg.set(foam, { d: [0.3, 0.58, 0.86].map((p, k) => { const x = from + long * p, y = Y((drowned ? gate : jet.at(-1)) + (tail - (drowned ? gate : jet.at(-1))) * (0.42 + 0.1 * k)), a0 = phase * TAU + k * 2; return `M${Array.from({ length: 14 }, (_, i) => { const a = a0 - i / 13 * TAU * 0.8; return `${round(x + size * Math.cos(a), 1)} ${round(y + size * Math.sin(a), 1)}`; }).join('L')}`; }).join('') });
    let s = '';
    if (!drowned) for (let x = phase * 3; x < Math.min(at, LONG); x += 3) s += `M${round(X(x) + 8, 1)} ${round(Y(y0 * 0.55), 1)}h.01`;
    svg.set(dots, { d: s });
    svg.set(board, { d: `M${GATE} ${GY()}V${Y(gate)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: GATE, cy: GY() });
    svg.set(says, { class: `strong end ${drowned ? 'a' : 'c'}` }, drowned ? 'The jump is drowned' : gone ? 'Swept out of the picture' : `Jump ${say(at, 0)} m behind the gate`);
    svg.set(second, {}, drowned ? 'deep water covers the jet' : gone ? 'the jet rushes on' : `it takes ${say(now.loss * 100, 0)}% of the energy`);
  }
  stage.motion((s) => { phase = (phase + s * 1.1) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => (now.drowned || now.gone ? `[d:Gate] ${say(gate)} m open | [a:Downstream] ${say(tail)} m deep` : `Before: ${say(now.y)} m, Fr ≈ ${say(now.f, 1)} | After: [a:${say(tail)} m], Fr ≈ ${say(froude(now.q, tail))}`));
  const setG = (m) => { gate = limit(snap(m, 0.05), 0.2, 0.8); now = find(); };
  stage.handle({ at: () => [GATE, GY()], way: 'upright', to: (x, y) => setG(0.2 + (66 - y) / V), axes: [{ label: 'Opening of the gate', min: 0.2, max: 0.8, step: 0.05, get: () => gate, set: setG, say: (m) => `${say(m)} meters` }] });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Depth downstream', color: 'a', min: 0.8, max: 2, step: 0.01, get: () => tail, set: (v) => { tail = v; now = find(); }, say: (v) => `${say(v)} m` });
  const go = (a, t) => () => { gate = a; tail = t; now = find(); stage.update(); }, free = () => !stage.held && !sliding, stands = () => free() && !now.drowned && !now.gone;
  return {
    checks: {
      mark: () => stands() && gate === 0.4 && Math.abs(now.at - MARK) <= 3,
      near: () => stands() && gate === 0.4 && now.at <= 4,
      half: () => stands() && now.loss >= 0.5,
    },
    solve: { mark: go(0.4, 1.32), near: go(0.4, 1.49), half: go(0.2, 1.05) },
  };
});
