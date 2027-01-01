// Friction that holds any force: a rope is wound around a post, and a wedge sits between two jaws. In both only an angle decides.
visual('engineering-statics-friction-locks', (stage) => {
  // Coefficient of static friction for both, and what a hand can hold, in newtons.
  const MU = 0.3, HAND = 200, GRIP = Math.atan(MU) * 360 / TAU;
  let kind = 0, turns = 0.25, ship = 20, slope = 26, squeeze = 2, out = 0, run = 0;
  /** What the hand has to hold: the pull falls by the factor e^(−µφ) on the way around the post. */
  const need = (t = turns) => ship * 1000 * Math.exp(-MU * t * TAU);
  const slips = () => (kind ? slope > GRIP : need() > HAND);

  const W = 360, H = 318, CX = 178, CY = 168, REACH = 88, svg = stage.svg(W, H, 'A rope that is wound around a post, or a wedge between two jaws');
  const A = svg.group(), B = svg.group();
  // The rope, from above. It comes from the left and meets the post at the top.
  const R = (phi) => 40 + 7.5 * phi / TAU, spot = (phi) => { const a = phi - TAU / 4, r = R(phi); return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  A.add('circle', { cx: CX, cy: CY, r: 35, class: 'f area' });
  A.add('text', { x: CX, y: CY + 5, class: 'middle strong' }, 'post');
  const pull = A.arrow('a heavy');
  pull.to(70, CY - 40, 8, CY - 40, 14);
  const shipText = A.add('text', { x: 10, y: CY - 56, class: 'a strong' });
  A.add('path', { d: `M70 ${CY - 40}H${CX}`, class: 'b', style: 'stroke-width:9' });
  const pieces = Array.from({ length: 32 }, () => A.add('path', { class: 'b', style: 'stroke-width:2;stroke-linecap:butt' })), tail = A.add('path', { class: 'b' });
  const grain = A.add('path', { style: 'stroke:var(--card);stroke-width:1.5;stroke-dasharray:3 9' });
  const hand = A.arrow('d heavy'), handText = A.add('text', { class: 'd strong middle', x: CX, y: 306 });
  const end = () => { const phi = turns * TAU, a = phi - TAU / 4, [x, y] = spot(phi); return [x - Math.sin(a) * REACH, y + Math.cos(a) * REACH]; };
  // The wedge, from the side: its two faces slope by the same angle.
  const TIP = 78, LONG = 168, MID = TIP + 92, tan = () => Math.tan(slope * TAU / 360);
  const jaws = [-1, 1].map(() => B.add('path', { class: 'f area' })), wedge = B.add('path', { class: 'e area' });
  const fans = [-1, 1].map(() => B.add('path', { class: 'd area' })), normals = [-1, 1].map(() => B.add('path', { class: 'd dashed' }));
  const presses = [-1, 1].map(() => B.arrow('a heavy')), pressText = B.add('text', { x: MID + 12, y: 20, class: 'a strong' });
  const fanText = B.add('text', { x: 10, y: 306, class: 'd' }, `green: where friction can hold, ${Math.round(GRIP)}° to each side`);
  const grip = [svg.add('circle', { r: 8, class: 'e grip' }), svg.add('circle', { r: 14, class: 'e halo' })];
  const corner = () => [TIP + LONG + out, CY - LONG * tan()];

  function rope() {
    const phi = turns * TAU, [ex, ey] = end(), p = spot(phi), wide = (f) => 1.8 + 7 * Math.exp(-MU * f);
    let d = `M70 ${CY - 40}H${CX}`;
    pieces.forEach((e, k) => {
      const from = k * TAU / 8, to = Math.min(from + TAU / 8, phi);
      svg.show(e, to > from);
      if (to <= from) return;
      const [a, b] = [spot(from), spot(to)], r = R((from + to) / 2), bow = `A${round(r, 1)} ${round(r, 1)} 0 0 1 ${round(b[0], 1)} ${round(b[1], 1)}`;
      svg.set(e, { d: `M${round(a[0], 1)} ${round(a[1], 1)}${bow}`, style: `stroke-width:${round(wide((from + to) / 2))};stroke-linecap:round` });
      d += bow;
    });
    svg.set(tail, { d: `M${round(p[0], 1)} ${round(p[1], 1)}L${round(ex, 1)} ${round(ey, 1)}`, style: `stroke-width:${round(wide(phi))}` });
    svg.show(grain, slips());
    svg.set(grain, { d: `${d}L${round(ex, 1)} ${round(ey, 1)}` });
    svg.set(shipText, {}, `ship ${ship} kN`);
    const n = need(), ok = n <= HAND, u = [(ex - p[0]) / REACH, (ey - p[1]) / REACH];
    hand.to(ex - u[0] * 46, ey - u[1] * 46, ex, ey, 15);
    svg.set(handText, { class: `${ok ? 'd' : 'c'} strong middle` }, ok ? `The hand holds it with ${say(n, 0)} N` : `Slips: it would take ${n >= 1000 ? `${say(n / 1000, 1)} kN` : `${say(n, 0)} N`}`);
  }
  function jam() {
    const t = tan(), q = (x, side) => CY + side * (x - TIP) * t, back = TIP + LONG;
    svg.set(wedge, { d: `M${round(TIP + out, 1)} ${CY}L${round(back + out, 1)} ${round(q(back, -1), 1)}V${round(q(back, 1), 1)}Z` });
    [-1, 1].forEach((side, i) => {
      const far = CY + side * 108, y = q(MID, side), a = slope * TAU / 360;
      svg.set(jaws[i], { d: `M${TIP + 14} ${round(q(TIP + 14, side) + side * 2, 1)}L${back - 18} ${round(q(back - 18, side) + side * 2, 1)}V${far}H${TIP + 14}Z` });
      // The jaw's push goes straight to the other jaw. It can be held where it lies in the fan around the normal of the face.
      const dir = (turn) => [MID - 62 * Math.sin(a + turn), y + side * 62 * Math.cos(a + turn)], g = GRIP * TAU / 360, [p1, p2, n] = [dir(-g), dir(g), dir(0)];
      const f = (v) => v.map((w) => round(w, 1)).join(' ');
      svg.set(fans[i], { d: `M${MID} ${round(y, 1)}L${f(p1)}A62 62 0 0 ${side > 0 ? 1 : 0} ${f(p2)}Z` });
      svg.set(normals[i], { d: `M${MID} ${round(y, 1)}L${f(n)}` });
      const l = 34 + squeeze * 1.6;
      presses[i].to(MID, y + side * l, MID, y + side * 2, 14);
    });
    svg.set(pressText, { x: MID + 12, y: CY - 90 }, `${squeeze} kN`);
  }
  function draw() {
    svg.show(A, !kind);
    svg.show(B, kind);
    ships.show(!kind);
    jawsSlider.show(kind);
    const goal = kind && slips() ? 46 : 0;
    if (stage.calm) out = goal;
    if (kind) jam(); else rope();
    const [x, y] = kind ? corner() : end();
    for (const e of grip) svg.set(e, { cx: x, cy: y });
    if (!stage.calm && ((!kind && slips()) || out !== goal)) go.go();
  }
  const go = stage.motion((s) => {
    if (kind) {
      const goal = slips() ? 46 : 0, by = 60 * s;
      out = Math.abs(goal - out) <= by ? goal : out + Math.sign(goal - out) * by;
      if (out === goal) go.rest();
      stage.update();
    } else if (slips()) { run += 60 * s; svg.set(grain, { 'stroke-dashoffset': run % 12 }); } else go.rest();
  }, { go: false, held: false });
  let ships = { show() {} }, jawsSlider = ships;
  stage.numbers(() => (kind ? `[e:Slope] ${slope}° | friction holds up to ≈ ${say(GRIP, 1)}°` : `Wound ${say(turns)} turns | the hand can hold ${HAND} N`));
  const wind = (x, y) => {
    // The finger goes around and around: of all angles that fit, the one nearest to where the rope is.
    const a = Math.atan2(y - CY, x - CX) + TAU / 4 - Math.atan(REACH / R(turns * TAU)), full = a / TAU;
    turns = limit(snap(full + Math.round(turns - full), 0.05), 0, 4);
  };
  stage.handle({
    at: () => (kind ? corner() : end()),
    to: (x, y) => { if (kind) slope = limit(Math.round(Math.atan((CY - y) / LONG) * 360 / TAU), 5, 30); else wind(x, y); },
    axes: [{
      label: 'Turns of the rope, or the slope of the wedge', min: 0, max: 100, step: 1,
      get: () => (kind ? (slope - 5) * 4 : turns * 25), set: (v) => { if (kind) slope = Math.round(v / 4) + 5; else turns = limit(snap(v / 25, 0.01), 0, 4); },
      say: () => (kind ? `${slope} degrees` : `${say(turns)} turns`),
    }],
  });
  stage.choice({ label: 'What to look at', options: ['Rope', 'Wedge'], get: () => kind, set: (i) => { kind = i; } });
  ships = stage.slider({ label: 'Pull of the ship', color: 'a', min: 5, max: 50, step: 5, get: () => ship, set: (v) => { ship = v; }, say: (v) => `${v} kN` });
  jawsSlider = stage.slider({ label: 'Push of the jaws', color: 'a', min: 2, max: 20, step: 2, get: () => squeeze, set: (v) => { squeeze = v; }, say: (v) => `${v} kN` });
  stage.drawn(draw);
  return {
    checks: { rope: () => !kind && !slips(), wedge: () => kind === 1 && !slips(), harder: () => kind === 1 && !slips() && squeeze >= 20 },
    solve: {
      rope: () => { kind = 0; turns = 2.6; stage.update(); },
      wedge: () => { kind = 1; slope = 14; stage.update(); },
      harder: () => { kind = 1; slope = 14; squeeze = 20; stage.update(); },
    },
  };
});
