// A printer that lays threads of plastic in layers. A thread holds if enough of it lies on the one below. The finger raises the nozzle, and pulls the arms of the part flatter.
visual('things-print-layers', (stage) => {
  const LAYERS = 22, HIGH = 9, WIDE = 18, HALF = 27, REACH = 117, HOLDS = 0.5, DEG = TAU / 360; // units: a layer's height, a thread's width, half of the foot, and of the top
  let lean = 30, done = 3, over = false;
  const W = 360, H = 292, BED = 262, CX = 148, TOP = BED - LAYERS * HIGH;
  /** Half of the part's width at height [y] over the bed, with its arms up. The arms lean by [lean] degrees from upright. */
  const half = (y) => limit(REACH - (LAYERS * HIGH - y) * Math.tan(lean * DEG), HALF, REACH), root = () => (REACH - HALF) / Math.tan(lean * DEG);
  const halfOf = (k) => { const y = over ? LAYERS - 1 - k : k; return y === LAYERS - 1 ? REACH : half((y + 1) * HIGH); };
  /** The threads of each layer on the right side: [x of its middle, whether it holds]. What falls carries nothing. */
  function threads() {
    const out = [];
    let carry = Infinity; // how far out the layer below reaches
    for (let k = 0; k < LAYERS; k++) {
      const wide = halfOf(k), list = [];
      let held = 0;
      // From the middle outward, and the last one along the edge.
      for (let x = 0; x < wide - WIDE / 2 - 4; x += WIDE) list.push([x, true]);
      list.push([wide - WIDE / 2, true]);
      for (const t of list) { const on = (carry - (t[0] - WIDE / 2)) / WIDE; t[1] = on >= HOLDS - 1e-6; if (t[1]) held = t[0] + WIDE / 2; }
      carry = held;
      out.push(list);
    }
    return out;
  }
  const svg = stage.svg(W, H, 'A part seen from the front, made of layers of plastic thread, and the nozzle that lays them');
  svg.add('path', { d: `M12 ${BED + 5}H${W - 64}`, class: 'f', style: 'stroke-width:8' });
  const wish = svg.add('path', { class: 'f dashed' }), good = svg.add('path', { class: 'a', style: 'fill:var(--c);fill-opacity:.35;stroke-width:1.3' }), bad = svg.add('path', { class: 'c', style: 'stroke-width:4;stroke-opacity:.75' });
  const rail = svg.add('path', { class: 'f', style: 'stroke-width:5;stroke-opacity:.6' }), head = svg.add('path', { class: 'e area bold' }), feed = svg.add('path', { class: 'a bold' });
  const halo = svg.add('circle', { cx: 334, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 334, r: 8, class: 'e grip' });
  const slope = svg.add('path', { class: 'b bold' }), halo2 = svg.add('circle', { r: 14, class: 'b halo' }), grip2 = svg.add('circle', { r: 8, class: 'b grip' });
  const says = svg.add('text', { x: 8, y: 288, class: 'strong' });
  const level = (k) => BED - k * HIGH, rootAt = () => [CX + HALF, flip(TOP + Math.min(root(), LAYERS * HIGH - 9))];
  let fell = 0;
  const flip = (y) => (over ? TOP + BED - y : y);
  function draw() {
    const all = threads();
    let g = '', b = '';
    fell = 0;
    all.slice(0, done).forEach((list, k) => {
      const y = level(k) - HIGH / 2;
      for (const [x, holds] of list) for (const side of x < 1 ? [1] : [-1, 1]) {
        const at = CX + side * x;
        if (holds) g += `M${round(at - WIDE / 2 + 4, 1)} ${y - HIGH / 2 + 0.5}h${WIDE - 8}a4 4 0 0 1 0 ${HIGH - 1}h${-WIDE + 8}a4 4 0 0 1 0 ${1 - HIGH}Z`;
        else { fell++; const long = 14 + (k * 7 + Math.round(x)) % 17, end = Math.min(BED - 4, y + long * 2); b += `M${round(at - 7 * side, 1)} ${y}q${8 * side} 2 ${4 * side} ${round((end - y) / 2)}t${3 * side} ${round((end - y) / 2)}`; }
      }
    });
    svg.set(good, { d: g });
    svg.set(bad, { d: b });
    const r = Math.min(root(), LAYERS * HIGH), ys = [BED, TOP + r, TOP + 2, TOP].map(flip);
    svg.set(wish, { d: `M${CX - HALF} ${ys[0]}V${ys[1]}L${CX - REACH} ${ys[2]}V${ys[3]}H${CX + REACH}V${ys[2]}L${CX + HALF} ${ys[1]}V${ys[0]}Z` });
    const y = level(done), last = all[Math.max(0, done - 1)].at(-1)[0], x = CX + (done ? last : 0);
    svg.set(rail, { d: `M12 ${y - 26}H334` });
    svg.set(head, { d: `M${x - 13} ${y - 40}h26v22l-9 14h-8l-9 -14Z` });
    svg.set(feed, { d: `M${x} ${y - 40}V${Math.max(2, y - 70)}` });
    for (const e of [halo, grip]) svg.set(e, { cy: y - 26 });
    const [rx, ry] = rootAt();
    for (const e of [halo2, grip2]) svg.set(e, { cx: rx, cy: ry });
    svg.set(slope, { d: `M${rx} ${ry}L${CX + REACH} ${over ? BED - 2 : TOP + 2}` });
    svg.set(says, { class: `${fell ? 'c' : done === LAYERS ? 'd' : 'f'} strong` }, fell ? 'threads hang in the air' : done === LAYERS ? 'all threads hold' : `${done} of ${LAYERS} layers`);
  }
  stage.drawn(draw);
  const rest = () => { const s = HIGH * Math.tan(lean * DEG) / WIDE; return over ? 1 : Math.max(0, 1 - s); };
  stage.numbers(() => `The arms lean by [b:${lean}°] | At the edge [a:${Math.round(rest() * 100)}%] of a thread lies on the one below`);
  const raise = (v) => { done = limit(Math.round(v), 0, LAYERS); }, tilt = (v) => { lean = limit(Math.round(v), 26, 86); };
  stage.handle({ at: () => [334, level(done) - 26], way: 'upright', to: (_, y) => raise((BED - 26 - y) / HIGH), axes: [{ label: 'Height of the nozzle', min: 0, max: LAYERS, step: 1, get: () => done, set: raise, say: (v) => `${v} layers` }] });
  stage.handle({ at: rootAt, way: 'upright', to: (_, y) => { const r = flip(y) - TOP; tilt(Math.atan2(REACH - HALF, Math.max(r, 1)) / DEG); }, axes: [{ label: 'How far the arms lean', min: 26, max: 86, step: 1, get: () => lean, set: tilt, say: (v) => `${v} degrees from upright` }] });
  stage.choice({ label: 'How it lies on the bed', options: ['Arms up', 'On its head'], get: () => (over ? 1 : 0), set: (i) => { if (over !== (i === 1)) { over = i === 1; done = 1; } } });
  const all = () => done === LAYERS, go = (l, o) => () => { over = o; lean = l; done = LAYERS; stage.update(); };
  return {
    checks: { print: () => all() && !fell, flat: () => all() && !over && !fell && lean >= 43, fall: () => all() && !over && lean >= 70 && fell > 0, head: () => all() && over && lean >= 70 },
    solve: { print: go(30, false), flat: go(45, false), fall: go(80, false), head: go(80, true) },
  };
});
