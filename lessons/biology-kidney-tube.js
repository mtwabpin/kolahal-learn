// A kidney doesn't look for the waste. It lets everything small out of the blood and takes back what the body keeps. A finger opens
// the filter, puts pumps into the wall of the tube, and opens the way back for the water.
visual('biology-kidney-tube', (stage) => {
  const W = 360, H = 326, BLOOD = 46, TUBE = 128, WALL = 87, GATE = 70, TAP = 166, LONG = 42, SPOTS = [168, 226, 284];
  // What is in the blood: how large it is, and how it looks.
  const KINDS = [
    { name: 'blood cells', size: 12, c: 'c', many: 4 }, { name: 'proteins', size: 8, c: 'f', many: 6 }, { name: 'sugar', size: 4.4, c: 'b', many: 9 },
    { name: 'salt', size: 3.4, c: 'a', many: 9 }, { name: 'urea', size: 4.4, c: 'd', many: 9 }, { name: 'a drug', size: 5, c: 'e', many: 3 },
  ];
  const PUMPED = [2, 3, 4], HOME = [[36, 262], [98, 262], [160, 262]];
  // The width of the pores, where each pump is (null is on the shelf, else its spot), the pump in the hand, and how open the last part is for water.
  let pore = 4, spots = [null, null, null], drag = null, open = 0, time = 0;
  const pumped = (kind) => { const i = PUMPED.indexOf(kind); return i >= 0 && spots[i] !== null; };
  const passes = (kind) => KINDS[kind].size * 2 < pore;
  /** Liters of urine in a day: 15 with the last part shut for water, 0.5 with it wide open. */
  const liters = () => 15 * (0.5 / 15) ** open;

  // ---- Where each thing is ----

  // They enter at the left one after another, in an order that looks mixed but is always the same.
  const things = KINDS.flatMap((k, kind) => Array.from({ length: k.many }, (_, i) => ({ kind, start: (i + 0.13 + kind * 0.29) / k.many % 1, lane: ((i * 0.618 + kind * 0.37) % 1) - 0.5, x: null, y: null })));
  const ease = (v) => { const u = limit(v, 0, 1); return u * u * (3 - 2 * u); };
  function place({ kind, start, lane }) {
    const t = (start + time) % 1, { size } = KINDS[kind], wide = 2 * (20 - size);
    let x = -14 + t * 388, y = BLOOD + lane * wide;
    if (!passes(kind)) return [x, y];
    const low = TUBE + lane * 2 * (15 - size);
    // Through the filter, and back by its pump if there is one.
    y += (low - y) * ease((x - GATE + 24) / 48);
    if (pumped(kind)) { y += (BLOOD + lane * wide - y) * ease((x - SPOTS[spots[PUMPED.indexOf(kind)]] + 14) / 28); return [x, y]; }
    // Else around the bend and down.
    if (x > 318) { const over = x - 318; [x, y] = [318 + 12 * ease(over / 14) + lane * 14, low + over * 1.95]; }
    return [x, y];
  }

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A blood vessel above, a tube of the kidney below it, a filter between them, and a bag for the urine');
  const mix = (part, c = '--c') => `fill:color-mix(in srgb, var(${c}) ${part}%, var(--card))`;
  svg.add('rect', { x: -2, y: BLOOD - 27, width: W + 4, height: 54, class: 'c plain', style: mix(11) });
  svg.add('path', { d: `M0 ${BLOOD - 27}H360`, class: 'c' });
  svg.add('text', { x: 6, y: 13, class: 'c strong' }, 'blood →');
  // The tube, its bend, and the bag.
  svg.add('path', { d: `M30 ${WALL + 14}H330Q350 ${WALL + 14} 350 ${WALL + 34}V218H312V${TUBE + 27}H30Q18 ${TUBE + 27} 18 ${TUBE + 14}V${WALL + 26}Q18 ${WALL + 14} 30 ${WALL + 14}Z`, class: 'b plain', style: mix(11) });
  const water = svg.add('rect', { x: 236, width: 118, class: 'b plain' });
  svg.add('path', { d: 'M312 222H250Q236 222 236 236V306Q236 320 250 320H340Q354 320 354 306V236Q354 222 350 222', class: 'b', style: 'stroke-width:2' });
  const bag = svg.add('text', { x: 295, y: 312, class: 'middle', style: 'fill:var(--text)' }), urine = svg.add('text', { x: 228, y: 312, class: 'b strong end' }, 'urine');
  const wall = svg.add('path', { class: 'f', style: 'stroke-width:7;stroke-linecap:butt' }); svg.add('path', { d: `M312 222V${TUBE + 27}H30Q18 ${TUBE + 27} 18 ${TUBE + 14}V${WALL}`, class: 'f', style: 'stroke-width:2' });
  const right = svg.add('path', { d: `M330 ${WALL + 14}Q350 ${WALL + 14} 350 ${WALL + 34}V222`, class: 'f', style: 'stroke-width:2' }), leak = [0, 1, 2].map(() => svg.arrow('a'));
  const hole = svg.add('path', { class: 'dashed', style: 'stroke:var(--card);stroke-width:3' });
  svg.add('text', { x: 26, y: TUBE + 44 }, 'filter');
  svg.add('text', { x: 186, y: TUBE + 44, class: 'middle' }, 'tube of the kidney');
  svg.add('text', { x: 14, y: 226 }, 'Pumps for the wall:');
  const slots = SPOTS.map((x) => svg.add('circle', { cx: x, cy: WALL + 7, r: 15, class: 'dashed f' }));
  const edge = svg.add('clipPath', { id: 'kidney-edge' });
  edge.append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  const crowd = svg.group({ 'clip-path': 'url(#kidney-edge)' });
  const pumps = PUMPED.map((kind) => {
    const g = svg.group(), { c, name } = KINDS[kind];
    g.add('circle', { r: 17, class: c, style: `${mix(24)};stroke-width:2.5` });
    g.add('path', { d: 'M0 9V-8M-6 -2L0 -8L6 -2', class: c, style: 'stroke-width:3.5' });
    return { g, text: svg.add('text', { class: `${c} middle` }, name) };
  });
  const tap = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];
  const word = svg.add('text', { x: 282, y: 197, class: 'a end' }, 'water');

  const SHAPES = {
    2: (r) => `M${r} 0L${r / 2} ${r * 0.87}H${-r / 2}L${-r} 0L${-r / 2} ${-r * 0.87}H${r / 2}Z`, 4: (r) => `M${-r * 0.8} ${-r * 0.8}H${r * 0.8}V${r * 0.8}H${-r * 0.8}Z`, 5: (r) => `M0 ${-r * 1.2}L${r * 1.1} ${r * 0.8}H${-r * 1.1}Z`,
  };
  const marks = things.map(({ kind }) => {
    const { c, size } = KINDS[kind], g = crowd.group();
    if (SHAPES[kind]) g.add('path', { d: SHAPES[kind](size), class: `${c} solid`, style: 'stroke-width:1' });
    else g.add('circle', { r: size, class: kind > 1 ? `${c} solid plain` : c, style: kind > 1 ? '' : `${mix(kind ? 45 : 50)};stroke-width:2` });
    if (kind === 0) g.add('circle', { r: 5, class: 'c', style: 'stroke-opacity:.5' });
    return g;
  });
  const pumpAt = (i) => (drag?.i === i ? drag.p : spots[i] === null ? HOME[i] : [SPOTS[spots[i]], WALL + 7]);
  const tapAt = () => [312, TAP + open * LONG];

  /** Lets go of a pump: near the wall it takes the closest free spot. */
  function settle() {
    if (!drag || stage.held) return;
    const [x, y] = drag.p, { i } = drag;
    const free = [0, 1, 2].filter((s) => !spots.some((o, k) => o === s && k !== i)).sort((a, b) => Math.abs(SPOTS[a] - x) - Math.abs(SPOTS[b] - x));
    spots[i] = y < 190 ? free[0] : null;
    drag = null;
  }
  function draw(moved = stage.calm ? 1 : 0.16) {
    settle();
    // The filter is a row of pores, as wide as the finger makes them.
    const [one, two] = [GATE - 21, GATE + 21], half = pore / 2, y7 = WALL + 7;
    svg.set(wall, { d: `M0 ${y7}H${one - half}M${one + half} ${y7}H${two - half}M${two + half} ${y7}H360` });
    things.forEach((o, k) => {
      const [x, y] = place(o);
      // One that starts again at the left doesn't fly across the picture.
      if (o.x === null || Math.abs(x - o.x) > 60) [o.x, o.y] = [x, y];
      else [o.x, o.y] = [o.x + (x - o.x) * Math.max(moved, 0.5), o.y + (y - o.y) * moved];
      svg.set(marks[k].root, { transform: `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})` });
      svg.show(marks[k], o.y < 232);
    });
    pumps.forEach(({ g, text }, i) => {
      const [x, y] = pumpAt(i);
      svg.set(g.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
      svg.set(text, { x: HOME[i][0], y: 296 });
      svg.show(text, spots[i] === null && drag?.i !== i);
    });
    slots.forEach((e, s) => svg.show(e, !spots.includes(s)));
    const l = liters(), tall = 6 + 82 * (l / 15) ** 0.6, shade = 24 + 50 * open;
    svg.set(water, { y: 319 - tall, height: tall, style: mix(shade) });
    svg.set(bag, { y: tall > 30 ? 312 : 311 - tall }, passes(3) ? `${say(l, 1)} L a day` : 'empty');
    svg.show(water, passes(3));
    leak.forEach((a, k) => { const y = TAP + 6 + 15 * k; if (y < TAP + open * LONG + 1) a.to(308, y, 289, y, 8); else a.show(false); });
    svg.set(hole, { d: open > 0.02 ? `M312 ${TAP}V${TAP + open * LONG}` : '' });
    svg.show(word, open > 0.3);
    const [tx, ty] = tapAt();
    for (const e of tap) svg.set(e, { cx: tx, cy: ty });
  }
  stage.drawn(() => draw());
  const out = () => [2, 3, 4, 5].filter((k) => passes(k) && !pumped(k)).map((k) => KINDS[k].name);
  stage.numbers(() => `In the urine: **${pore > 24 ? 'even blood cells' : pore > 16 ? 'even proteins' : out().join(', ') || (passes(2) ? 'only water' : 'nothing yet')}**`);

  // ---- What a finger moves ----

  stage.slider({ label: 'Width of the pores', color: 'f', min: 4, max: 30, step: 1, get: () => pore, set: (v) => { pore = v; }, say: (v) => (v > 24 ? 'blood cells fit' : v > 16 ? 'proteins fit' : v > 10 ? 'small molecules fit' : 'too narrow') });
  PUMPED.forEach((kind, i) => stage.handle({
    at: () => pumpAt(i), to: (x, y) => { drag = { i, p: [limit(x, 16, 344), limit(y, 80, 300)] }; },
    axes: [{ label: `Pump for ${KINDS[kind].name}`, min: 0, max: 1, step: 1, get: () => (spots[i] === null ? 0 : 1), set: (v) => { drag = null; if (v < 0.5) spots[i] = null; else if (spots[i] === null) spots[i] = [0, 1, 2].find((s) => !spots.includes(s)); }, say: (v) => (v > 0.5 ? 'in the wall' : 'on the shelf') }],
  }));
  stage.handle({
    at: tapAt, to: (x, y) => { open = limit((y - TAP) / LONG, 0, 1); }, way: 'upright',
    axes: [{ label: 'The way back for water', min: 0, max: 1, step: 0.05, get: () => open, set: (v) => { open = v; }, say: () => `${say(liters(), 1)} L of urine a day` }],
  });
  stage.motion((s) => { time += s * 0.05; draw(); }, { held: false });
  const fine = () => passes(2) && passes(3) && passes(4) && passes(5) && !passes(1), still = () => !stage.held && !drag;
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { filter: fine, pumps: () => still() && fine() && pumped(2) && pumped(3) && !pumped(4), water: () => fine() && open > 0.97 },
    solve: { filter: go(() => { pore = 14; }), pumps: go(() => { pore = 14; spots = [0, 1, null]; }), water: go(() => { pore = 14; open = 1; }) },
  };
});
