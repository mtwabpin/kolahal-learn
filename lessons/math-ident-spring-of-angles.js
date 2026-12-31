// sin x = a on a spring. Each turn of it is 360°. From its end it is a circle, from the side it is the sine wave, and as it is only
// turned about the upright, heights stay what they are: one level meets it in two places of the circle, again on every turn.
visual('math-ident-spring-of-angles', (stage) => {
  const W = 360, H = 272, MID = 132, R = 98, TURNS = 2, LEVEL = 16, FROM = 168, SPAN = 166;
  let level = 0.5, side = 0.5; // side: 0 seen from its end, 1 from the side
  const start = () => FROM - 118 * side, end = () => FROM + SPAN * side; // the two ends of the axis of the spring
  const at = (deg) => [start() + (end() - start()) * deg / 360 / TURNS + R * Math.cos(deg * Math.PI / 180) * Math.sqrt(1 - side * side), MID - R * Math.sin(deg * Math.PI / 180)];
  /** The two angles of the first turn with the sine a. They are one and the same at the top and at the bottom. */
  function pair(a) {
    const first = Math.asin(a) * 180 / Math.PI, both = first < 0 ? [180 - first, 360 + first] : [first, 180 - first];
    return Math.abs(both[0] - both[1]) < 0.01 ? [both[0]] : both;
  }
  const all = (deg) => Array.from({ length: TURNS }, (_, k) => deg + 360 * k), near = (deg) => `${Math.round(deg)}°`;
  const setLevel = (v) => { level = limit(snap(v, 0.05), -1, 1); };
  const setSide = (v) => { side = v < 0.06 ? 0 : v > 0.94 ? 1 : v; };

  const svg = stage.svg(W, H, 'A spring with two turns, and a level line that meets it at several angles');
  const axis = svg.add('line', { y1: MID, y2: MID, class: 'axis' });
  const marks = [0, 1, 2].map((k) => ({ line: svg.add('line', { y1: MID - 4, y2: MID + 4, class: 'axis' }), text: svg.add('text', { y: MID + 19, class: 'middle' }, `${k * 360}°`) }));
  const coil = svg.add('path', { class: 'f heavy' });
  const line = svg.add('line', { x1: LEVEL, x2: W - 4, class: 'b bold' });
  const dots = svg.group();
  const halo = svg.add('circle', { cx: LEVEL, r: 14, class: 'b halo' }), grip = svg.add('circle', { cx: LEVEL, r: 8, class: 'b grip' });
  const pull = [svg.add('circle', { cy: MID, r: 14, class: 'e halo' }), svg.add('circle', { cy: MID, r: 8, class: 'e grip' })];
  const view = svg.add('text', { x: W / 2, y: H - 8, class: 'middle' });

  function draw() {
    const y = MID - R * level;
    svg.set(axis, { x1: start(), x2: end() });
    marks.forEach(({ line: l, text }, k) => {
      const x = start() + (end() - start()) * k / TURNS;
      svg.set(l, { x1: x, x2: x });
      svg.set(text, { x: x + 20 }); // beside the wave, which rises here
      // Away from the numbers of a level near the axis, and from the point at the end.
      svg.show(text, side > 0.85 && k < 2 && level > -0.4);
      svg.show(l, side > 0.85);
    });
    let d = '';
    for (let deg = 0; deg <= 360 * TURNS; deg += 6) d += `${d ? 'L' : 'M'}${at(deg).map((v) => round(v, 1)).join(' ')}`;
    svg.set(coil, { d });
    svg.set(line, { y1: y, y2: y });
    dots.clear();
    pair(level).forEach((deg, i, both) => {
      const c = 'cd'[i];
      for (const v of all(deg)) {
        const [x] = at(v);
        dots.add('circle', { cx: x, cy: y, r: 6, class: `${c} dot` });
        // The first of a pair has its number on the left, the second on the right, so there is room at every level.
        if (side > 0.85) dots.add('text', { x: both.length < 2 ? x : x + (i ? 6 : -6), y: y + (level < 0 ? 21 : -11), class: `${c} strong ${both.length < 2 ? 'middle' : i ? '' : 'end'}` }, near(v));
      }
      if (side === 0) {
        const right = Math.cos(deg * Math.PI / 180) > 0.01;
        dots.add('text', { x: at(deg)[0] + (both.length < 2 ? 0 : right ? 12 : -12), y: y - 9, class: `${c} strong ${both.length < 2 ? 'middle' : right ? '' : 'end'}` }, both.length < 2 || right ? all(deg).map(near).join(', ') : near(deg));
      }
    });
    for (const e of [halo, grip]) svg.set(e, { cy: y });
    for (const e of pull) svg.set(e, { cx: end() });
    svg.set(view, {}, side === 0 ? 'from its end: a circle' : side === 1 ? 'from the side: the sine wave' : 'a spring, each turn is 360°');
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const list = pair(level).flatMap((deg, i) => all(deg).map((v) => [v, 'cd'[i]])).sort((p, q) => p[0] - q[0]);
    return `[b:sin x = ${say(level)}] | x ${pair(level).every((v) => exact(v, 0)) ? '=' : '≈'} ${list.map(([v, c]) => `[${c}:${near(v)}]`).join(', ')}`;
  });
  stage.handle({ at: () => [LEVEL, MID - R * level], way: 'upright', to: (x, y) => setLevel((MID - y) / R), axes: [{ label: 'The level', min: -1, max: 1, step: 0.05, get: () => level, set: setLevel }] });
  stage.handle({ at: () => [end(), MID], way: 'sideways', to: (x) => setSide(limit((x - FROM) / SPAN, 0, 1)), axes: [{ label: 'Turn the spring', min: 0, max: 1, step: 0.1, get: () => side, set: setSide, say: (v) => (v === 0 ? 'from its end' : v === 1 ? 'from the side' : `${Math.round(v * 100)}%`) }] });
  return {
    checks: { end: () => side === 0, wave: () => side === 1 && Math.abs(level) === 1, below: () => level === -0.5 },
    solve: {
      end: () => { side = 0; stage.update(); },
      wave: () => { [side, level] = [1, 1]; stage.update(); },
      below: () => { [side, level] = [1, -0.5]; stage.update(); },
    },
  };
});
