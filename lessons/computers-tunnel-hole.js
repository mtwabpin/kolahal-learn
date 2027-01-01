// Two homes, each behind a router that lets in only answers. Time goes down, and packets are slanted lines. A finger pulls the moments at which both send.
visual('computers-tunnel-hole', (stage) => {
  // In seconds. Real packets mostly need less than a fifth of a second and real doors stay open longer: slowed down, both can be seen.
  const NEAR = 0.5, FAR = 2.5, OPEN = 8, LAST = 19;
  let a = 3, b = 16;
  /** A router's door is open to the other side from the moment its own packet goes out. */
  const open = (own, t) => t >= own + NEAR && t <= own + NEAR + OPEN;
  const gotA = () => open(b, a + FAR), gotB = () => open(a, b + FAR); // gotA: A's packet gets in at B's router

  const W = 360, H = 320, LANES = [22, 104, 256, 338], TOP = 44, UNIT = 11.4, Y = (t) => TOP + t * UNIT;
  const svg = stage.svg(W, H, 'Two people and their routers as four lines, with time going down, and the packets that both send');
  const g = svg.group();
  function wall(x, own, name) {
    const [from, to] = [Y(own + NEAR), Math.min(Y(own + NEAR + OPEN), H - 8)];
    g.add('line', { x1: x, x2: x, y1: TOP - 8, y2: from, class: 'f', style: 'stroke-width:7' });
    if (to < H - 8) g.add('line', { x1: x, x2: x, y1: to, y2: H - 8, class: 'f', style: 'stroke-width:7' });
    g.add('rect', { x: x - 8, y: from, width: 16, height: to - from, rx: 5, class: 'd area' });
    g.add('text', { x, y: 30, class: 'middle' }, name);
  }
  function packet(own, back, color, ok) {
    const [x0, x1, x2, x3] = back ? [...LANES].reverse() : LANES, far = Y(own + FAR);
    g.add('path', { d: `M${x0} ${Y(own)}L${x1} ${Y(own + NEAR)}L${x2} ${far}`, class: `${color} bold` });
    if (ok) g.arrow(`${color} bold`).to(x2, far, x3 + (back ? 4 : -4), Y(own + FAR + NEAR));
    else {
      g.add('circle', { cx: x2 + (back ? 9 : -9), cy: far, r: 10, class: 'c solid plain' });
      g.add('path', { d: `M${x2 + (back ? 9 : -9) - 3.5} ${far - 3.5}l7 7m0 -7l-7 7`, style: 'stroke:var(--card);stroke-width:2.5' });
    }
  }
  function draw() {
    g.clear();
    for (const [x, name, c] of [[LANES[0], 'Ada', 'a'], [LANES[3], 'Ben', 'b']]) {
      g.add('line', { x1: x, x2: x, y1: TOP - 8, y2: H - 8, class: c });
      g.add('text', { x, y: 30, class: `middle strong ${c}` }, name);
    }
    wall(LANES[1], a, 'her router');
    wall(LANES[2], b, 'his router');
    packet(a, false, 'a', gotA());
    packet(b, true, 'b', gotB());
    for (const [x, t] of [[LANES[0], a], [LANES[3], b]]) {
      g.add('circle', { cx: x, cy: Y(t), r: 14, class: 'e halo' });
      g.add('circle', { cx: x, cy: Y(t), r: 8, class: 'e grip' });
    }
  }
  stage.drawn(draw);
  const pull = (set) => ({ to: (x, y) => set((y - TOP) / UNIT), way: 'upright' });
  const setA = (v) => { a = limit(Math.round(v), 0, LAST); }, setB = (v) => { b = limit(Math.round(v), 0, LAST); };
  stage.handle({ at: () => [LANES[0], Y(a)], ...pull(setA), axes: [{ label: 'Ada sends after', min: 0, max: LAST, step: 1, get: () => a, set: setA, say: (v) => `${v} s` }] });
  stage.handle({ at: () => [LANES[3], Y(b)], ...pull(setB), axes: [{ label: 'Ben sends after', min: 0, max: LAST, step: 1, get: () => b, set: setB, say: (v) => `${v} s` }] });
  const word = (ok) => (ok ? '[d:gets in]' : '[c:stays outside]');
  stage.numbers(() => `[a:Ada's packet] ${word(gotA())} | [b:Ben's packet] ${word(gotB())}`);
  const rest = () => !stage.held, put = (x, y) => () => { [a, b] = [x, y]; stage.update(); };
  return { checks: { one: () => rest() && gotB() && !gotA(), both: () => rest() && gotA() && gotB() }, solve: { one: put(3, 8), both: put(3, 4) } };
});
