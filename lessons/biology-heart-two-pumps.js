// The heart as two pumps side by side. A finger squeezes the chambers from below: that shuts the valves behind the blood and
// opens those ahead of it, so it goes one way only, through the lungs on one side and through the body on the other.
visual('biology-heart-two-pumps', (stage) => {
  const W = 360, H = 328, TOP = 152, DROPS = 6;
  // How much blood is on the way through the lungs and through the body, in beats.
  const WAY = [1, 2];
  // All blood pushed out so far, and all that has flowed in after it, in beats. What is missing in the chambers is out - filled.
  let out = 0, filled = 0, last = -1;
  const squeeze = () => out - filled;

  // ---- Where a drop is ----

  // Each has a number: how much has to be pushed out before it leaves the chamber it is in. Side 0 is the right half.
  const drops = [];
  for (const side of [0, 1]) for (let i = 0; i < DROPS * (WAY[side] + 1); i++) drops.push({ side, n: (i + 0.5) / DROPS - WAY[side], ring: false });
  const ringed = drops.find((d) => d.side === 0 && d.n > 0.4);
  /** Where it is after so much was pushed out and flowed in: { side, n, part, passed }, with passed the times it got into a chamber. */
  function where({ side, n }) {
    let passed = 0;
    while (filled >= n + WAY[side] - 1e-9) { n += WAY[side] + 1; side = 1 - side; passed++; }
    return { side, n, passed, part: n >= out - 1e-9 ? 'chamber' : n >= out - WAY[side] ? 'way' : 'atrium' };
  }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'The heart with its two halves, the way through the lungs above it and the way through the body below it');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const organ = (x, y, w, h) => svg.add('rect', { x, y, width: w, height: h, rx: h / 2, class: 'f', style: `${mix(20)};stroke-opacity:.6` });
  organ(112, 4, 142, 46);
  organ(70, 280, 220, 45);
  // Each way: out of a chamber, through the lungs or the body, and into the atrium of the other half.
  const WAYS = ['M164 150V84Q164 66 146 66H112Q90 66 90 48V38Q90 20 108 20H262Q282 20 282 38V52Q282 68 262 68H244Q226 68 226 86V92', 'M274 150V112Q274 92 294 92H316Q336 92 336 112V278Q336 297 316 297H44Q24 297 24 278V112Q24 92 44 92H92Q106 92 106 100'];
  const ways = WAYS.map((d) => {
    svg.add('path', { d, class: 'f', style: 'stroke-width:19;stroke-linecap:butt' });
    return svg.add('path', { d, style: 'stroke:var(--card);stroke-width:15.5;stroke-linecap:butt' });
  });
  const long = ways.map((w) => w.getTotalLength());
  svg.add('text', { x: 183, y: 44, class: 'middle' }, 'lungs');
  svg.add('text', { x: 180, y: 321, class: 'middle' }, 'body');
  const heart = svg.add('path', { class: 'e', style: mix(34) });
  for (const x of [78, 198]) {
    svg.add('rect', { x, y: 86, width: 54, height: 60, rx: 15, class: 'e', style: mix(34) });
    svg.add('rect', { x: x + 6, y: 92, width: 42, height: 60, rx: 10, style: 'fill:var(--card);stroke:none' });
  }
  const rooms = [0, 1].map(() => svg.add('path', { style: 'fill:var(--card);stroke:none' }));
  // Openings through the wall above the chambers.
  const DOORS = [[106, 164], [226, 274]];
  for (const pair of DOORS) for (const [i, x] of pair.entries()) svg.add('rect', { x: x - (i ? 8 : 13), y: 143, width: i ? 16 : 26, height: 16, style: 'fill:var(--card);stroke:none' });
  const blood = svg.group();
  const flaps = DOORS.flatMap((pair) => pair.map(() => svg.add('path', { class: 'b heavy' })));
  svg.add('text', { x: 40, y: 246 }, 'right half');
  svg.add('text', { x: 322, y: 246, class: 'end' }, 'left half');
  const halo = svg.add('circle', { cx: 184, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 184, r: 8, class: 'e grip' });

  const floor = () => 240 - 62 * squeeze(), tip = () => 264 - 50 * squeeze();
  /** The place of a drop in the drawing. */
  function spot(d, i) {
    const w = where(d), q = squeeze();
    if (w.part === 'way') { const p = ways[w.side].getPointAtLength(limit((out - w.n) / WAY[w.side], 0, 1) * long[w.side]); return [p.x, p.y, w]; }
    if (w.part === 'atrium') {
      // It waits its turn above the inlet, and gets there from the end of the way.
      const side = 1 - w.side, turn = w.n + WAY[w.side] - filled, x = DOORS[side][0], came = limit((out - w.n - WAY[w.side]) / 0.2, 0, 1);
      const from = ways[w.side].getPointAtLength(long[w.side]), to = [x + (i % 2 ? 11 : -11) * limit(turn * 6, 0, 1), 144 - 44 * turn];
      return [from.x + (to[0] - from.x) * came, from.y + (to[1] - from.y) * came, w];
    }
    // Down from the inlet, round the bottom and up to the outlet.
    const r = limit(1 - (w.n - out) / Math.max(1 - q, 0.01), 0, 1), [a, b] = DOORS[w.side], deep = (floor() - TOP - 8) * 0.84;
    const lane = Math.sin(Math.PI * r);
    return [a + (b - a) * r + lane * (i % 2 ? 7 : -9) * (1 - 0.3 * q), TOP + 2 + deep * lane ** 0.8 * (i % 2 ? 0.94 : 0.72), w];
  }
  /** Whether a drop is rich in oxygen: it gets it in the middle of the lungs, and gives it away in the middle of the body. */
  const rich = (w) => (w.part === 'chamber' ? w.side === 1 : (out - w.n > WAY[w.side] / 2) === (w.side === 0));

  function draw() {
    const f = floor(), t = tip(), q = squeeze(), side = 8 * q;
    svg.set(heart, { d: `M${70 + side} 146H${298 - side}C${306 - side} ${t - 62} ${240 - side} ${t - 14} 184 ${t}C${128 + side} ${t - 14} ${62 + side} ${t - 62} ${70 + side} 146Z` });
    svg.set(rooms[0], { d: `M82 ${TOP}H176V${f - 6}Q168 ${f + 6} 150 ${f - 4}C112 ${f - 18} 84 ${f - 40 + 22 * q} 82 ${TOP}Z` });
    svg.set(rooms[1], { d: `M286 ${TOP}H193V${f - 6}Q201 ${f + 6} 219 ${f - 4}C256 ${f - 18} 284 ${f - 40 + 22 * q} 286 ${TOP}Z` });
    blood.clear();
    drops.forEach((d, i) => {
      const [x, y, w] = spot(d, i), full = rich(w);
      blood.add('circle', { cx: x, cy: y, r: 5, class: full ? 'c solid' : 'a', style: full ? 'stroke-width:2' : 'stroke-width:2.4;fill:var(--card)' });
      if (d === ringed) blood.add('circle', { cx: x, cy: y, r: 9.5, style: 'stroke:var(--text);stroke-width:2.5' });
    });
    // While it is squeezed the inlets are shut and the outlets open. While it fills it is the other way round.
    DOORS.forEach(([a, b], k) => {
      const pushing = last > 0;
      svg.set(flaps[k * 2], { d: pushing ? `M${a - 13} 148L${a} 158L${a + 13} 148` : `M${a - 13} 148L${a - 11} 164M${a + 13} 148L${a + 11} 164` });
      svg.set(flaps[k * 2 + 1], { d: pushing ? `M${b - 9} 148L${b - 8} 134M${b + 9} 148L${b + 8} 134` : `M${b - 9} 141L${b} 150L${b + 9} 141` });
    });
    svg.set(halo, { cy: t });
    svg.set(grip, { cy: t });
  }
  function press(q) {
    const by = limit(q, 0, 1) - squeeze();
    if (Math.abs(by) < 1e-9) return;
    last = Math.sign(by);
    if (by > 0) out += by; else filled -= by;
  }
  const NAMES = { chamber: ['right ventricle', 'left ventricle'], way: ['on its way through the lungs', 'on its way through the body'], atrium: ['left atrium', 'right atrium'] };
  stage.drawn(draw);
  stage.numbers(() => { const w = where(ringed); return `Beats: **${Math.floor(filled + 0.02)}** | ringed drop: **${NAMES[w.part][w.side]}**`; });
  let beat = 0;
  const motion = stage.motion((s) => {
    beat = Math.min(1, beat + s / 1.1);
    press(beat < 0.4 ? Math.max(squeeze(), beat / 0.4) : beat < 0.5 ? 1 : 1 - (beat - 0.5) / 0.5);
    if (beat === 1) motion.rest();
    stage.update();
  }, { go: false });
  stage.handle({
    at: () => [184, tip()], to: (x, y) => { motion.rest(); press((264 - y) / 50); }, way: 'upright',
    axes: [{ label: 'How far the heart is squeezed', min: 0, max: 1, step: 0.1, get: squeeze, set: press, say: (v) => `${say(v * 100, 0)}%` }],
  });
  stage.buttons([['One beat', () => { if (stage.calm) { press(1); press(0); } else if (!motion.on) { beat = 0; motion.go(); } }], ['Start again', () => { motion.rest(); [out, filled, last] = [0, 0, -1]; }]]);
  return {
    checks: { squeeze: () => squeeze() > 0.93, refill: () => filled > 0.9 && squeeze() < 0.07, round: () => where(ringed).passed >= 2 && squeeze() < 0.07 },
    solve: {
      squeeze: () => { press(1); stage.update(); },
      refill: () => { press(1); press(0); stage.update(); },
      round: () => { while (where(ringed).passed < 2) { press(1); press(0); } stage.update(); },
    },
  };
});
