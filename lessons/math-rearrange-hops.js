// t = s / v on a road: each hop is what one drives in an hour, and the hops are counted.
visual('math-rearrange-hops', (stage) => {
  let s = 120, v = 20;
  const LEFT = 22, K = 1.75, ROAD = 104, X = (km) => LEFT + km * K, hours = () => s / v;
  const svg = stage.svg(360, 182, 'A road with a hop for each hour of driving');
  svg.add('path', { d: `M${X(0)} ${ROAD}H${X(180) + 6}`, style: 'stroke:var(--line);stroke-width:10' });
  const way = svg.add('path', { class: 'a', style: 'stroke-width:6' }), hops = svg.group();
  for (let km = 0; km <= 180; km += 20) svg.add('path', { d: `M${X(km)} ${ROAD + 20}v6`, class: 'axis' });
  for (const km of [0, 60, 120, 180]) svg.add('text', { x: limit(X(km), 0, 334), y: ROAD + 42, class: 'middle' }, km ? `${km}${km === 180 ? ' km' : ''}` : '0');
  const flag = svg.add('path', { class: 'a bold' }), cloth = svg.add('path', { class: 'a solid' });
  const ends = [['d', () => v], ['a', () => s]].map(([c, get]) => { const g = svg.group({ class: c }); g.add('circle', { r: 14, class: 'halo' }); g.add('circle', { r: 8, class: 'grip' }); return [g, get]; });
  const names = ['d', 'a'].map((c) => svg.add('text', { y: ROAD + 68, class: `${c} strong middle` }));

  function draw() {
    svg.set(way, { d: `M${X(0)} ${ROAD}H${X(s)}` });
    svg.set(flag, { d: `M${X(s)} ${ROAD}V${ROAD - 52}` });
    svg.set(cloth, { d: `M${X(s)} ${ROAD - 52}l16 7l-16 7z` });
    for (const [g, get] of ends) svg.set(g.root, { transform: `translate(${X(get())} ${ROAD})` });
    hops.clear();
    const wide = v * K, high = 18 + wide * 0.45, each = wide >= 30 ? 1 : 2;
    for (let i = 0; i < hours() - 1e-9; i++) {
      // A last hop that isn't whole stops at the flag.
      const part = Math.min(1, hours() - i), x = X(i * v), c = i ? 'f' : 'd';
      const at = (p) => `${round(x + p * wide, 1)} ${round(ROAD - 4 * high * p * (1 - p) - 4, 1)}`;
      hops.add('path', { d: `M${Array.from({ length: 21 }, (_, k) => at(part * k / 20)).join('L')}`, class: `${c} bold${part < 1 ? ' dashed' : ''}` });
      if (part === 1 && (i + 1) % each === 0) hops.add('text', { x: x + wide / 2, y: ROAD - high - 12, class: 'c middle' }, i === 0 && wide > 30 ? '1 h' : String(i + 1));
    }
    // Each name under its point, but not on the other name.
    const near = Math.max(0, 94 - (X(s) - X(v))) / 2;
    svg.set(names[0], { x: Math.max(X(v) - near, 52) }, `v = ${v} km/h`);
    svg.set(names[1], { x: Math.min(X(s) + near, 308) }, `s = ${s} km`);
  }
  stage.drawn(draw);
  const setV = (x) => { v = limit(snap(x, 5), 10, 60); }, setS = (x) => { s = limit(snap(x, 10), 100, 180); };
  stage.handle({ at: () => [X(v), ROAD], way: 'sideways', to: (x) => setV((x - LEFT) / K), axes: [{ label: 'Speed', min: 10, max: 60, step: 5, get: () => v, set: setV, say: (k) => `${k} km/h` }] });
  stage.handle({ at: () => [X(s), ROAD], way: 'sideways', to: (x) => setS((x - LEFT) / K), axes: [{ label: 'Length of the road', min: 100, max: 180, step: 10, get: () => s, set: setS, say: (k) => `${k} km` }] });
  stage.numbers(() => `$\\c{t} = \\frac{\\a{s}}{\\d{v}} = \\frac{\\a{${s}}}{\\d{${v}}}$ [c:${is(hours())} h]`);
  const set = (a, b) => () => { [s, v] = [a, b]; stage.update(); };
  return {
    checks: {
      four: () => !stage.held && s === 120 && v === 30,
      road: () => !stage.held && s === 150 && v === 60,
      slow: () => !stage.held && v === 10,
    },
    solve: { four: set(120, 30), road: set(150, 60), slow: set(150, 10) },
  };
});
