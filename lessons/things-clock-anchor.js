// The tick of a clock: a wheel that a weight wants to turn, and an anchor on the pendulum that lets one tooth pass for each swing there and back.
// How far the wheel gets is worked out from where the two claws are, as in Graham's anchor, so it stops, slides, pushes and falls as a real one does.
visual('things-clock-anchor', (stage) => {
  const TEETH = 30, PITCH = 360 / TEETH, HALF = 39; // degrees: the claws are 6½ teeth apart
  const WIDE = PITCH / 2 - 1.2, SLANT = 5, EARLY = 1.5, MOST = 9; // width of a claw on the wheel, swing for its slanted end, where that begins, and the widest swing
  const FIRST = [-HALF - WIDE / 2, HALF - WIDE / 2];
  let bob = 3, wheel = FIRST[0], ticks = 0, push = 0, auto = false, clock = 0;
  const start = wheel;

  /** How far a tooth gets at claw i (0 left, 1 right) while the pendulum hangs at [at] degrees: 0 is its edge, WIDE its end, and null when the claw is out of the way. */
  const stop = (i, at) => { const deep = (i ? -at : at) - EARLY; return deep > 0 ? 0 : deep > -SLANT ? -deep * WIDE / SLANT : null; };
  function settle(at) {
    let by = Infinity, who = 0;
    for (const i of [0, 1]) {
      const s = stop(i, at);
      if (s === null) continue;
      const x = (((wheel - FIRST[i]) % PITCH) + PITCH) % PITCH, near = x > PITCH - 1e-6 ? x - PITCH : x;
      const room = near <= WIDE + 1e-6 ? s - near : s - near + PITCH;
      if (room < by) { by = room; who = i; }
    }
    wheel += by;
    if (by > 0.9) ticks++; // it fell free: the tick
    const s = stop(who, at);
    push = s > 0.15 && s < WIDE - 0.1 ? (who ? 1 : -1) : 0;
  }
  function setBob(v) {
    const to = limit(v, -MOST, MOST), n = Math.max(1, Math.ceil(Math.abs(to - bob) / 0.1)), from = bob;
    for (let k = 1; k <= n; k++) { bob = from + (to - from) * k / n; settle(bob); }
  }

  const W = 360, H = 326, PX = 180, PY = 30, R = 106, rad = (d) => d * Math.PI / 180, CY = PY + R / Math.cos(rad(HALF)), ARM = R * Math.tan(rad(HALF)), L = 262, BOB = 20;
  const svg = stage.svg(W, H, 'A wheel with slanted teeth, an anchor with two claws over it, and a pendulum');
  const on = (r, a) => `${round(r * Math.sin(rad(a)))} ${round(-r * Math.cos(rad(a)))}`, P = (r, a) => `${round(r * Math.sin(rad(a)))} ${round(r * Math.cos(rad(a)))}`;
  // Teeth that lean forward: only their tips touch the claws.
  const TEETH_AT = `M${Array.from({ length: TEETH }, (_, k) => { const a = k * PITCH; return `${on(R - 25, a - 5.2)}L${on(R, a - 0.7)}L${on(R, a)}L${on(R - 25, a - 2.6)}`; }).join('L')}Z`;
  // The anchor in its own place, pivot at 0, angles from straight down. A claw lies between two circles around the pivot; its end is slanted by SLANT.
  const half = R * rad(WIDE) / 2, side = 90 - HALF; // the way from the pivot to where a claw meets the wheel
  const claw = (s) => {
    const [outer, inner] = [ARM + half, ARM - half], lock = s < 0 ? outer : inner, off = s < 0 ? inner : outer;
    // An end that is deeper in the wheel is nearer to straight down.
    const end = s * (side + EARLY), low = s * (side + EARLY - SLANT), back = s * (side + 26);
    return `M${P(lock, end)}L${P(off, low)}A${off} ${off} 0 0 ${s < 0 ? 1 : 0} ${P(off, back)}L${P(lock, back)}A${lock} ${lock} 0 0 ${s < 0 ? 0 : 1} ${P(lock, end)}Z`;
  };
  const turning = svg.group(), wheels = [turning], anchors = [];
  turning.add('path', { class: 'd area', d: TEETH_AT });
  turning.add('circle', { r: R - 36, class: 'd' });
  for (let k = 0; k < 5; k++) turning.add('path', { d: `M${on(10, k * 72 + 36)}L${on(R - 37, k * 72 + 36)}`, class: 'd bold' });
  turning.add('circle', { r: 9, class: 'd area' });
  turning.add('path', { d: `M0 0L${on(R - 34, 0)}`, class: 'd heavy' });
  turning.add('circle', { cx: 0, cy: -(R - 14), r: 4.5, class: 'd solid' });
  // Which way the weight pulls the wheel.
  const pull = `M${PX + (R - 48) * Math.sin(rad(205))} ${CY - (R - 48) * Math.cos(rad(205))}A${R - 48} ${R - 48} 0 0 1 ${PX + (R - 48) * Math.sin(rad(245))} ${CY - (R - 48) * Math.cos(rad(245))}`;
  svg.add('path', { d: pull, class: 'b heavy' });
  const arrow = svg.arrow('b heavy'), tip = (a) => [PX + (R - 48) * Math.sin(rad(a)), CY - (R - 48) * Math.cos(rad(a))];
  arrow.to(...tip(243), ...tip(254), 14);
  svg.add('text', { x: 130, y: 172, class: 'b middle' }, 'weight'); // beside the pendulum, wherever it hangs
  const swinging = svg.group();
  anchors.push(swinging);
  swinging.add('path', { d: `M0 0V${L - BOB}`, class: 'a bold' });
  swinging.add('path', { d: `M${P(ARM, -side - 24)}Q${P(ARM * 0.75, -side - 42)} 0 -9Q${P(ARM * 0.75, side + 42)} ${P(ARM, side + 24)}Q${P(ARM * 0.5, side + 34)} 0 11Q${P(ARM * 0.5, -side - 34)} ${P(ARM, -side - 24)}Z`, class: 'e area' });
  for (const s of [-1, 1]) swinging.add('path', { d: claw(s), class: 'e solid', style: 'stroke:var(--card);stroke-width:1' });
  svg.add('circle', { cx: PX, cy: PY, r: 5, class: 'a dot' });
  const ball = svg.add('circle', { r: BOB, class: 'a area bold' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  // A lens for each claw: the teeth and the claw once more, larger, around the place where they meet.
  const ZOOM = 2.7, LENS = 43, thin = 'vector-effect:non-scaling-stroke';
  for (const s of [-1, 1]) {
    const [x, y] = [PX + R * Math.sin(rad(s * HALF)), CY - R * Math.cos(rad(HALF))], cx = s < 0 ? 46 : W - 46, cy = 226, [dx, dy] = [x - cx, y - cy], far = Math.hypot(dx, dy);
    const id = `clock-lens-${Stage.count = (Stage.count ?? 0) + 1}`, hole = svg.add('clipPath', { id });
    hole.append(svg.add('circle', { cx, cy, r: LENS - 1 }));
    svg.add('path', { d: `M${cx + dx / far * LENS} ${cy + dy / far * LENS}L${x - dx / far * 17} ${y - dy / far * 17}`, class: 'f' });
    svg.add('circle', { cx: x, cy: y, r: 17, class: 'f' });
    svg.add('circle', { cx, cy, r: LENS, class: 'f bold', style: 'fill:var(--card)' });
    const view = svg.group({ 'clip-path': `url(#${id})` }).group({ transform: `translate(${cx} ${cy}) scale(${ZOOM}) translate(${round(-x)} ${round(-y)})` }), [w, a] = [view.group(), view.group()];
    w.add('path', { class: 'd area', d: TEETH_AT, style: thin });
    a.add('path', { d: claw(s), class: 'e solid', style: `${thin};stroke:none` });
    wheels.push(w);
    anchors.push(a);
  }
  const shove = svg.arrow('c heavy'), pushed = svg.arrow('c heavy'), words = svg.add('text', { class: 'c strong', y: H - 4 });
  const at = () => [PX + L * Math.sin(rad(bob)), PY + L * Math.cos(rad(bob))];

  function draw() {
    const [x, y] = at();
    for (const g of wheels) svg.set(g.root, { transform: `translate(${PX} ${CY}) rotate(${round(wheel + 3 * PITCH)})` });
    for (const g of anchors) svg.set(g.root, { transform: `translate(${PX} ${PY}) rotate(${round(-bob)})` });
    svg.set(ball, { cx: x, cy: y });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    // The tooth under a slanted end lifts the claw, and so the pendulum gets a push.
    shove.show(push !== 0);
    pushed.show(push !== 0);
    if (push) {
      const a = push * HALF, [tx, ty] = [PX + R * Math.sin(rad(a)), CY - R * Math.cos(rad(a))];
      shove.to(tx, ty - 2, tx + push * 26, ty - 36, 13);
      pushed.to(x + push * 24, y, x + push * 62, y, 13);
    }
    svg.set(words, { x: push > 0 ? x + 68 : x - 68, class: push > 0 ? 'c strong' : 'c strong end', y: y + 5 }, push ? 'push' : '');
  }
  const run = stage.motion((s) => {
    if (!auto) return run.rest();
    clock += s;
    setBob(8 * Math.cos(Math.PI * clock));
    stage.update();
  }, { go: false });
  function swing(on_) {
    auto = on_;
    if (!auto) return run.rest();
    if (stage.calm) { for (let k = 0; k < 10; k++) setBob(bob > 0 ? -8 : 8); auto = false; return; }
    clock = Math.acos(limit(bob / 8, -1, 1)) / Math.PI;
    run.go();
  }
  setBob(3);
  ticks = 0;
  const teeth = () => (wheel - start) / PITCH;
  stage.drawn(draw);
  stage.numbers(() => `Ticks: ${ticks} | [d:Wheel] on by ${say(Math.floor(teeth() * 2 + 0.2) / 2, 1)} teeth`);
  stage.handle({
    at, way: 'sideways', to: (x) => { auto = false; setBob(Math.asin(limit((x - PX) / L, -0.5, 0.5)) * 180 / Math.PI); },
    axes: [{ label: 'Pendulum, from left to right', min: -MOST, max: MOST, step: 0.5, get: () => bob, set: (v) => { auto = false; setBob(v); }, say: (v) => `${say(Math.abs(v), 1)}° to the ${v < 0 ? 'left' : 'right'}` }],
  });
  stage.buttons([[() => (auto ? 'Hold it' : 'Let it swing'), () => swing(!auto)]]);
  const pass = (n) => { while (ticks < n) setBob(bob > 0 ? -8 : 8); };
  return {
    checks: { tick: () => ticks >= 1, push: () => push !== 0 && !auto && ticks >= 1, ten: () => ticks >= 10 },
    solve: { tick() { pass(1); stage.update(); }, push() { pass(1); setBob(bob > 0 ? 1 : -1); setBob(bob > 0 ? -0.5 : 0.5); stage.update(); }, ten() { pass(10); stage.update(); } },
    film: {
      tick: async (f) => { await f.set(0, -8); },
      push: async (f) => { if (ticks < 1) await f.set(0, -8); await f.set(0, 0.5); await f.wait(0.8); },
      ten: async (f) => { await f.press('Let it swing', 9.5); },
    },
  };
});
