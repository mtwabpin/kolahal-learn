// Somebody rides away from us. A hand pushes at one end of the handlebar, and the real equations of a bicycle say what follows: first the bar, then the lean.
visual('things-bike-lean', (stage) => {
  // The equations of Meijaard, Papadopoulos, Ruina and Schwab (2007) with their numbers for an ordinary bicycle with a still rider, at 5 m/s. Lean and steer, positive to the right.
  const M = [[80.81722, 2.31941332], [2.31941332, 0.29784188]], C = [[0, 33.86641391], [-0.85035641, 1.68540397]], K0 = [[-80.95, -2.59951685], [-2.59951685, -0.80329488]], K2 = [[0, 76.59734590], [0, 2.65431524]];
  const V = 5, G = 9.81, det = M[0][0] * M[1][1] - M[0][1] * M[1][0], DEG = 360 / TAU, KEEP = 5, FALL = 42; // m/s, m/s², ..., seconds that are shown, degrees
  let push = 0, q = [0, 0], w = [0, 0], time = 0, fell = 0, trail = [[0, 0, 0]], held = 0, leaned = false, touched = false;
  function small(dt) {
    const f = [0, push].map((t, i) => t - [0, 1].reduce((a, j) => a + V * C[i][j] * w[j] + (G * K0[i][j] + V * V * K2[i][j]) * q[j], 0));
    const a = [(M[1][1] * f[0] - M[0][1] * f[1]) / det, (M[0][0] * f[1] - M[1][0] * f[0]) / det];
    w = w.map((x, i) => x + a[i] * dt);
    q = q.map((x, i) => x + w[i] * dt);
  }
  const lean = () => q[0] * DEG, steer = () => q[1] * DEG;
  function step(s) {
    if (fell) { fell -= s; if (fell <= 0) { fell = 0; q = [0, 0]; w = [0, 0]; push = 0; trail = [[time, 0, 0]]; held = 0; } return; }
    for (let t = 0; t < s; t += 0.004) { small(0.004); time += 0.004; if (time - trail.at(-1)[0] > 0.045) trail.push([time, steer(), lean()]); }
    while (trail.length > 2 && trail[1][0] < time - KEEP) trail.shift();
    held = lean() >= 9 && lean() <= 22 ? held + s : 0;
    if (lean() > 8) leaned = true;
    if (Math.abs(lean()) > FALL) fell = 1.4;
  }

  const W = 360, H = 330, RX = 92, ROAD = 190, BX = 262, BY = 108, FAR = 62;
  const svg = stage.svg(W, H, 'On the left a rider from behind, on the right the handlebar from above, below a strip that records both');
  svg.add('path', { d: `M8 ${ROAD}H176`, class: 'axis' });
  svg.add('path', { d: `M${RX} ${ROAD}V34`, class: 'f dashed' });
  svg.add('text', { x: RX, y: 20, class: 'middle' }, 'from behind');
  svg.add('text', { x: BX, y: 20, class: 'middle' }, 'the bar, from above');
  const rider = svg.group();
  rider.add('ellipse', { cx: 0, cy: -31, rx: 4, ry: 30, class: 'f', style: 'fill:var(--card);stroke-width:4' });
  rider.add('path', { d: 'M-11 -66L-16 -42L-12 -18M11 -66L17 -50L12 -32', class: 'c', style: 'stroke-width:9' });
  rider.add('path', { d: 'M-27 -76H27', class: 'f', style: 'stroke-width:4.5' });
  rider.add('path', { d: 'M-12 -66L-17 -108H17L12 -66Z', class: 'c area', style: 'stroke-width:8;fill-opacity:1;fill:var(--card)' });
  rider.add('path', { d: 'M-12 -66L-17 -108H17L12 -66Z', class: 'c area plain' });
  rider.add('path', { d: 'M-19 -106L-29 -90L-26 -77M19 -106L29 -90L26 -77', class: 'c', style: 'stroke-width:7' });
  rider.add('circle', { cy: -130, r: 12, class: 'c dot' });
  const arc = svg.add('path', { class: 'c bold' }), leanText = svg.add('text', { y: 210, x: RX, class: 'c strong middle' });
  // From above: forward is up.
  svg.add('path', { d: `M${BX} ${BY + 74}V34`, class: 'f dashed' });
  svg.add('path', { d: `M${BX} ${BY + 74}V${BY}`, class: 'f', style: 'stroke-width:7;stroke-opacity:.5' });
  const top = svg.group();
  top.add('rect', { x: -5, y: -62, width: 10, height: 56, rx: 5, class: 'b area' });
  top.add('path', { d: `M${-FAR} 12Q${-FAR + 14} 0 -18 0H18Q${FAR - 14} 0 ${FAR} 12`, class: 'b', style: 'stroke-width:6' });
  const hand = svg.arrow('e heavy'), halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  const steerText = svg.add('text', { y: 210, x: BX, class: 'b strong middle' });
  // The strip.
  const TOP = 226, BOTTOM = 318, MID = (TOP + BOTTOM) / 2, TX = (t) => 52 + (t - time + KEEP) / KEEP * 292, TY = (d) => MID + limit(d, -43, 43); // a unit for each degree, as the two pictures above show them
  svg.add('rect', { x: 48, y: TOP, width: 304, height: BOTTOM - TOP, rx: 8, class: 'grid' });
  svg.add('path', { d: `M48 ${MID}H352`, class: 'grid' });
  svg.add('text', { x: 42, y: TOP + 14, class: 'end' }, 'left');
  svg.add('text', { x: 42, y: BOTTOM - 5, class: 'end' }, 'right');
  svg.add('text', { x: 58, y: TOP + 15, class: 'b' }, 'bar');
  svg.add('text', { x: 84, y: TOP + 15, class: 'c' }, 'lean');
  const lines = [svg.add('path', { class: 'c bold' }), svg.add('path', { class: 'b bold' })];
  const side = (d) => (Math.abs(d) < 0.5 ? 'straight' : `${say(Math.abs(d), 0)}° ${d < 0 ? 'left' : 'right'}`);
  /** Where the hand is: at the right end of the bar, and ahead of it or behind it by how hard it pushes. */
  const end = () => { const a = limit(steer() * 3, -50, 50) / DEG; return [BX + FAR * Math.cos(a) - 12 * Math.sin(a), BY + FAR * Math.sin(a) + 12 * Math.cos(a)]; };
  const handAt = () => [BX + FAR, BY + 12 + push * 46];
  function draw() {
    const l = fell ? Math.sign(lean()) * 78 : lean(), s = steer();
    svg.set(rider.root, { transform: `translate(${RX} ${ROAD}) rotate(${round(l, 1)})` });
    const a = limit(l, -60, 60) / DEG;
    svg.set(arc, { d: Math.abs(l) < 1 ? '' : `M${RX} ${ROAD - 154}A154 154 0 0 ${l > 0 ? 1 : 0} ${round(RX + 154 * Math.sin(a), 1)} ${round(ROAD - 154 * Math.cos(a), 1)}` });
    svg.set(leanText, {}, fell ? 'fallen' : `lean: ${side(l)}`);
    svg.set(top.root, { transform: `translate(${BX} ${BY}) rotate(${round(limit(s * 3, -50, 50), 1)})` });
    svg.set(steerText, {}, `bar: ${side(s)}`);
    const [x, y] = handAt(), [ex, ey] = end();
    hand.to(ex, ey, x, y, 13);
    hand.show(Math.abs(push) > 0.04);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: round(y, 1) });
    [2, 1].forEach((k, i) => svg.set(lines[i], { d: trail.filter(([t]) => t >= time - KEEP).map((p, n) => `${n ? 'L' : 'M'}${round(TX(p[0]), 1)} ${round(TY(p[k] * (k === 1 ? 3 : 1)), 1)}`).join('') }));
  }
  stage.drawn(draw);
  const setPush = (v, own = false) => {
    if (fell) return;
    const next = limit(Math.round(v * 20) / 20, -1, 1);
    touched = own;
    if (stage.calm && next !== push) { push = next; step(next ? 1 : 8); } else push = next;
  };
  stage.handle({ at: handAt, way: 'upright', to: (_, y) => setPush((y - BY - 12) / 46, true), axes: [{ label: 'The hand at the right end of the bar: push forward or pull back', min: -1, max: 1, step: 0.05, get: () => push, set: (v) => setPush(v), say: (v) => (v === 0 ? 'lets go' : `${v < 0 ? 'pushes' : 'pulls'} ${say(Math.abs(v) * 100, 0)}%`) }] });
  let turn = 0;
  // A little slower than life, so that an eye can follow.
  stage.motion((s) => {
    if (touched && !stage.held) { push = 0; touched = false; } // a finger that lets go lets the bar go
    step(s * 0.75);
    if (++turn % 5) draw(); else stage.update();
  }, { held: false });
  stage.buttons([['Ride upright again', () => { [push, q, w, fell, held, trail] = [0, [0, 0], [0, 0], 0, 0, [[time, 0, 0]]]; }]]);
  const run = (p, s) => { push = p; for (let t = 0; t < s && !fell; t += 0.02) step(0.02); };
  const film = (p, s) => async (m) => { await m.set(0, p); await m.wait(s); };
  return {
    checks: {
      right: () => !fell && lean() >= 8,
      upright: () => leaned && !fell && push === 0 && Math.abs(lean()) < 4 && Math.abs(w[0]) < 0.1,
      bend: () => !fell && held >= 2,
    },
    solve: {
      right: () => { run(-1, 0.75); stage.update(); },
      upright: () => { leaned = true; run(0, 7); stage.update(); },
      bend: () => { run(-0.5, 3.1); stage.update(); },
    },
    film: { right: film(-0.5, 1.5), upright: film(0, 7.5), bend: film(-0.5, 4) },
  };
});
