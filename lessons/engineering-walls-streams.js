// A hot stream in a pipe and a cold one around it, the same way or against each other. Below, both temperatures along the pipe.
visual('engineering-walls-streams', (stage) => {
  const HOT = 80, COLD = 20, CP = 4180, FLOW = 0.05, EACH = 640 * Math.PI * 0.015; // °C, J/(kg·K), kg/s, and W/K for each meter: U = 640 through a pipe of 15 mm
  let against = false, long = 10, cold = 0.05; // m, kg/s
  /** Both temperatures at x meters, and the heat in W. The difference runs off as an exponential. */
  function state() {
    const ch = FLOW * CP, cc = cold * CP, sum = 1 / ch + (against ? -1 : 1) / cc, a = EACH * sum * long, e = Math.exp(-a);
    let first; // the difference where the hot stream enters
    if (!against) first = HOT - COLD;
    else first = Math.abs(a) < 1e-9 ? (HOT - COLD) / (1 + EACH * long / ch) : (HOT - COLD) * sum / (1 / ch - e / cc);
    const given = (x) => (Math.abs(sum) < 1e-12 ? first * EACH * x : first * (1 - Math.exp(-EACH * sum * x)) / sum), q = given(long);
    return { q, hot: (x) => HOT - given(x) / ch, cool: (x) => (against ? COLD + (q - given(x)) / cc : COLD + given(x) / cc) };
  }
  const W = 360, H = 302, LEFT = 36, M = 10, X = (x) => LEFT + x * M, TOP = 22, FOOT = 86, T1 = 42, T2 = 66;
  const svg = stage.svg(W, H, 'A hot stream in a pipe, and a cold one in the space around it. Below, the temperatures of both along the pipe');
  const grad = (id) => { const g = svg.add('linearGradient', { id, gradientUnits: 'userSpaceOnUse', x1: LEFT, x2: 300, y1: 0, y2: 0 }); return { g, stops: Array.from({ length: 13 }, (_, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'stop'); e.setAttribute('offset', i / 12); g.append(e); return e; }) }; };
  const fades = [grad('walls-streams-hot'), grad('walls-streams-cold')];
  const shell = svg.add('rect', { x: LEFT, y: TOP, height: FOOT - TOP, class: 'f bold', style: 'fill:url(#walls-streams-cold)' }), tube = svg.add('rect', { x: LEFT, y: T1, height: T2 - T1, class: 'f bold', style: 'fill:url(#walls-streams-hot)' });
  const dots = Array.from({ length: 78 }, () => svg.add('circle', { r: 2.2, class: 'plain', style: 'fill:var(--card)' }));
  const ways = [0, 1, 2, 3].map((i) => svg.arrow(`${i < 2 ? 'c' : 'a'} heavy`));
  const halo = svg.add('circle', { cy: FOOT + 6, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: FOOT + 6, r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, 30], y: [10, 90], box: [LEFT, 138, LEFT + 300, 280], xStep: 5, yStep: 20 });
  svg.add('text', { x: 4, y: 130 }, '°C');
  svg.add('text', { x: LEFT + 300, y: 130, class: 'end' }, 'along the pipe, in m');
  const between = plot.inside.add('path', { class: 'b area plain' }), lines = [plot.curve(() => NaN, 'c bold'), plot.curve(() => NaN, 'a bold')];
  const level = plot.inside.add('path', { class: 'f dashed' }), out = [plot.over.add('circle', { r: 5.5, class: 'c dot' }), plot.over.add('circle', { r: 5.5, class: 'a dot' })];
  let phase = [0, 0];
  function draw() {
    const s = state(), end = X(long), both = [s.hot, s.cool];
    svg.set(shell, { width: end - LEFT });
    svg.set(tube, { width: end - LEFT });
    fades.forEach(({ g, stops }, i) => {
      svg.set(g, { x2: end });
      stops.forEach((e, n) => { e.style.stopColor = `color-mix(in srgb, var(--bad) ${Math.round((both[i](long * n / 12) - COLD) / (HOT - COLD) * 100)}%, var(--info))`; });
    });
    dots.forEach((e, i) => {
      const lane = i % 3, n = Math.floor(i / 3), p = ((n + phase[lane ? 1 : 0]) * 12) % 312, x = lane && against ? end - p : LEFT + p;
      svg.show(e, p > 3 && p < end - LEFT - 3);
      svg.set(e, { cx: x, cy: [54, 32, 76][lane] });
    });
    ways[0].to(8, 54, LEFT - 3, 54, 9);
    ways[1].to(end + 3, 54, end + 24, 54, 9);
    if (against) { ways[2].to(end + 24, 32, end + 3, 32, 9); ways[3].to(LEFT - 3, 32, 8, 32, 9); } else { ways[2].to(8, 32, LEFT - 3, 32, 9); ways[3].to(end + 3, 32, end + 24, 32, 9); }
    for (const e of [halo, grip]) svg.set(e, { cx: end });
    lines.forEach((l, i) => l.redo(both[i], 0, long));
    const pts = (f) => Array.from({ length: 31 }, (_, i) => `${round(plot.X(long * i / 30), 1)} ${round(plot.Y(f(long * i / 30)), 1)}`);
    svg.set(between, { d: `M${pts(s.hot).join('L')}L${pts(s.cool).reverse().join('L')}Z` });
    const xs = [long, against ? 0 : long];
    out.forEach((e, i) => svg.set(e, { cx: plot.X(xs[i]), cy: plot.Y(both[i](xs[i])) }));
    svg.set(level, { d: `M${LEFT} ${plot.Y(s.hot(long))}H${plot.X(long)}` });
  }
  stage.motion((t) => { phase = [(phase[0] + t * 2) % 26, (phase[1] + t * 2 * cold / FLOW) % 26]; draw(); }, { held: false });
  stage.drawn(draw);
  const coolOut = () => state().cool(against ? 0 : long), hotOut = () => state().hot(long);
  stage.numbers(() => `[c:Hot out] ${is(hotOut(), 1)} °C | [a:cold out] ${is(coolOut(), 1)} °C | heat ${is(state().q / 1000, 1)} kW`);
  const set = (v) => { long = limit(Math.round(v), 2, 30); };
  stage.handle({
    at: () => [X(long), FOOT + 6], way: 'sideways', to: (x) => set((x - LEFT) / M),
    axes: [{ label: 'Length of the pipe', min: 2, max: 30, step: 1, get: () => long, set, say: (v) => `${say(v)} m` }],
  });
  stage.choice({ label: 'Direction of the cold stream', options: ['Same way', 'Against each other'], get: () => (against ? 1 : 0), set: (i) => { against = !!i; } });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Cold stream (the hot one has 0.05)', color: 'a', min: 0.02, max: 0.1, step: 0.005, get: () => cold, set: (v) => { cold = round(v, 3); }, say: (v) => `${say(v, 3)} kg/s` });
  const go = (a, l, c) => () => { against = a; long = l; cold = c; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      long: () => free() && !against && cold === 0.05 && long === 30,
      turn: () => free() && against && cold === 0.05 && long === 30,
      hotter: () => free() && against && coolOut() >= 75,
    },
    solve: { long: go(false, 30, 0.05), turn: go(true, 30, 0.05), hotter: go(true, 30, 0.035) },
  };
});
