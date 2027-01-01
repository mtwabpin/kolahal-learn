// A microscope is sharp at one depth only. A finger turns the focus through a thick drop of water. The view from above is calculated: what lies at another depth
// is spread out by the cone of light. At the side stands what was sharp at each depth, and from that the shape of the thing appears.
visual('biology-microscope-focus', (stage) => {
  // In µm: z is the height above the glass. A hollow ball (a thin shell), and two threads that run from front to back.
  const DEEP = 60, BALL = { x: -5, z: 34, r: 14 }, THREADS = [{ x: 18, z: 10, r: 2, color: 'b' }, { x: 15, z: 50, r: 1.5, color: 'c' }];
  const LENSES = [{ name: '10×', na: 0.25, deep: 8.5 }, { name: '40×', na: 0.65, deep: 1 }]; // deep: how thick the sharp layer is
  let lens = 0, focus = 43;
  const seen = [new Set([focus]), new Set()];
  const now = () => LENSES[lens], tan = () => Math.tan(Math.asin(now().na));
  /** How far a point at height z is spread in the view: nothing of it at the focus but what the waves of light do. */
  const spread = (z) => Math.hypot(Math.abs(z - focus) * tan() * 0.5, 0.25 / now().na * 0.55, 0.3);
  const bell = (d, s) => Math.exp(-d * d / (2 * s * s)) / s;
  /** How dark the ball is at a distance from its middle: the shell is cut into rings of equal area, each spread as its depth asks for. */
  function ball(r) {
    let sum = 0;
    for (let n = 0; n < 48; n++) {
      const dz = BALL.r * (2 * (n + 0.5) / 48 - 1), ring = Math.sqrt(BALL.r ** 2 - dz * dz), s = spread(BALL.z + dz);
      sum += (bell(r - ring, s) + bell(r + ring, s)) / Math.max(ring, s) / 48;
    }
    return sum;
  }

  const W = 360, H = 214, K = 2.93, VIEW = [96, 104, 88], BOX = [204, 16, 332, 192]; // K: units for 1 µm, in both pictures
  const svg = stage.svg(W, H, 'What is seen from above in a microscope, and the drop of water from the side with the layer that is sharp');
  const clip = svg.add('clipPath', { id: 'micro-focus' });
  clip.append(svg.add('circle', { cx: VIEW[0], cy: VIEW[1], r: VIEW[2] }));
  svg.add('circle', { cx: VIEW[0], cy: VIEW[1], r: VIEW[2] + 2, class: 'f bold', style: 'fill:color-mix(in srgb, var(--warn) 7%, var(--card))' });
  const defs = svg.add('defs'), make_ = (tag, id, attributes) => { const e = svg.add(tag, { id, gradientUnits: 'userSpaceOnUse', ...attributes }); defs.append(e); return e; };
  const STOPS = 40, REACH = 30; // the ball's picture is calculated up to 30 µm from its middle
  const bx = VIEW[0] + BALL.x * K, round_ = make_('radialGradient', 'micro-ball', { cx: bx, cy: VIEW[1], r: REACH * K });
  const stops = (parent, count, className) => Array.from({ length: count + 1 }, (_, n) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'stop'); s.setAttribute('offset', n / count); s.setAttribute('class', className); s.setAttribute('stop-color', 'var(--c)'); parent.append(s); return s; });
  const ballStops = stops(round_, STOPS, 'd');
  const scene = svg.group({ 'clip-path': 'url(#micro-focus)' });
  const low = THREADS.map((t, i) => {
    const x = VIEW[0] + t.x * K, g = make_('linearGradient', `micro-thread${i}`, { x1: x - 20 * K, x2: x + 20 * K, y1: 0, y2: 0 });
    return { t, x, stops: stops(g, 80, t.color) };
  });
  const strips = [0, 1].map((i) => ({ i, e: null }));
  strips[0].e = scene.add('rect', { x: low[0].x - 20 * K, y: 10, width: 40 * K, height: 190, class: 'plain', style: 'fill:url(#micro-thread0)' });
  scene.add('circle', { cx: bx, cy: VIEW[1], r: REACH * K, class: 'plain', style: 'fill:url(#micro-ball)' });
  strips[1].e = scene.add('rect', { x: low[1].x - 20 * K, y: 10, width: 40 * K, height: 190, class: 'plain', style: 'fill:url(#micro-thread1)' });

  const [L, T, R, B] = BOX, MIDDLE = (L + R) / 2, Y = (z) => B - z * K;
  svg.add('rect', { x: L, y: T, width: R - L, height: B - T, rx: 3, class: 'f', style: 'fill:color-mix(in srgb, var(--info) 9%, var(--card))' });
  svg.add('path', { d: `M${L - 8} ${B + 3}H${R + 8}`, class: 'f heavy' });
  const layer = svg.add('rect', { x: L, width: R - L, class: 'e plain', style: 'fill:var(--c);fill-opacity:.25' }), marks = svg.group();
  const plane = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { cx: 342, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 342, r: 8, class: 'e grip' });
  svg.add('text', { x: VIEW[0], y: 210, class: 'middle' }, 'seen from above');
  svg.add('text', { x: MIDDLE, y: 210, class: 'middle' }, 'from the side');

  function draw() {
    const top = 1.15 * ball0;
    ballStops.forEach((s, n) => s.setAttribute('stop-opacity', round(limit(ball(n / STOPS * REACH) / top, 0, 0.95) * (n === STOPS ? 0 : 1), 3)));
    for (const { t, stops: list } of low) {
      const s = Math.hypot(t.r * 0.6, spread(t.z)), peak = Math.min(1, t.r * 0.75 / s);
      list.forEach((e, n) => { const d = (n / 80 - 0.5) * 40; e.setAttribute('stop-opacity', round(0.95 * peak * Math.exp(-((d / s) ** 2) / 2), 3)); });
    }
    svg.set(layer, { y: Y(focus + now().deep / 2), height: now().deep * K });
    svg.set(plane, { d: `M${L} ${Y(focus)}H328` });
    for (const g of [halo, grip]) svg.set(g, { cy: Y(focus) });
    // What was sharp at each depth that was looked at: a mark as tall as the sharp layer, since within it no depth can be told.
    marks.clear();
    const tall = Math.max(now().deep * K, 2.4), d = { b: '', c: '', d: '' };
    for (const z of seen[lens]) {
      const add = (c, x) => { d[c] += `M${round(MIDDLE + x * K, 1)} ${round(Math.max(Y(z) - tall / 2, T + 1), 1)}V${round(Math.min(Y(z) + tall / 2, B - 1), 1)}`; };
      const dz = z - BALL.z;
      if (Math.abs(dz) <= BALL.r) { const ring = Math.sqrt(BALL.r ** 2 - dz * dz); if (BALL.r - Math.abs(dz) < 1.1) for (let x = -ring; x <= ring + 0.1; x += 1) add('d', BALL.x + x); else for (const s of [-1, 1]) add('d', BALL.x + s * ring); }
      for (const t of THREADS) if (Math.abs(z - t.z) <= t.r) { const half = Math.sqrt(t.r ** 2 - (z - t.z) ** 2); for (const s of half ? [-1, 1] : [0]) add(t.color, t.x + s * half); }
    }
    for (const c of ['b', 'c', 'd']) marks.add('path', { d: d[c], class: c, style: `stroke-width:3;stroke-linecap:butt;stroke-opacity:${lens ? 1 : 0.55}` });
  }
  const at = [lens, focus];
  [lens, focus] = [1, BALL.z];
  const ball0 = Math.max(...Array.from({ length: 60 }, (_, n) => ball(n / 4))); // the darkest the ball gets
  [lens, focus] = at;
  stage.drawn(draw);
  stage.numbers(() => `Sharp at **${focus} µm** above the glass | [e:sharp layer] ${lens ? 'about 1' : '8.5'} µm thick`);
  /** The focus goes through every depth on its way, as a screw does. */
  const put = (v) => { const to = limit(Math.round(v), 0, DEEP); for (let z = focus; z !== to; z += Math.sign(to - focus)) seen[lens].add(z); focus = to; seen[lens].add(to); };
  stage.handle({ at: () => [342, Y(focus)], way: 'upright', to: (_, y) => put((B - y) / K), axes: [{ label: 'The depth that is sharp', min: 0, max: DEEP, step: 1, get: () => focus, set: put, say: (v) => `${v} micrometers above the glass` }] });
  stage.choice({ label: 'The front lens', options: LENSES.map((l) => l.name), get: () => lens, set: (i) => { lens = i; seen[i].add(focus); } });
  const go = (i, ...to) => () => { lens = i; seen[i].add(focus); for (const z of to) put(z); stage.update(); };
  return {
    checks: { thread: () => !stage.held && Math.abs(focus - THREADS[0].z) <= 2, middle: () => !stage.held && lens === 1 && Math.abs(focus - BALL.z) <= 3, all: () => !stage.held && lens === 1 && seen[1].size >= DEEP - 2 },
    solve: { thread: go(0, 10), middle: go(1, BALL.z), all: go(1, 0, DEEP) },
    film: { all: async (film) => { await film.set(0, 0); await film.set(0, DEEP); } },
  };
});
