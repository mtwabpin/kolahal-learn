// A small sailing boat from above. The finger turns the bow and pulls in the sail. The forces and the speed are calculated from the wind that the boat itself feels, and with them the zigzag to a buoy that lies upwind.
visual('things-boats-upwind', (stage) => {
  const WIND = 6, SAIL = 11, AIR = 1.2, DEG = TAU / 360; // m/s, m², kg/m³
  let bow = 80, boom = 88;
  const sailed = new Set(); // the sides of the wind on which the boat has run
  /** How a sail lifts and drags at an angle to the wind: it lifts best around 18 degrees, and beyond that the flow breaks away. */
  const lifts = (a) => (a <= 0 ? 0 : a < 18 ? 1.45 * Math.sin(a / 18 * TAU / 4) : a < 34 ? 1.45 - 0.4 * (a - 18) / 16 : 1.05 * Math.sin(2 * a * DEG) / Math.sin(68 * DEG)), drags = (a) => (a <= 0 ? 0.1 : 0.06 + 0.12 * lifts(a) ** 2 + 1.1 * Math.sin(a * DEG) ** 2);
  /** The forces at [v] meters a second: forward and to the side, in newtons. */
  function forces(v, h = Math.abs(bow), out = boom) {
    // The wind over the boat: the true one, less the boat's own motion. Along the boat (from ahead) and across.
    const ahead = WIND * Math.cos(h * DEG) + v, across = WIND * Math.sin(h * DEG), from = Math.atan2(across, ahead), q = AIR / 2 * SAIL * (ahead ** 2 + across ** 2), a = from / DEG - out;
    const [l, d] = [q * lifts(a), q * drags(a)], hull = AIR / 2 * 1.5 * (ahead ** 2 + across ** 2); // the hull and the mast are in the wind too
    return { on: a, forward: l * Math.sin(from) - (d + hull) * Math.cos(from), side: l * Math.cos(from) + d * Math.sin(from) };
  }
  /** What the water holds against it: more with speed, steeply near the speed of its own waves, and more when the keel has to push sideways. */
  const water = (v, side) => 9 * v * v + 0.35 * v ** 5 + 0.0007 * side * side / Math.max(v * v, 0.3);
  function speed(h = Math.abs(bow), out = boom) {
    let best = 0;
    // The fastest at which the sail still pulls as hard as the water holds.
    for (let v = 6; v > 0.15; v -= 0.05) { const f = forces(v, h, out); if (f.forward > water(v, f.side)) { best = v; break; } }
    return best;
  }
  let most = 0;
  for (let h = 30; h < 70; h++) for (let b = 4; b < 40; b += 2) most = Math.max(most, speed(h, b) * Math.cos(h * DEG));

  const W = 360, H = 316, CX = 124, CY = 172, side = () => (bow < 0 ? -1 : 1);
  const svg = stage.svg(W, H, 'A sailing boat from above with its sail and the forces on it. At the right the way to a buoy that lies upwind');
  svg.add('rect', { x: 2, y: 2, width: 244, height: H - 4, rx: 12, class: 'a area plain', style: 'fill-opacity:.1' });
  svg.add('rect', { x: 254, y: 2, width: 104, height: H - 4, rx: 12, class: 'a area plain', style: 'fill-opacity:.1' });
  const gusts = svg.add('path', { class: 'f', style: 'stroke-opacity:.6' });
  for (const x of [28, 216]) { const a = svg.arrow('f bold'); a.to(x, 10, x, 42); }
  svg.add('text', { x: 122, y: 22, class: 'middle' }, 'wind');
  const shut = svg.add('path', { class: 'c area plain', style: 'fill-opacity:.16' });
  const boat = svg.group();
  boat.add('path', { d: 'M0 -62C17 -36 23 -8 20 28L13 50H-13L-20 28C-23 -8 -17 -36 0 -62Z', class: 'f area bold' });
  boat.add('path', { d: 'M0 -12V18', class: 'f', style: 'stroke-width:6;stroke-opacity:.5' });
  const cloth = svg.add('path', { class: 'e', style: 'stroke-width:5' }), spar = svg.add('path', { class: 'f bold' });
  const push = svg.arrow('a heavy'), hold = svg.arrow('d heavy'), go = svg.arrow('b heavy'), ghost = svg.add('path', { class: 'f dashed' });
  const [pushText, holdText] = [['a', 'sail'], ['d', 'keel']].map(([c, t]) => svg.add('text', { class: `${c} strong middle` }, t));
  const grips = [svg.add('circle', { r: 14, class: 'f halo' }), svg.add('circle', { r: 8, class: 'f grip' }), svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const way = svg.add('path', { class: 'b bold' });
  svg.add('path', { d: 'M299 40h14l-4 -16h-6Z', class: 'c area bold' });
  const little = svg.add('path', { d: 'M0 -9L5 7H-5Z', class: 'f solid' });
  svg.add('text', { x: 306, y: 18, class: 'middle' }, 'the buoy');
  const time = [0, 1].map((i) => svg.add('text', { x: 306, y: 284 + i * 19, class: 'strong middle' }));
  const dir = (deg) => [Math.sin(deg * DEG), -Math.cos(deg * DEG)], on = (deg, r, [x, y] = [CX, CY]) => { const d = dir(deg); return [x + d[0] * r, y + d[1] * r]; };
  let now, v = 0, blow = 0;
  function streaks() {
    let d = '';
    for (let i = 0; i < 9; i++) { const x = 16 + i * 27, y = (i * 97 + blow * 34) % 330 - 20; if (x > 108 && x < 140 && y < 40) continue; d += `M${x} ${round(Math.max(4, y), 1)}V${round(limit(y + 20, 4, H - 6), 1)}`; }
    svg.set(gusts, { d });
  }
  const fine = () => v * Math.cos(bow * DEG) >= most * 0.975;
  function draw() {
    v = speed();
    if (v >= 1) sailed.add(side());
    now = forces(v);
    streaks();
    svg.set(shut, { d: `M${CX} ${CY}L${on(-35, 148).join(' ')}A148 148 0 0 1 ${on(35, 148).join(' ')}Z` });
    boat.root.setAttribute('transform', `translate(${CX} ${CY}) rotate(${round(bow, 1)})`);
    const mast = on(bow, 22), aft = bow + 180 - side() * boom, tip = on(aft, 66, mast), slack = now.on <= 0;
    // The sail bulges to the side away from the wind, or flaps.
    const lee = dir(aft - side() * 90), mid = [(mast[0] + tip[0]) / 2, (mast[1] + tip[1]) / 2], bulge = slack ? 0 : 17, p = (q) => q.map((n) => round(n, 1)).join(' ');
    const third = (k) => [mast[0] + (tip[0] - mast[0]) * k, mast[1] + (tip[1] - mast[1]) * k], off = (q, k) => [q[0] + lee[0] * k, q[1] + lee[1] * k];
    svg.set(cloth, { d: slack ? `M${p(mast)}C${p(off(third(0.2), 14))} ${p(off(third(0.35), -14))} ${p(mid)}S${p(off(third(0.8), -13))} ${p(tip)}` : `M${p(mast)}Q${p(off(third(0.4), bulge * 1.5))} ${p(tip)}` });
    svg.set(spar, { d: `M${p(mast)}L${p(tip)}` });
    // Forces. The sail's sum, the keel's to the side, and what is left of both: forward.
    const K = 0.19, head = dir(bow), cross = dir(bow + side() * 90), f = now.forward, s = now.side, start = [CX, CY], ends = [CX + (head[0] * f + cross[0] * s) * K, CY + (head[1] * f + cross[1] * s) * K];
    const pulls = !slack && Math.hypot(f, s) > 30;
    push.to(...start, ...(pulls ? ends : start));
    hold.to(...start, ...(pulls ? [CX - cross[0] * s * K, CY - cross[1] * s * K] : start));
    const fore = [CX + head[0] * f * K, CY + head[1] * f * K];
    go.to(...start, ...(pulls && f > 20 ? fore : start));
    svg.set(ghost, { d: pulls && f > 20 ? `M${p(ends)}L${p(fore)}` : '' });
    for (const [t, on_, q, extra] of [[pushText, pulls && s * K > 30, ends, [cross[0] * 20, cross[1] * 14 + 5]], [holdText, pulls && s * K > 30, [CX - cross[0] * s * K, CY - cross[1] * s * K], [-cross[0] * 20, -cross[1] * 14 + 5]]]) { svg.show(t, on_); svg.set(t, { x: limit(q[0] + extra[0], 24, 222), y: limit(q[1] + extra[1], 58, H - 10) }); }
    const nose = on(bow, 82);
    for (const e of grips.slice(0, 2)) svg.set(e, { cx: nose[0], cy: nose[1] });
    for (const e of grips.slice(2)) svg.set(e, { cx: tip[0], cy: tip[1] });
    // The way to the buoy: legs to one side and the other, each as steep as the course.
    const up = v * Math.cos(bow * DEG), LOW = 262, TOP = 44, far = LOW - TOP, can = up > 0.15;
    let d = `M306 ${LOW}`, x = 306, y = LOW;
    if (can) {
      const all = far * Math.tan(Math.abs(bow) * DEG), n = Math.max(1, Math.ceil(all / 76)), leg = all / n;
      for (let i = 0; i <= n; i++) { const l = i === 0 || i === n ? leg / 2 : leg; x += (i % 2 ? -1 : 1) * side() * l; y -= l / Math.tan(Math.max(0.5, Math.abs(bow)) * DEG); d += `L${round(x, 1)} ${round(y, 1)}`; }
    }
    svg.set(way, { d: can ? d : '' });
    svg.set(little, { transform: `translate(306 ${LOW}) rotate(${round(bow)})` });
    svg.set(time[0], {}, can ? `${say(500 / up / 60, 1)} min` : 'never');
    svg.set(time[1], { class: 'middle', style: 'font-weight:400' }, can ? 'for 500 m' : 'gets there');
  }
  stage.drawn(draw);
  stage.numbers(() => `Bow **${Math.abs(bow)}°** from the wind | ${now.on <= 0 ? 'the sail flaps | ' : ''}[b:Forward] with **${say(v, 1)} m/s** | toward the wind ${say(Math.max(0, v * Math.cos(bow * DEG)), 1)} m/s`);
  const steer = (a) => { bow = limit(Math.round(a), -170, 170); }, pull = (a) => { boom = limit(Math.round(a), 4, 88); };
  stage.handle({
    at: () => on(bow, 82), to: (x, y) => { if (Math.hypot(x - CX, y - CY) > 12) steer(Math.atan2(x - CX, CY - y) / DEG); },
    axes: [{ label: 'The bow', min: -170, max: 170, step: 1, get: () => bow, set: steer, say: (a) => `${Math.abs(a)} degrees from the wind, to the ${a < 0 ? 'left' : 'right'}` }],
  });
  stage.handle({
    at: () => on(bow + 180 - side() * boom, 66, on(bow, 22)),
    to: (x, y) => { const m = on(bow, 22), a = Math.atan2(x - m[0], m[1] - y) / DEG, by = ((bow + 180 - a) * side() % 360 + 540) % 360 - 180; pull(by < -90 ? 88 : by); },
    axes: [{ label: 'How far out the sail is', min: 4, max: 88, step: 1, get: () => boom, set: pull, say: (a) => `${a} degrees from the middle of the boat` }],
  });
  stage.motion((s) => { blow += s; streaks(); });
  const best = (h) => { let b = [0, 4]; for (let k = 4; k < 88; k++) { const w = speed(Math.abs(h), k); if (w > b[0]) b = [w, k]; } return b[1]; };
  const put = (h) => () => { bow = h; boom = best(h); stage.update(); };
  const top = () => { let b = [0, 45]; for (let h = 30; h < 70; h++) { const u = speed(h, best(h)) * Math.cos(h * DEG); if (u > b[0]) b = [u, h]; } return b[1]; };
  return {
    checks: { run: () => Math.abs(bow) >= 75 && Math.abs(bow) <= 115 && v >= 2.4, near: () => Math.abs(bow) <= 42 && v >= 1, best: fine, other: () => sailed.size === 2 && v * Math.cos(bow * DEG) >= most * 0.85 },
    solve: { run: put(90), near: put(40), best: () => put(top())(), other: () => { const to = -side() * top(); put(-to)(); put(to)(); } },
  };
});
