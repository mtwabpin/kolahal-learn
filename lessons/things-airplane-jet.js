// A jet engine cut along its middle. A finger starts it, gives it fuel, and pulls the fan in front larger.
visual('things-airplane-jet', (stage) => {
  // The engine stands still, so the air comes to it at rest. What it gives to the air in a second is a third of the heat in the fuel.
  const POWER = 16, CORE = 34, AXIS = 128, W = 360, H = 284;
  let starter = 0, fuel = 0, edge = 56, turns = 0, burns = false, angle = 0, phase = 0;
  /** Where the turning settles, in percent: the starter alone brings 25, a flame more. */
  const settles = () => Math.max(starter ? 25 : 0, burns ? 100 * Math.cbrt(fuel / 100) : 0);
  /** Air in a second, in kilograms: with the area of the fan, and with its turning. */
  const mass = () => 100 * (edge / 50) ** 2 * turns / 100, power = () => (burns ? POWER * fuel / 100 : POWER * 0.004 * (turns / 25) ** 3);
  /** The speed of the air behind, from half its mass times the speed squared, in m/s; and the push, mass times speed, in kN. */
  const jet = () => (mass() > 0.5 ? Math.sqrt(2 * power() * 1e6 / mass()) : 0), push = () => mass() * jet() / 1000;
  function light() { burns = fuel >= 10 && (burns || turns >= 20); }

  const svg = stage.svg(W, H, 'A jet engine cut along its middle: a large fan in front, then rows of blades, a flame, and more rows of blades on one shaft');
  const flow = svg.add('path', { class: 'a', style: 'stroke-width:4.5' }), hot = svg.add('path', { class: 'c', style: 'stroke-width:4.5' });
  const cowl = [0, 1].map(() => svg.add('path', { class: 'f area' })), flame = svg.add('path', { class: 'c area' });
  const casing = [-1, 1].map((s) => svg.add('path', { d: `M84 ${AXIS + s * 38}L176 ${AXIS + s * 30}L196 ${AXIS + s * 38}H226L268 ${AXIS + s * 40}L306 ${AXIS + s * 26}L268 ${AXIS + s * 34}L228 ${AXIS + s * 32}H198L176 ${AXIS + s * 25}L84 ${AXIS + s * 33}Z`, class: 'f solid' }));
  void casing;
  const shaft = svg.add('path', { d: `M66 ${AXIS - 6}H262V${AXIS + 6}H66Z`, class: 'e solid' });
  void shaft;
  svg.add('path', { d: `M52 ${AXIS}Q56 ${AXIS - 13} 76 ${AXIS - 14}V${AXIS + 14}Q56 ${AXIS + 13} 52 ${AXIS}Z`, class: 'e solid' });
  svg.add('path', { d: `M262 ${AXIS - 16}Q292 ${AXIS - 10} 308 ${AXIS}Q292 ${AXIS + 10} 262 ${AXIS + 16}Z`, class: 'e solid' });
  // Rows of blades on the shaft: where, how far out, from where, how many, and how slanted.
  const ROWS = [[72, 0, 14, 16, 7], [96, 31, 9, 14, 3.5], [114, 29, 11, 14, 3.5], [132, 27, 12, 14, 3.5], [150, 26, 13, 14, 3.5], [167, 25, 14, 14, 3.5], [236, 31, 14, 14, -4], [254, 33, 15, 14, -4]];
  const rows = ROWS.map((r, i) => svg.add('path', { class: i > 5 ? 'b' : 'e', style: `stroke-width:${i ? 2.6 : 3.4}` }));
  const nozzles = [-1, 1].map((s) => svg.add('path', { d: `M184 ${AXIS + s * 38}V${AXIS + s * 27}H190`, class: 'b bold' }));
  void nozzles;
  const thrust = svg.arrow('d heavy'), thrustText = svg.add('text', { class: 'd strong' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const label = (x, t, c, a = 'middle') => svg.add('text', { x, y: H - 8, class: `${c} ${a}` }, t);
  label(72, 'fan', 'e'); label(132, 'squeeze', 'e'); label(204, 'burn', 'c'); label(262, 'drive', 'b');
  const pins = svg.add('path', { class: 'grid' });
  const says = svg.add('text', { x: W - 8, y: 20, class: 'strong end' });

  /** How fast the air goes at x, as units of the drawing for each step: in the core, and in the wide way around it. */
  const pace = (x, core) => { const j = jet(), inlet = 9 + turns * 0.11; return core ? (x < 84 ? inlet : x < 176 ? inlet * 0.8 : x < 230 ? inlet * 1.1 : inlet + j / 560 * 34 * Math.min(1, (x - 230) / 60)) : x < 90 ? inlet : inlet + j / 560 * 34 * Math.min(1, (x - 90) / 150); };
  const LANES = [[0.22, 1], [0.86, 1], [0.35, 0], [0.8, 0]];
  function air() {
    let cold = '', warm = '';
    if (turns < 2) { svg.set(flow, { d: '' }); svg.set(hot, { d: '' }); return; }
    for (const s of [-1, 1]) for (const [f, core] of LANES) {
      // The way of the lane: wide in front of the fan, then along its part of the engine.
      const y = (x) => {
        const out = edge - 5, inY = core ? 16 + f * 15 : 41 + f * (out - 44), wide = 1 + 0.22 * Math.max(0, (60 - x) / 60);
        if (!core) return x < 72 ? inY * wide : 41 + f * (out - 44) * (1 - 0.12 * limit((x - 72) / 190, 0, 1)) + (x > 262 ? (x - 262) * 0.03 : 0);
        const low = x < 84 ? 15 : x < 176 ? 10 + (x - 84) * 0.05 : x < 230 ? 15 : x < 262 ? 16 : Math.max(2, 16 - (x - 262) * 0.35), high = x < 84 ? 31 : x < 176 ? 31 - (x - 84) * 0.07 : x < 230 ? 29 : x < 262 ? 31 : 31 - Math.min(8, (x - 262) * 0.2);
        return x < 72 ? inY * wide : low + f * (high - low);
      };
      let x = -6 + phase * pace(0, core);
      for (let k = 0; k < 90 && x < W; k++) {
        if (x > 2) { const t = `M${round(x, 1)} ${round(AXIS + s * y(x), 1)}h.01`; if (core && x > 192 && burns) warm += t; else cold += t; }
        x += pace(x, core);
      }
    }
    svg.set(flow, { d: cold });
    svg.set(hot, { d: warm });
  }
  function blades() {
    ROWS.forEach(([x, top, low, n, slant], i) => {
      const out = i ? top : edge - 4;
      let d = '';
      for (let k = 0; k < n; k++) { const a = angle + k / n * TAU, c = Math.cos(a), s = Math.sin(a); if (s > -0.05) d += `M${round(x - slant * s * 0.6, 1)} ${round(AXIS - low * c, 1)}L${round(x + slant * s, 1)} ${round(AXIS - out * c, 1)}`; }
      svg.set(rows[i], { d });
    });
  }
  function draw() {
    [-1, 1].forEach((s, i) => {
      const a = AXIS + s * edge, b = AXIS + s * (edge + 11), e = AXIS + s * Math.max(44, edge * 0.86 + 4);
      svg.set(cowl[i], { d: `M52 ${(a + b) / 2}Q52 ${b} 74 ${b}Q170 ${b + s * 2} 250 ${e}Q160 ${a + s * 1} 74 ${a}Q56 ${a} 52 ${(a + b) / 2}Z` });
    });
    const big = burns ? 12 + fuel * 0.22 : 0;
    svg.set(flame, { d: burns ? [-1, 1].map((s) => `M190 ${AXIS + s * 27}Q${196 + big * 0.5} ${AXIS + s * 33} ${194 + big} ${AXIS + s * 24}Q${196 + big * 0.5} ${AXIS + s * 19} 190 ${AXIS + s * 27}Z`).join('') : '' });
    blades();
    air();
    const p = push();
    thrust.to(46, AXIS, 46 - Math.min(40, p * 0.6), AXIS, 13);
    thrust.show(p >= 4);
    svg.show(thrustText, p >= 4);
    svg.set(thrustText, { x: 6, y: AXIS - 16 }, 'push');
    for (const e of [halo, grip]) svg.set(e, { cx: 74, cy: AXIS - edge - 5 });
    svg.set(pins, { d: `M72 ${H - 24}V${AXIS + edge + 15}M132 ${H - 24}V${AXIS + 42}M204 ${H - 24}V${AXIS + 42}M254 ${H - 24}V${AXIS + 44}` });
    svg.set(says, {}, burns ? (starter ? 'It burns' : 'It runs by itself') : fuel >= 10 ? 'Too little air to burn' : turns > 5 ? 'The starter turns it' : 'It stands still');
  }
  function step(s) {
    const to = settles(), d = to - turns;
    turns += d * (1 - Math.exp(-s * 1.1));
    const was = burns;
    light();
    if (Math.abs(to - turns) < 0.3 && was === burns) { turns = settles(); return true; }
    return false;
  }
  // The wheels turn as long as the engine does; while it speeds up, the numbers change too.
  const motion = stage.motion((s) => {
    const moving = turns !== settles();
    if (moving) step(s);
    angle += s * turns * 0.035; phase = (phase + s * 3) % 1;
    if (moving) stage.update(); else { blades(); air(); }
    if (!turns && !settles()) motion.rest();
  }, { go: false, held: false });
  const wake = () => { light(); if (stage.calm) for (let k = 0; k < 2000 && !step(0.05); k++); else motion.go(); };
  stage.drawn(draw);
  stage.numbers(() => `Air ${say(snap(mass(), 5), 0)} kg each second | Out with ${say(snap(jet(), 10), 0)} m/s | [d:Push] ${say(push(), 0)} kN`);
  const size = (v) => { edge = limit(Math.round(v), 50, 100); };
  stage.handle({
    at: () => [74, AXIS - edge - 5], way: 'upright', to: (x, y) => size(AXIS - y - 5),
    axes: [{ label: 'Size of the fan', min: 50, max: 100, step: 1, get: () => edge, set: size, say: (v) => `${say(v / 50, 2)} times as wide as the smallest` }],
  });
  stage.choice({ label: 'Starter', options: ['Starter off', 'Starter on'], get: () => starter, set: (v) => { starter = v; wake(); } });
  stage.slider({ label: 'Fuel', color: 'c', min: 0, max: 100, step: 5, get: () => fuel, set: (v) => { fuel = v; wake(); }, say: (v) => `${say(v)}%` });
  const put = (f, e) => () => { starter = 1; fuel = 0; burns = false; turns = 25; fuel = f; light(); starter = 0; edge = e; turns = settles(); wake(); stage.update(); };
  return {
    checks: {
      runs: () => burns && !starter && turns >= 30,
      full: () => burns && fuel === 100 && turns >= 95 && edge <= 60,
      half: () => burns && fuel <= 50 && push() >= 65,
    },
    solve: { runs: put(40, 56), full: put(100, 56), half: put(50, 96) },
    film: {
      runs: async (f) => { await f.set(1, 1); await f.wait(1.6); await f.set(2, 40); await f.wait(0.6); await f.set(1, 0); await f.wait(0.8); },
      full: async (f) => { await f.set(2, 100); await f.wait(2); },
      half: async (f) => { await f.set(2, 50); await f.set(0, 96); await f.wait(1.5); },
    },
  };
});
