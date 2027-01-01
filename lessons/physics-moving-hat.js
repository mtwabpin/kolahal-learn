// A hat falls into a river from a boat that goes upstream. Later the boat turns and gets it. Above is the river, below where everything is as
// time goes on, downward. However strong the current is, the way back takes as long as the way out: for the water the hat lies still.
visual('physics-moving-hat', (stage) => {
  const ROW = 80, LEAST = 4, MOST = 12, MID = 180, PX = 0.165, TOP = 88, PER = 8.2, RIVER = 30, FLOW = 50, TAIL = 252; // meters a minute through the water, units for a meter and for a minute
  let turn = 6, flow = 20, water = false, now = null; // now: minutes, for the picture above

  // ---- The numbers ----  (meters from the bridge, downstream is positive)
  const end = () => 2 * turn, hat = (t) => flow * t;
  const boat = (t) => hat(t) - ROW * (t <= turn ? t : 2 * turn - t);
  /** The same place as somebody sees it who drifts with the water, or who sits on the bank. */
  const seen = (x, t) => MID + (x - (water ? flow * t : 0)) * PX, Y = (t) => TOP + t * PER;

  const svg = stage.svg(360, 296, 'A river with a bridge, a boat and a hat, and below it lines for where they are at each time');
  svg.add('rect', { x: 0, y: 8, width: 360, height: 60, class: 'plain', style: 'fill:color-mix(in srgb, var(--info) 12%, var(--card))' });
  const clip = `cut${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { x: 0, y: 8, width: 360, height: 60 }));
  const waves = svg.group({ 'clip-path': `url(#${clip})` }).group();
  for (let i = -1; i < 7; i++) for (const y of [18, 42, 62]) waves.add('path', { d: `M${i * 60 + y % 40} ${y}q5 -4 10 0t10 0`, style: 'stroke:var(--info);stroke-opacity:.45' });
  const bridge = svg.add('path', { d: 'M-7 2V74M7 2V74', class: 'f heavy' });
  const arrow = svg.arrow('b heavy'), grip = ['b halo', 'b grip'].map((c, i) => svg.add('circle', { cy: FLOW, r: i ? 8 : 14, class: c }));
  const hatUp = svg.add('path', { d: 'M-9 3H9M-5 3V-5H5V3', class: 'c area', style: 'stroke-width:2.5;fill-opacity:.6' }), boatUp = svg.add('path', { d: 'M-15 -6H5Q12 -5 17 0Q12 5 5 6H-15Z', class: 'a area', style: 'stroke-width:2;fill-opacity:.6' });
  // Time goes down.
  for (let t = 0; t <= 24; t += 4) svg.add('line', { x1: 0, x2: 360, y1: Y(t), y2: Y(t), class: 'grid' });
  const post = svg.add('line', { y1: TOP, class: 'f', style: 'stroke-width:3;stroke-opacity:.6' }), hatLine = svg.add('line', { y1: TOP, class: 'c heavy' }), boatLine = svg.add('path', { class: 'a heavy' });
  const level = [0, 1].map(() => svg.add('line', { x1: 0, x2: 360, class: 'f dashed' })), words = [0, 1].map(() => svg.add('text', { class: 'strong' }));
  const meet = svg.add('circle', { r: 6, class: 'c dot' }), dots = [svg.add('circle', { r: 5, class: 'c dot' }), svg.add('circle', { r: 5, class: 'a dot' })];
  const turnGrip = ['a halo', 'a grip'].map((c, i) => svg.add('circle', { r: i ? 8 : 14, class: c }));

  function moving() {
    const t = Math.min(now ?? end(), end());
    svg.set(boatUp, { transform: `translate(${round(seen(boat(t), t), 1)} 24)${t < turn ? ' scale(-1 1)' : ''}` });
    svg.set(hatUp, { transform: `translate(${round(seen(hat(t), t), 1)} 26)` });
    svg.set(bridge, { transform: `translate(${round(seen(0, t), 1)} 0)` });
    svg.set(waves.root, { transform: `translate(${water ? 0 : round(flow * t * PX % 60, 1)} 0)` });
    svg.set(dots[0], { cx: seen(hat(t), t), cy: Y(t) });
    svg.set(dots[1], { cx: seen(boat(t), t), cy: Y(t) });
  }
  function draw() {
    const T = end(), last = [seen(hat(T), T), Y(T)], out = [seen(boat(turn), turn), Y(turn)];
    svg.set(post, { x1: seen(0, 0), x2: seen(0, T), y2: Y(T) });
    svg.set(hatLine, { x1: seen(0, 0), x2: last[0], y2: last[1] });
    svg.set(boatLine, { d: `M${seen(0, 0)} ${TOP}L${out.map((v) => round(v, 1)).join(' ')}L${last.map((v) => round(v, 1)).join(' ')}` });
    svg.set(meet, { cx: last[0], cy: last[1] });
    for (const e of turnGrip) svg.set(e, { cx: out[0], cy: out[1] });
    [turn, T].forEach((t, i) => svg.set(level[i], { y1: Y(t), y2: Y(t) }));
    svg.set(words[0], { x: 356, y: Y(turn) - 5, class: 'a strong end' }, `turns: ${turn} min`);
    svg.set(words[1], { x: water ? 356 : 4, y: Y(T) - 5, class: `c strong${water ? ' end' : ''}` }, `back: ${T} min`);
    const tip = TAIL + flow * 2;
    arrow.to(TAIL, FLOW, tip, FLOW, 12);
    for (const e of grip) svg.set(e, { cx: tip });
    moving();
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Current] ${flow} m/min | the [c:hat] has drifted ${hat(end())} m`);
  const setTurn = (v) => { turn = limit(Math.round(v), LEAST, MOST); now = null; }, setFlow = (v) => { flow = limit(snap(v, 10), 0, 40); now = null; };
  stage.handle({ at: () => [seen(boat(turn), turn), Y(turn)], to: (x, y) => setTurn((y - TOP) / PER), way: 'upright', axes: [{ label: 'When the boat turns', min: LEAST, max: MOST, step: 1, get: () => turn, set: setTurn, say: (v) => `after ${v} minutes` }] });
  stage.handle({ at: () => [TAIL + flow * 2, FLOW], to: (x) => setFlow((x - TAIL) / 2), way: 'sideways', axes: [{ label: 'Current', min: 0, max: 40, step: 10, get: () => flow, set: setFlow, say: (v) => `${v} meters a minute` }] });
  stage.choice({ label: 'Seen from', options: ['From the bank', 'From the water'], get: () => (water ? 1 : 0), set: (v) => { water = !!v; now = null; } });
  // It rests for a moment where they meet, then goes over the trip again.
  let rest = 1.2;
  stage.motion((s) => {
    if (now === null) { rest -= s; if (rest > 0) return; now = 0; }
    now += s * 4;
    if (now >= end()) { now = null; rest = 1.6; }
    moving();
  });
  const go = (change) => () => { now = null; change(); stage.update(); };
  return {
    checks: { ten: () => turn === 10 && !stage.held, strong: () => turn === 10 && flow === 40 && !stage.held, water: () => water && flow > 0 && !stage.held },
    solve: { ten: go(() => { turn = 10; }), strong: go(() => { turn = 10; flow = 40; }), water: go(() => { water = true; }) },
  };
});
