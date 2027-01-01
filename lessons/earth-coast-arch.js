// From a crack to a cave, an arch and a stack: a headland from the side and, below it, from above. Waves dig fastest where the rock is cracked, from both sides. The finger puts
// the crack somewhere and lets years pass. What falls follows from a few rules: an arch falls when its roof is thin for its width, a stack when its foot is narrow for its height.
visual('earth-coast-arch', (stage) => {
  const W = 360, H = 318, PX = 2, TIP = 24, END = 180, HIGH = 50, SEA = 158, MIDDLE = 262, LAST = 3000; // PX units are 1 m; TIP is where the headland ends, END the edge of the drawing, HIGH the cliff, in m
  const DIG = 0.045, SIDE = 0.011, NOSE = 0.008, FACE = 0.004; // m a year: into the crack, its sides, the tip, and the long walls
  let crack = 92, years = 0;

  // ---- The numbers ----
  /** Half the width of the headland at x, at the start: narrow at its tip and wide at the land. */
  const half0 = (x) => (x < TIP ? 0 : 20 * Math.sqrt(1 - Math.exp(-(x - TIP) / 9)) + Math.max(0, x - TIP) * 0.1);
  const half = (x, t) => Math.max(0, half0(x + (TIP - tip(t))) - FACE * t);
  const tip = (t) => TIP + NOSE * t;
  /** When the caves from both sides meet. */
  const through = () => half0(crack) / (DIG + FACE);
  const wide = (t) => 1.2 + SIDE * t + (t > through() ? SIDE * 0.8 * (t - through()) : 0); // half the width of the hole at the water
  const roof = (t) => wide(t) * 1.15 + 3; // how high it is
  /** The arch falls when the rock over it is thinner than half of its width. */
  const falls = (() => { let k = -1, v; return () => { if (k !== crack) { k = crack; v = through(); while (HIGH - roof(v) > wide(v) * 1.1 && v < 9000) v += 5; } return v; }; })();
  const foot = (t) => (crack - wide(t)) - tip(t); // what the stack stands on
  /** The stack falls when its foot is narrower than a third of its height. */
  const ends = () => { let t = falls(); while (foot(t) > HIGH / 3 && t < 20000) t += 5; return t; };
  const state = (t = years) => (t < 60 ? 0 : t < through() ? 1 : t < falls() ? 2 : t < ends() ? 3 : 4);
  const NAMES = ['a crack', 'a cave on each side', 'an arch', 'a stack', 'a stump'];

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A rocky headland in the sea from the side, and the same one from above below it, with a crack across it');
  const clip = svg.add('clipPath', { id: 'earth-arch-clip' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-arch-clip)' }), ROCK = 'fill:color-mix(in srgb, var(--muted) 46%, var(--card));stroke:var(--muted);stroke-width:2;stroke-linejoin:round';
  const SEEN = 'fill:color-mix(in srgb, var(--info) 30%, var(--card));stroke:none';
  map.add('rect', { y: SEA, width: W, height: 32, style: SEEN });
  const block = map.add('path', { style: ROCK }), part = map.add('path', { style: ROCK }), layers = map.add('path', { style: 'stroke:var(--muted);stroke-width:1;stroke-opacity:.6' }), cave = map.add('path', { style: 'fill:var(--text);stroke:none' });
  const seam = map.add('path', { class: 'c bold' }), rubble = map.group();
  const waves = map.add('path', { class: 'a bold' });
  map.add('rect', { y: 198, width: W, height: H - 198, style: SEEN });
  const plan = map.add('path', { style: ROCK }), island = map.add('path', { style: ROCK }), bridge = map.add('path', { style: 'fill:color-mix(in srgb, var(--muted) 24%, var(--card));stroke:var(--muted);stroke-width:1.5;stroke-dasharray:3 4' }), low = map.add('path', { class: 'f dashed' }), seam2 = map.add('path', { class: 'c bold' });
  // The waves beat from both sides and at the tip.
  for (const to of [[40, 216, 66, 232], [150, 207, 150, 224], [260, 207, 260, 222], [40, 308, 66, 292], [150, 317, 150, 300], [260, 317, 260, 302]]) svg.arrow('a').to(...to, 8);
  map.add('rect', { y: 190, width: W, height: 8, style: 'fill:var(--card);stroke:none' });
  svg.add('text', { x: 10, y: 20 }, 'from the side');
  svg.add('text', { x: 10, y: 212 }, 'from above');
  const word = svg.add('text', { class: 'strong end', x: 350, y: 20 });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e' });
  const X = (m) => m * PX, Y = (m) => SEA - m * PX, TOP = Y(HIGH), hold = () => [X(crack), TOP - 14];
  const points = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  /** The hole from the side: an arch [w] m to each side and [h] m high. */
  const hole = (w, h) => `M${X(crack - w)} ${SEA + 12}V${Y(h * 0.35)}C${X(crack - w)} ${Y(h * 0.85)} ${X(crack - w * 0.45)} ${Y(h)} ${X(crack)} ${Y(h)}S${X(crack + w)} ${Y(h * 0.85)} ${X(crack + w)} ${Y(h * 0.35)}V${SEA + 12}Z`;
  function draw() {
    const s = state(), t = years, w = wide(t), h = roof(t), left = tip(t), deep = Math.min(half(crack, t), DIG * t), cut = Math.max(0, half(crack, t) - deep);
    const nose = (x0) => `M${X(x0) - 2} ${SEA + 12}L${X(x0) + 5} ${Y(3)}L${X(x0) - 1} ${Y(9)}L${X(x0) + 7} ${TOP + 30}L${X(x0) + 9} ${TOP}`;
    // From the side: one block, with a hole in it that one can see through once both caves have met.
    if (s < 3) {
      svg.set(block, { d: `${nose(left)}H${W + 4}V${SEA + 12}Z${s === 2 ? hole(w, h) : ''}`, 'fill-rule': 'evenodd' });
      svg.show(part, false);
    } else {
      svg.set(block, { d: `M${X(crack + w)} ${SEA + 12}V${Y(h * 0.4)}L${X(crack + Math.max(w * 0.8, w - 4))} ${TOP}H${W + 4}V${SEA + 12}Z` });
      svg.show(part, true);
      svg.set(part, { d: s === 3 ? `${nose(left)}H${X(crack - Math.max(w * 0.8, w - 4))}L${X(crack - w)} ${Y(h * 0.4)}V${SEA + 12}Z` : `M${X(left)} ${SEA + 12}L${X(left) + 6} ${SEA - 5}L${X((left + crack - w) / 2)} ${SEA - 9}L${X(crack - w) - 4} ${SEA - 4}L${X(crack - w)} ${SEA + 12}Z` });
    }
    let l = '';
    for (const m of [12, 24, 37]) { const x0 = X(left) + 10, a = X(crack - w - 1), b = X(crack + w + 1), over = s < 3 && !(s === 2 && m < h) && !(s === 1 && m < h); l += over ? `M${x0} ${Y(m)}H${W}` : `${s === 4 ? '' : `M${x0} ${Y(m)}H${a}`}M${b} ${Y(m)}H${W}`; }
    svg.set(layers, { d: l });
    svg.show(cave, s === 1);
    if (s === 1) svg.set(cave, { d: hole(w, h), 'fill-opacity': 0.25 + 0.5 * limit(deep / half0(crack), 0, 1) });
    svg.show(seam, s < 3);
    svg.set(seam, { d: `M${X(crack)} ${TOP}l-3 14l5 14l-4 14${s === 0 ? 'l4 20l-3 22l2 24' : ''}` });
    // From above: each side has its cave, until they meet under the roof.
    const side = (from, to, sign) => { const list = []; for (let x = from; x <= to + 0.01; x += 1) { const a = Math.abs(x - crack), d = a < w ? deep * Math.sqrt(1 - (a / w) ** 2) ** 0.6 : 0; list.push([X(x), MIDDLE + sign * (half(x, t) - Math.min(d, half(x, t))) * PX * 0.95]); } return list; };
    const shape = (from, to) => `${points([...side(from, to, -1), ...side(from, to, 1).reverse()])}Z`;
    const apart = cut < 0.05;
    svg.set(plan, { d: apart ? shape(Math.ceil(crack + w), 184) : shape(Math.floor(left), 184) });
    svg.show(island, apart && s < 4);
    svg.show(low, s === 4);
    if (apart) for (const e of [island, low]) svg.set(e, { d: shape(Math.floor(left), Math.floor(crack - w)) });
    svg.show(bridge, s === 2);
    if (s === 2) { const y = half(crack, t) * PX * 0.95; svg.set(bridge, { d: `M${X(crack - w)} ${MIDDLE - y}H${X(crack + w)}V${MIDDLE + y}H${X(crack - w)}Z` }); }
    svg.show(seam2, s < 2);
    svg.set(seam2, { d: `M${X(crack)} ${MIDDLE - cut * PX * 0.95}L${X(crack) + 2} ${MIDDLE - cut * 0.6}L${X(crack) - 2} ${MIDDLE + cut * 0.6}L${X(crack)} ${MIDDLE + cut * PX * 0.95}` });
    rubble.clear();
    if (s === 3 || s === 4) for (let i = 0; i < 6; i++) rubble.add('path', { d: `M${X(crack) + (i - 2.5) * w * 0.55} ${SEA + 10}l3 ${-6 - (i * 7) % 5}l8 -1l4 7Z`, style: ROCK });
    let d = '';
    for (let x = 0; x < W; x += 24) d += `${x ? '' : `M0 ${SEA}`}q6 -7 12 0t12 0`;
    svg.set(waves, { d });
    svg.set(word, {}, NAMES[s]);
    const [x, y] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 19} ${y - 4}l-5 4l5 4M${x + 19} ${y - 4}l5 4l-5 4` });
  }
  stage.drawn(draw);
  stage.numbers(() => `**${years} years** | the headland is **${Math.round(half0(crack) * 2)} m** thick at the crack`);
  stage.handle({
    at: hold, way: 'sideways', to: (x) => { crack = limit(Math.round(x / PX), 76, 140); },
    axes: [{ label: 'Place of the crack', min: 76, max: 140, step: 1, get: () => crack, set: (v) => { crack = v; }, say: (v) => `${v - TIP} m from the tip` }],
  });
  stage.slider({ label: 'Years', min: 0, max: LAST, step: 50, get: () => years, set: (v) => { years = v; } });
  const put = (c, y) => () => { crack = c; years = y; stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { arch: still(() => state() === 2), stack: still(() => state() === 3), lasts: still(() => state() === 3 && years >= 2500) },
    solve: { arch: put(92, 850), stack: put(92, 1900), lasts: put(122, 2500) },
  };
});
