// An engine with a governor: two balls swing out when it gets faster, and a lever closes the valve. The finger changes the load and how strongly the lever acts.
visual('engineering-moving-governor', (stage) => {
  // Speed in turns a minute. Valve and load go from 0 to 1. The sleeve under the balls follows the speed like a damped spring.
  const WANTED = 300, MOST = 480, PUSH = 120, STIFF = 4, BRAKE = 2.4, STEP = 0.02, SPAN = 16;
  let on = 0, load = 0.5, gain = 1, speed = WANTED, sleeve = 0, moves = 0, t = 0, past = [[0, WANTED]], wheel = 0, sure = 0;
  const valve = () => (on ? limit(0.5 - gain / PUSH * sleeve, 0, 1) : 0.5);
  /** One step of the engine: what the valve gives beyond the load makes it faster. */
  function step() {
    speed = limit(speed + PUSH * (valve() - load) * STEP, 0, MOST);
    moves += (STIFF * (speed - WANTED - sleeve) - BRAKE * moves) * STEP;
    sleeve += moves * STEP;
    t += STEP;
    if (t - past.at(-1)[0] > 0.079) { past.push([t, speed]); while (past.length > 2 && past[1][0] < t - SPAN) past.shift(); }
  }
  /** How far the speed went up and down in the last seconds. */
  const swing = (s = 4) => { const last = past.filter(([q]) => q > t - s).map(([, v]) => v); return Math.max(...last) - Math.min(...last); };
  const steady = () => Math.abs(valve() - load) < 0.002 && Math.abs(moves) < 0.3 && swing(2) < 1, ended = () => steady() || (!on && (speed >= MOST || speed <= 0));
  const run = (s) => { for (let k = 0; k < s / STEP; k++) step(); };

  const W = 360, H = 326, X = 66, TOP = 24, ARM = 50, Y0 = TOP + ARM * Math.SQRT2, GATE = 212, Q = 0.25, svg = stage.svg(W, H, 'A governor with two balls, a lever and a valve, and below it the speed over time');
  svg.add('path', { d: `M${X} 8V148`, class: 'f heavy' });
  const arms = svg.add('path', { class: 'f bold' }), balls = [0, 1].map(() => svg.add('circle', { r: 10, class: 'e dot' })), collar = svg.add('rect', { x: X - 10, width: 20, height: 10, rx: 3, class: 'f solid' });
  const lever = svg.add('path', { class: 'f heavy' }), pivot = svg.add('path', { class: 'f solid' });
  // The steam comes from the left under the lever and goes to the engine.
  const PIPE = 136, pipe = svg.add('path', { d: `M${GATE - 62} ${PIPE - 20}H${GATE - 7}M${GATE + 7} ${PIPE - 20}H${GATE + 46}M${GATE - 62} ${PIPE + 20}H${GATE + 46}`, class: 'f bold' });
  const steam = svg.arrow('a'), gate = svg.add('rect', { x: GATE - 5, width: 10, height: 40, class: 'd solid plain' }), stem = svg.add('path', { class: 'd bold' });
  const open = svg.add('text', { x: GATE + 12, y: 92, class: 'd strong' });
  svg.add('circle', { cx: 308, cy: PIPE, r: 32, class: 'f area' });
  const spokes = svg.add('path', { class: 'f bold' });
  const plot = stage.plot({ svg, x: [0, SPAN], y: [200, 480], box: [40, 196, 348, 312], xStep: 2, yStep: 100, numbers: false });
  for (const v of [200, 300, 400]) svg.add('text', { x: 34, y: plot.Y(v) + 4, class: 'end' }, v);
  svg.add('text', { x: 348, y: 189, class: 'e end' }, 'turns a minute, over time');
  plot.inside.add('path', { d: `M40 ${plot.Y(WANTED)}H348`, class: 'f dashed' });
  const curve = plot.points(past, 'e bold'), dot = plot.inside.add('circle', { r: 5, class: 'e dot' });

  function draw() {
    const up = limit(sleeve * Q, -24, 46), y = Y0 - up, half = (y - TOP) / 2, out = Math.sqrt(ARM * ARM - half * half), mid = TOP + half;
    svg.set(arms, { d: [-1, 1].map((s) => `M${X} ${TOP}L${round(X + s * out, 1)} ${round(mid, 1)}L${X} ${round(y, 1)}`).join('') });
    balls.forEach((b, i) => svg.set(b, { cx: X + (i ? 1 : -1) * out, cy: mid }));
    svg.set(collar, { y: y - 5 });
    // The lever turns around its pivot. The closer that is to the sleeve, the more the other end moves: 40 units close the valve.
    const u = valve(), ratio = gain / PUSH * 40 / Q, px = X + (GATE - X) / (1 + ratio), end = Y0 + (0.5 - u) * 40;
    svg.set(lever, { d: on ? `M${X + 10} ${round(y, 1)}L${round(px, 1)} ${Y0}L${GATE} ${round(end, 1)}` : `M${X + 34} ${Y0 + 8}L${GATE} ${Y0}`, class: on ? 'f heavy' : 'f dashed' });
    svg.set(pivot, { d: `M${round(px, 1)} ${Y0 + 2}l-8 14h16Z` });
    svg.show(pivot, on);
    const low = PIPE + 20 - u * 40;
    svg.set(stem, { d: `M${GATE} ${round(on ? end : Y0, 1)}V${round(Math.max(low - 40, on ? end : Y0), 1)}` });
    svg.set(gate, { y: low - 40 });
    svg.set(steam.line, { style: `stroke-width:${round(1 + u * 12)};stroke-linecap:butt;stroke-opacity:.6` });
    steam.to(GATE - 60, PIPE + 20 - u * 20, GATE + 46, PIPE + 20 - u * 20, 9 + u * 9);
    svg.set(open, {}, `valve ${Math.round(u * 100)}% open`);
    svg.set(spokes, { d: [0, 1, 2].map((k) => { const a = wheel + k * TAU / 6; return `M${round(308 - 32 * Math.cos(a), 1)} ${round(PIPE - 32 * Math.sin(a), 1)}L${round(308 + 32 * Math.cos(a), 1)} ${round(PIPE + 32 * Math.sin(a), 1)}`; }).join('') });
    const from = Math.max(0, t - SPAN);
    curve.redo(past.concat([[t, speed]]).map(([a, b]) => [a - from, b]));
    svg.set(dot, { cx: plot.X(t - from), cy: plot.Y(speed) });
  }
  const time = stage.motion((s) => {
    for (let k = 0; k < Math.round(s * 2.4 / STEP); k++) step();
    wheel += s * speed / 300 * 4;
    sure = ended() ? sure + s : 0;
    if (sure > 0.5) time.rest();
    stage.update();
  }, { go: false, held: false });
  /** After a change: it goes on by itself, or is there at once where nothing moves. */
  const change = () => { sure = 0; if (stage.calm) { for (let k = 0; k < 30 && !ended(); k++) run(1); } else time.go(); };
  stage.drawn(draw);
  stage.numbers(() => `[e:Speed] ${say(speed, 0)} a minute | wanted ${WANTED}`);
  stage.slider({ label: 'Load on the engine', color: 'a', min: 0.1, max: 0.9, step: 0.1, get: () => load, set: (v) => { load = v; change(); }, say: (v) => `${Math.round(v * 100)}%` });
  stage.choice({ label: 'The governor', options: ['Governor off', 'Governor on'], get: () => on, set: (i) => { on = i; change(); } });
  stage.slider({ label: 'How strongly it acts', color: 'd', min: 0.5, max: 6, step: 0.5, get: () => gain, set: (v) => { gain = v; if (on) change(); }, say: (v) => say(v, 1) });
  const solve = (i, l, g, s) => () => { time.rest(); [on, load, gain] = [i, l, g]; run(s); stage.update(); };
  return {
    checks: { away: () => !on && Math.abs(load - 0.2) < 0.01 && speed > 400, holds: () => on === 1 && Math.abs(load - 0.2) < 0.01 && gain < 2.5 && Math.abs(speed - WANTED) < 80 && swing(2) < 6, hunts: () => on === 1 && gain >= 4 && t > 2 && swing() > 20 && Math.abs(speed - WANTED) < 150 },
    solve: { away: solve(0, 0.2, 1, 4), holds: solve(1, 0.2, 1, 13), hunts: solve(1, 0.2, 6, 12) },
  };
});
