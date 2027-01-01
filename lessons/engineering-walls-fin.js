// Metal rods on a hot wall, with air blown past them. A finger pulls them longer; below is the temperature along a rod.
visual('engineering-walls-fin', (stage) => {
  const D = 0.005, H_AIR = 100, WALL = 100, AIR = 25, METALS = [['Copper', 401], ['Aluminum', 237], ['Stainless', 14.9]], ALL = 200; // m, W/(m²·K), °C, W/(m·K), mm
  let metal = 1, pieces = 1, len = 60; // mm, of one piece
  // The fin equation θ'' = m²θ for a round rod, with a tip that gives off heat as its sides do.
  const k = () => METALS[metal][1], m = () => Math.sqrt(4 * H_AIR / (k() * D)), tip = () => H_AIR / (m() * k());
  const endless = () => Math.sqrt(H_AIR * Math.PI * D * k() * Math.PI * D * D / 4) * (WALL - AIR);
  const foot = () => Math.cosh(m() * len / 1000) + tip() * Math.sinh(m() * len / 1000);
  const warm = (mm) => { const a = m() * (len - mm) / 1000; return AIR + (WALL - AIR) * (Math.cosh(a) + tip() * Math.sinh(a)) / foot(); };
  const heat = () => { const a = m() * len / 1000; return endless() * (Math.sinh(a) + tip() * Math.cosh(a)) / foot(); };

  const W = 360, H = 310, X = (mm) => 40 + mm * 1.5, THICK = 8;
  const svg = stage.svg(W, H, 'Metal rods stand out from a hot wall into the air. Below, the temperature along a rod');
  svg.add('path', { d: 'M12 6H40V140H12Z', class: 'c solid plain' });
  svg.add('text', { x: 26, y: 78, class: 'middle on', transform: 'rotate(-90 26 73)' }, '100 °C');
  const fade = svg.add('linearGradient', { id: 'walls-fin-fade', gradientUnits: 'userSpaceOnUse', x1: X(0), x2: X(100), y1: 0, y2: 0 });
  const stops = Array.from({ length: 13 }, (_, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'stop'); e.setAttribute('offset', i / 12); fade.append(e); return e; });
  const YS = { 1: [73], 2: [40, 106], 4: [24, 57, 90, 123] };
  const rods = [0, 1, 2, 3].map(() => svg.add('rect', { x: X(0), height: THICK, class: 'f', style: 'fill:url(#walls-fin-fade);stroke-width:1' }));
  const rays = Array.from({ length: 64 }, () => svg.arrow('c'));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [0, ALL], y: [0, 100], box: [40, 170, 340, 288], xStep: 50, yStep: 25 });
  svg.add('text', { x: 12, y: 161 }, '°C');
  svg.add('text', { x: 340, y: 161, class: 'end' }, 'against the distance in mm');
  plot.inside.add('path', { d: `M40 ${plot.Y(AIR)}H340`, class: 'a bold' });
  svg.add('text', { x: 336, y: plot.Y(AIR) + 17, class: 'a end' }, 'air');
  const never = plot.curve(() => NaN, 'dashed'), line = plot.curve(() => NaN, 'c bold'), dot = plot.over.add('circle', { r: 5, class: 'c dot' });
  function draw() {
    const ys = YS[pieces], most = { 1: 34, 2: 20, 4: 9.5 }[pieces];
    svg.set(fade, { x2: X(len) });
    stops.forEach((e, i) => { e.style.stopColor = `color-mix(in srgb, var(--bad) ${Math.round((warm(len * i / 12) - AIR) / (WALL - AIR) * 100)}%, var(--info))`; });
    rods.forEach((e, i) => { svg.show(e, i < pieces); if (i < pieces) svg.set(e, { y: ys[i] - THICK / 2, width: len * 1.5 }); });
    rays.forEach((ray, i) => {
      const rod = i >> 4, side = i & 8 ? 1 : -1, mm = (i & 7) * 25 + 10;
      if (rod >= pieces || mm > len - 4) { ray.show(false); return; }
      const y = ys[rod] + side * (THICK / 2 + 2);
      ray.to(X(mm), y, X(mm), y + side * most * (warm(mm) - AIR) / (WALL - AIR), pieces === 4 ? 5 : 7);
    });
    for (const e of [halo, grip]) svg.set(e, { cx: X(len), cy: ys[0] });
    never.redo((mm) => AIR + (WALL - AIR) * Math.exp(-m() * mm / 1000));
    line.redo(warm, 0, len);
    svg.set(dot, { cx: plot.X(len), cy: plot.Y(warm(len)) });
  }
  stage.drawn(draw);
  stage.numbers(() => `${pieces === 1 ? 'Rod' : `${pieces} rods, each`} ${say(len, 1)} mm | [c:heat] ${is(heat() * pieces, 2)} W | tip ${is(warm(len), 0)} °C | an endless rod: ${say(endless(), 2)} W`);
  const set = (mm) => { len = limit(snap(mm, 2), 10, ALL / pieces); };
  stage.handle({
    at: () => [X(len), YS[pieces][0]], way: 'sideways', to: (x) => set((x - 40) / 1.5),
    axes: [{ label: 'Length of a rod', min: 10, max: ALL, step: 2, get: () => len, set, say: (v) => `${say(v)} mm` }],
  });
  const COUNTS = [1, 2, 4];
  stage.choice({ label: 'How many pieces', options: ['One rod', 'Cut in 2', 'Cut in 4'], get: () => COUNTS.indexOf(pieces), set: (i) => { const metalAll = len * pieces; pieces = COUNTS[i]; set(metalAll / pieces); } });
  stage.choice({ label: 'The metal', options: METALS.map((q) => q[0]), get: () => metal, set: (i) => { metal = i; } });
  const go = (q, n, mm) => () => { metal = q; pieces = n; set(mm); stage.update(); };
  return {
    checks: {
      full: () => !stage.held && metal === 1 && pieces === 1 && len === ALL,
      enough: () => !stage.held && metal === 1 && pieces === 1 && heat() >= 0.9 * endless() && len <= 84,
      cut: () => !stage.held && metal === 1 && pieces === 4 && len === 50,
    },
    solve: { full: go(1, 1, ALL), enough: go(1, 1, 80), cut: go(1, 4, 50) },
  };
});
