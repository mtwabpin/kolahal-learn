// Layers that are pushed together: warm and deep they fold, cold and near the top they break. A second handle wears the land down, and the strip above shows
// what somebody who walks over it would find. Each layer keeps its area, and the middle one its length.
visual('earth-rock-folds', (stage) => {
  const W = 360, H = 296, LEFT = 12, LONG = 320, BASE = 246, THICK = 90, LAYERS = 5, SKY = 60, MAP = [22, 46]; // layer 0 is the lowest and the oldest
  const COLORS = ['c', 'b', 'd', 'a', 'f'], TILT = Math.tan(TAU / 12), CRACK = 150; // the crack meets the old surface here and goes down to the right at 30 degrees
  let push = 0, cut = SKY, cold = false; // push: the part by which it is shorter; cut: how far down the land is worn, as a place in the drawing

  // ---- The numbers ----
  const wide = () => LONG * (1 - push), thick = () => THICK / (1 - push);
  const WAVES = 1.5;
  /** How high the waves are, so that a layer is as long as it was: found by trying. */
  function high(p = push) {
    const l = LONG * (1 - p), k = TAU * WAVES / l, long = (a) => { let s = 0; for (let i = 0; i < 90; i++) { const d = a * k * Math.sin(k * (i + 0.5) / 90 * l); s += Math.hypot(1, d); } return s / 90 * l; };
    let a = 0, b = 80;
    for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (long(m) < LONG) a = m; else b = m; }
    return p ? (a + b) / 2 : 0;
  }
  let wave = 0;
  const arch = (x) => wave * Math.cos(TAU * WAVES * ((x - LEFT) / wide() - 0.5)), flatTop = BASE - THICK;
  const slid = () => LONG * push; // the upper block goes so far to the left, and up the crack
  const crack = (x) => flatTop + (x - CRACK) * TILT;
  /** What is at a place: a layer from 0 to 4, −1 for the rock under them, 5 for rubble, and nothing in the air. */
  function rock(x, y) {
    const layer = (up, each) => (up < 0 ? -1 : up < each * LAYERS ? Math.floor(up / each) : undefined);
    if (!cold) return x > LEFT + wide() ? undefined : layer(BASE - arch(x) - y, thick() / LAYERS);
    const d = slid();
    if (y < crack(x) && x < LEFT + LONG - d) { const l = layer(BASE - (y + d * TILT), THICK / LAYERS); if (l !== undefined && x + d > LEFT) return l; }
    if (y >= crack(x) || x <= CRACK) { const l = layer(BASE - y, THICK / LAYERS); if (l !== undefined) return l; }
    return push && x < CRACK && y > crack(x) - 1 && y > flatTop - (x - (CRACK - d - 34)) * d * TILT / 34 && y < flatTop ? 5 : undefined;
  }
  /** The surface at x, and what is there. */
  function ground(x) { for (let y = Math.max(SKY - 4, cut); y < H; y += 1) { const r = rock(x, y + 0.5); if (r !== undefined) return [y, r]; } return [H, -1]; }
  const atTop = (x) => ground(x)[1];

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'Layers of rock in a cut, and above them a map of what lies at the surface. The layers can be pushed together and worn down');
  svg.add('text', { x: LEFT, y: 14 }, 'seen from above');
  const map = svg.group();
  const ids = ['earth-folds-cut', 'earth-folds-up', 'earth-folds-low'], clips = ids.map((id) => { const c = svg.add('clipPath', { id }), p = svg.add('path'); c.append(p); return p; });
  const ghost = svg.add('path', { class: 'f dashed' }), all = svg.group({ 'clip-path': `url(#${ids[0]})` });
  const block = (parent) => ({ deep: parent.add('path', { class: 'f area plain', style: 'fill-opacity:.16' }), layers: COLORS.map((c) => [parent.add('path', { style: 'fill:var(--card);stroke:none' }), parent.add('path', { class: `${c} area`, style: 'fill-opacity:.45;stroke-width:1.2' })]) });
  const low = block(all.group({ 'clip-path': `url(#${ids[2]})` })), upper = block(all.group({ 'clip-path': `url(#${ids[1]})` })), rubble = all.add('path', { class: 'f area', style: 'stroke-dasharray:1 4;stroke-width:3' }), split = all.add('path', { class: 'c heavy' });
  const numbers = COLORS.map((c, i) => svg.add('text', { class: 'middle strong' }, String(i + 1))), level = svg.add('path', { class: 'd bold' });
  const handles = ['d', 'e'].map((c) => [svg.add('path', { class: `${c} bold` }), svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const places = [() => [LEFT + 14, cut], () => [LEFT + LONG - slid(), 214 - (cold ? slid() * TILT : 0)]];
  const span = (from, to, n = 60) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);
  const line = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

  /** Puts the layers of a block between x1 and x2. base(x) is their lower side. */
  function lay(b, x1, x2, base, each) {
    const xs = span(x1, x2), back = [...xs].reverse();
    svg.set(b.deep, { d: `${line(xs.map((x) => [x, base(x)]))}L${x2} ${H}L${x1} ${H}Z` });
    b.layers.forEach((e, i) => { const d = `${line([...xs.map((x) => [x, base(x) - each * (i + 1)]), ...back.map((x) => [x, base(x) - each * i])])}Z`; for (const p of e) svg.set(p, { d }); });
  }
  function draw() {
    wave = cold ? 0 : high();
    const d = slid(), right = LEFT + LONG - d;
    svg.set(clips[0], { d: `M0 ${cut}H${W}V${H}H0Z` });
    if (cold) {
      svg.set(clips[2], { d: `M0 0H${CRACK}V${flatTop}L${W} ${crack(W)}V${H}H0Z` });
      svg.set(clips[1], { d: `M0 ${crack(0)}L${W} ${crack(W)}V0H0Z` });
      lay(low, LEFT, LEFT + LONG, () => BASE, THICK / LAYERS);
      lay(upper, LEFT - d, right, () => BASE - d * TILT, THICK / LAYERS);
    } else {
      svg.set(clips[2], { d: `M0 0H${W}V${H}H0Z` });
      svg.set(clips[1], { d: '' });
      lay(low, LEFT, right, (x) => BASE - arch(x), thick() / LAYERS);
    }
    svg.show(upper.deep, cold);
    svg.set(rubble, { d: cold && push ? `M${CRACK} ${flatTop}L${CRACK - d} ${flatTop - d * TILT}L${CRACK - d - 34} ${flatTop}Z` : '' });
    svg.set(split, { d: cold && push ? `M${CRACK - d} ${crack(CRACK - d)}L${LEFT + LONG} ${crack(LEFT + LONG)}` : '' });
    // What was worn off, as an outline.
    const top = cold ? [[CRACK - d, flatTop - d * TILT], [right, flatTop - d * TILT], [right, flatTop - d * TILT + 40]] : span(LEFT, right).map((x) => [x, BASE - arch(x) - thick()]);
    svg.set(ghost, { d: cut > SKY + 4 ? line(top) : '' });
    svg.set(level, { d: `M${LEFT} ${cut}H${W - 4}` });
    // The strip: what lies at the surface, from the left to the right.
    map.clear();
    let from = LEFT, now = atTop(LEFT + 1);
    for (let x = LEFT + 1; x <= LEFT + LONG + 2; x += 1) {
      const r = x > LEFT + LONG ? null : atTop(x);
      if (r === now) continue;
      if (x - from > 0.5 && now >= 0) {
        map.add('rect', { x: from, y: MAP[0], width: x - from, height: MAP[1] - MAP[0], class: `${COLORS[now] ?? 'f'} area`, style: `stroke-width:1;fill-opacity:${now > 4 ? 0.15 : 0.45}` });
        if (x - from > 13 && now < 5) map.add('text', { x: (from + x) / 2, y: MAP[1] - 7, class: 'middle strong' }, String(now + 1));
      }
      [from, now] = [x, r];
    }
    numbers.forEach((e, i) => {
      const x = cold ? LEFT + 52 : LEFT + wide() / 2, y = BASE - arch(x) - (i + 0.5) * (cold ? THICK : thick()) / LAYERS + 5;
      svg.set(e, { x, y });
      svg.show(e, y - 12 > cut);
    });
    handles.forEach(([way, halo, grip], i) => {
      const [x, y] = places[i]();
      for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
      svg.set(way, { d: i ? `M${x - 19} ${y - 5}l-5 5l5 5` : `M${x - 5} ${y + 19}l5 5l5 -5` });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Pushed together by **${Math.round(push * 100)}%** | ${push < 0.005 ? 'the layers lie flat' : cold ? 'the rock broke' : 'the rock folded'}`);
  stage.handle({
    at: places[0], way: 'upright', to: (_, y) => { cut = limit(snap(y, 2), SKY, 214); },
    axes: [{ label: 'How far the land is worn down', min: SKY, max: 214, step: 2, get: () => cut, set: (v) => { cut = v; }, say: (v) => `${Math.round((v - SKY) / (214 - SKY) * 100)}% of the way` }],
  });
  stage.handle({
    at: places[1], way: 'sideways', to: (x) => { push = limit(snap((LEFT + LONG - x) / LONG, 0.01), 0, 0.35); },
    axes: [{ label: 'How much shorter the layers are pushed', min: 0, max: 0.35, step: 0.01, get: () => push, set: (v) => { push = round(v, 2); }, say: (v) => `${Math.round(v * 100)}%` }],
  });
  stage.choice({ label: 'What the rock is like', options: ['Deep and warm', 'Cold, near the top'], get: () => (cold ? 1 : 0), set: (i) => { cold = !!i; } });
  const set = (p, c, k) => () => { [push, cut, cold] = [p, c, k]; stage.update(); };
  /** Whether layer i comes to the surface in the middle of the arch. */
  const middle = () => atTop(LEFT + wide() / 2);
  return {
    checks: {
      fold: () => !cold && push >= 0.25,
      wear: () => !cold && push >= 0.15 && middle() <= 1,
      breaks: () => cold && push >= 0.2 && cut <= 100, // with the upper block still whole
    },
    solve: { fold: set(0.3, SKY, false), wear: set(0.3, 166, false), breaks: set(0.25, SKY, true) },
  };
});
