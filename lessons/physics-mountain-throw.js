// Newton's mountain: a ball is thrown sideways from very high up. Faster and faster, it lands further round, and then not at all.
visual('physics-mountain-throw', (stage) => {
  // Distances are in those of the mountain's top from the center, speeds in the speed of a circle there (7.9 km/s).
  const ROUND = 7.9, GROUND = 0.9, MOST = 12, MINUTES = 84.4; // MINUTES: once around at that speed
  let v = 3, thrown = false, angle = 0, landed = false, before = [];
  const u = () => v / ROUND;
  /** How far from the center it is after it went [a] around, with the speed w at the top. Infinity: it never gets there. */
  const out = (a, w = u()) => { const low = 1 + (w * w - 1) * Math.cos(a); return low > 1e-6 ? w * w / low : Infinity; };
  /** Where it comes down: how far around, or null when it never does. */
  const lands = (w = u()) => {
    if (w * w / (2 - w * w) >= GROUND || w >= 1) return null;
    return Math.acos(limit((w * w / GROUND - 1) / (w * w - 1), -1, 1));
  };
  const away = () => u() ** 2 >= 2, far = () => (u() ** 2 / (2 - u() ** 2));
  const ended = () => thrown && (landed || angle >= (away() ? 1.5 : TAU));

  const W = 360, H = 320, CX = 170, CY = 104, R = 80, KMS = 14.6;
  const at = (a, r) => [CX + R * r * Math.sin(a), CY - R * r * Math.cos(a)];
  const svg = stage.svg(W, H, 'A planet with a high mountain, and the path of a ball that is thrown from its top');
  const cut = svg.add('clipPath', { id: 'mountain-throw' });
  cut.append(svg.add('rect', { x: 0, y: 0, width: W, height: H, rx: 8 }));
  const inside = svg.group({ 'clip-path': 'url(#mountain-throw)' });
  inside.add('circle', { cx: CX, cy: CY, r: R * GROUND, class: 'a area' });
  inside.add('path', { d: `M${CX - 14} ${CY - R * GROUND + 1}L${CX - 3} ${CY - R}H${CX + 3}L${CX + 14} ${CY - R * GROUND + 1}Z`, class: 'f solid' });
  inside.add('circle', { cx: CX, cy: CY, r: 2.5, class: 'a solid' });
  const old = inside.group(), path = inside.add('path', { class: 'e bold' }), mark = inside.add('path', { class: 'c heavy' });
  const straight = inside.add('path', { class: 'f dashed' });
  const pull = svg.arrow('c bold'), ball = inside.add('circle', { r: 7, class: 'b dot' });
  const speed = svg.arrow('b heavy'), grip = svg.add('circle', { r: 8, class: 'b grip' }), halo = svg.add('circle', { r: 14, class: 'b halo' });
  const TIP = () => CX + 14 + v * KMS - (v * KMS + CX + 14 > W - 16 ? v * KMS + CX + 14 - W + 16 : 0);

  const line = (w) => {
    const end = lands(w) ?? TAU, points = [];
    for (let k = 0; k <= 240; k++) {
      const r = out(end * k / 240, w);
      if (r > 8) break;
      points.push(at(end * k / 240, r).map((n) => n.toFixed(1)).join(' '));
    }
    return `M${points.join('L')}`;
  };
  function draw() {
    old.clear();
    for (const w of before) old.add('path', { d: line(w / ROUND), class: 'e', style: 'stroke-opacity:.35' });
    const end = lands();
    svg.set(path, { d: line(u()) });
    svg.show(mark, end !== null);
    if (end !== null) { const [x, y] = at(end, GROUND); svg.set(mark, { d: `M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10` }); }
    const a = thrown ? angle : 0, r = Math.min(out(a), 9), [x, y] = at(a, r);
    svg.set(ball, { cx: x, cy: y });
    svg.set(straight, { d: `M${CX} ${CY - R}H${W}` });
    // The pull, weaker further out. It isn't seen in the ball's last moment, on the ground.
    const l = 34 / (r * r), k = l / (R * r);
    if (x > 0 && x < W && y < H && !landed) pull.to(x, y, x + (CX - x) * k, y + (CY - y) * k); else pull.show(false);
    speed.to(CX + 6, CY - R, TIP() - 9, CY - R);
    for (const e of [grip, halo]) svg.set(e, { cx: TIP(), cy: CY - R });
  }
  const motion = stage.motion((s) => {
    // The same area in the same time: that is how the angle grows.
    for (let k = 0; k < 8; k++) { const r = out(angle); if (r < 9) angle += s * 1.5 / 8 * u() / (r * r); }
    const end = lands();
    if (end !== null && angle >= end) { [angle, landed] = [end, true]; motion.rest(); }
    if (out(angle) > 6) { angle = Math.max(angle, 1.5); motion.rest(); }
    stage.update();
  }, { go: false, held: false });
  function back() { motion.rest(); [thrown, landed, angle] = [false, false, 0]; }
  function jump() {
    const end = lands();
    motion.rest();
    [angle, landed] = end !== null ? [end, true] : [away() ? 1.5 : TAU, false];
  }
  function go() {
    before = [...before.filter((w) => w !== v), v].slice(-4);
    [thrown, landed, angle] = [true, false, 0];
    if (stage.calm) jump(); else motion.go();
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const end = lands();
    if (end !== null) return `[b:Speed] ${say(v)} km/s | comes down ≈ ${say(end / TAU * 360, 0)}° around`;
    if (away()) return `[b:Speed] ${say(v)} km/s | never comes back`;
    const a = 1 / (2 - u() * u());
    return `[b:Speed] ${say(v)} km/s | farthest ≈ ${say(Math.max(1, far()), 1)} × the start | ≈ ${say(MINUTES * a ** 1.5, 0)} min`;
  });
  const throwAt = (n) => { const w = snap(limit(n, 1, MOST), 0.1); if (w !== v) { v = w; back(); } };
  stage.handle({
    at: () => [TIP(), CY - R], way: 'sideways', to: (x) => throwAt((x - CX - 14) / KMS),
    axes: [{ label: 'Speed of the throw', min: 1, max: MOST, step: 0.1, get: () => v, set: throwAt, say: (n) => `${say(n)} kilometers per second` }],
  });
  stage.buttons([[() => (thrown ? 'Again' : 'Throw'), go], ['Clear', () => { back(); before = []; }]]);
  const set = (n) => () => { v = n; go(); jump(); stage.update(); };
  return {
    checks: {
      eighth: () => ended() && landed && angle >= TAU / 8,
      circle: () => ended() && Math.abs(v - ROUND) < 0.05,
      twice: () => ended() && !away() && Math.abs(far() - 2) < 0.15,
      leave: () => ended() && away(),
    },
    solve: { eighth: set(7), circle: set(7.9), twice: set(9.1), leave: set(11.4) },
  };
});
