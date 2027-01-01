// A spinning wheel on one end of an axle that rests on a stand, and a weight on the other. A weight that pulls one side down doesn't tip the axle: it turns the arrow of angular momentum sideways.
visual('physics-tops-stays-up', (stage) => {
  const G = 10, MASS = 2, EVEN = 20, INERTIA = 0.05, WHEEL = 48, FAR = 74; // kg of the weight, the cm where it balances the wheel, kg m² of the wheel; its radius and place in units of the drawing
  const W = 360, H = 262, CX = 180, CY = 108, CM = 3.1, FLAT = 0.38, MOST = 0.42; // FLAT: how flat circles look from a little above. MOST: how far the axle can tip
  let far = 30, rate = 10, around = -0.5, tip = 0, phase = 0.3;
  // ---- The numbers ----
  const torque = () => MASS * G * (far - EVEN) / 100, L = () => INERTIA * TAU * rate; // N m: more than 0 when the weight is the heavier side
  const drift = () => rate ? torque() / L() : 0, period = () => TAU / Math.abs(drift());
  // ---- In space: x to the right, y away from the eye, z up ----
  const u = () => [Math.cos(around) * Math.cos(tip), Math.sin(around) * Math.cos(tip), Math.sin(tip)], v = () => [-Math.sin(around), Math.cos(around), 0];
  const see = ([x, y, z]) => [CX + x, CY - y * FLAT - z], sum = (...list) => [0, 1, 2].map((i) => list.reduce((t, [k, a]) => t + k * a[i], 0));
  const svg = stage.svg(W, H, 'A spinning wheel and a weight on the two ends of an axle that rests on a stand, seen a little from above, with an arrow for the angular momentum');
  const track = svg.add('ellipse', { cx: CX, cy: CY, rx: 142, ry: 142 * FLAT, class: 'a dashed', style: 'stroke-opacity:.5' });
  svg.add('path', { d: `M${CX - 34} 254L${CX} ${CY + 3}L${CX + 34} 254Z`, class: 'f area' });
  const back = svg.group(), axle = svg.add('path', { class: 'f heavy' }), front = svg.group();
  const wheel = [back, front].map((g) => ({ g, disc: g.add('path', { class: 'a area bold' }), spokes: g.add('path', { class: 'a' }), rim: g.add('path', { class: 'a heavy' }) })), load = [back, front].map((g) => g.add('circle', { r: 15, class: 'b dot' }));
  svg.add('circle', { cx: CX, cy: CY, r: 5, class: 'dot' });
  const arrow = svg.arrow('a heavy'), name = svg.add('text', { class: 'a strong middle' }, 'L'), turn = svg.arrow('c heavy');
  const dot = (p) => see(p).map((n) => round(n, 1)).join(' ');
  stage.drawn(() => {
    const a = u(), b = v(), up = [-Math.sin(tip) * Math.cos(around), -Math.sin(tip) * Math.sin(around), Math.cos(tip)], mid = sum([FAR, a]), at = sum([-far * CM, a]);
    const spot = (w, r = WHEEL) => sum([1, mid], [r * Math.cos(w), b], [r * Math.sin(w), up]);
    const circle = `M${Array.from({ length: 41 }, (_, i) => dot(spot(i / 40 * TAU))).join('L')}Z`, near = a[1] < 0; // whether the wheel is on the side of the eye
    wheel.forEach((w, i) => {
      svg.show(w.g, true);
      const on = (i === 1) === near;
      for (const e of [w.disc, w.spokes, w.rim]) svg.show(e, on);
      if (!on) return;
      svg.set(w.disc, { d: circle }); svg.set(w.rim, { d: circle });
      svg.set(w.spokes, { d: [0, 1, 2].map((k) => `M${dot(spot(phase + k * TAU / 6))}L${dot(spot(phase + k * TAU / 6 + TAU / 2))}`).join('') });
    });
    load.forEach((e, i) => { svg.show(e, (i === 1) !== near); const [x, y] = see(at); svg.set(e, { cx: x, cy: y }); });
    svg.set(axle, { d: `M${dot(sum([-38 * CM, a]))}L${dot(sum([FAR + 8, a]))}` });
    const long = 54 + rate * 1.3, from = sum([FAR + 6, a]), to = sum([FAR + 6 + (rate ? long - 20 : 0), a]), [x2, y2] = see(to);
    if (rate) arrow.to(...see(from), x2, y2, 13); else arrow.show(false);
    // Too short to see when the axle points at the eye: it is drawn as it is.
    const d = Math.sign(torque()), go = Math.min(46, 18 + Math.abs(torque()) * 10);
    // The letter stands beyond the tip, on the side away from the red arrow.
    const [x3, y3] = see(sum([1, to], [-d * go, b])), far3 = Math.hypot(x3 - x2, y3 - y2) || 1, [x1, y1] = see(from), far1 = Math.hypot(x2 - x1, y2 - y1) || 1;
    svg.show(name, rate > 0); svg.set(name, { x: x2 + (x2 - x1) / far1 * (d ? 7 : 13) - (x3 - x2) / far3 * 13, y: y2 + 5 + (y2 - y1) / far1 * (d ? 7 : 13) - (y3 - y2) / far3 * 13 });
    const show = rate > 0 && d !== 0;
    if (show) { turn.to(x2, y2, x3, y3, 11); } else turn.show(false);
    svg.show(track, rate > 0);
  });
  stage.numbers(() => rate === 0 ? (torque() ? 'The wheel stands still: the heavier side goes down' : 'The wheel stands still, and the sides balance') : torque() === 0 ? 'The sides balance: the axle stays as it is' : `once around in ≈ **${say(period(), 1)} s**, ${torque() > 0 ? 'clockwise' : 'counterclockwise'} from above`);
  stage.slider({ label: 'Weight, from the stand', color: 'b', min: 10, max: 35, step: 1, get: () => far, set: (x) => { far = x; settle(); }, say: (x) => `${x} cm` });
  stage.slider({ label: 'Spin of the wheel', color: 'a', min: 0, max: 20, step: 5, get: () => rate, set: (x) => { rate = x; settle(); }, say: (x) => x ? `${x} turns/s` : 'stands still' });
  const aim = () => rate ? 0 : Math.sign(torque()) * MOST;
  function settle() { if (stage.calm) { tip = aim(); } }
  stage.motion((s) => {
    around -= drift() * s; phase += rate * s * 0.9;
    const to = aim(), by = s * (rate ? 1.2 : 0.25 + Math.abs(tip) * 2.5);
    if (rate || torque()) tip = tip < to ? Math.min(to, tip + by) : Math.max(to, tip - by);
    stage.update();
  });
  const go = (f, r) => () => { far = f; rate = r; settle(); stage.update(); };
  return {
    checks: { still: () => rate > 0 && far === EVEN, back: () => rate > 0 && far <= 17, slow: () => far === 10 && rate === 20, falls: () => rate === 0 && far !== EVEN && Math.abs(tip) >= MOST - 0.02 },
    solve: { still: go(20, 10), back: go(10, 10), slow: go(10, 20), falls: () => { far = 10; rate = 0; if (stage.calm) settle(); stage.update(); } },
  };
});
