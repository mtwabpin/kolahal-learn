// Heat conduction: a rod between boiling water and ice. Pull its end to make it longer or thicker, and count the heat that arrives.
visual('physics-heat-along-rod', (stage) => {
  // How well each leads heat, in W/(m·K), rounded.
  const KINDS = [['Copper', 400], ['Iron', 80], ['Glass', 1], ['Wood', 0.15]], HOT = 100;
  let kind = 1, long = 20, thick = 1; // cm and cm²
  /** Joules in each second. 1 cm² is 0.0001 m², and 1 cm is 0.01 m. */
  const flow = (k = kind, l = long, a = thick) => KINDS[k][1] * a * 1e-4 * HOT / (l * 0.01);

  const W = 360, H = 210, X = 72, Y = 58, CM = 5, ROW = 12, COLS = 16, LEFT = 20, TOP = 156, SIZE = 8, ACROSS = 40;
  const svg = stage.svg(W, H, 'A rod from boiling water to a block of ice. Below it a square for each joule of heat that arrives in a second');
  const shade = svg.add('linearGradient', { id: 'rod-warmth' });
  for (const [at, color] of [[0, 'bad'], [1, 'info']]) shade.append(svg.add('stop', { offset: at, style: `stop-color:var(--${color})` }));
  svg.add('path', { d: `M6 22V94Q6 102 14 102H${X - 8}Q${X} 102 ${X} 94V22`, class: 'f heavy' });
  svg.add('path', { d: `M8 34q8 -6 16 0t16 0t16 0t14 0V100H10Z`, class: 'c area plain' });
  svg.add('text', { x: 39, y: 72, class: 'c strong middle' }, '100 °C');
  const ice = svg.add('rect', { y: 16, width: 62, height: 86, rx: 6, class: 'a area' }), cold = svg.add('text', { y: 72, class: 'a strong middle' }, '0 °C');
  const rod = svg.add('rect', { x: X, rx: 2, style: 'fill:url(#rod-warmth);fill-opacity:.55;stroke:var(--muted)' });
  const atoms = Array.from({ length: COLS * 4 }, () => svg.add('circle', { r: 3.4, style: 'fill:var(--text);stroke:none' }));
  const grip = svg.add('circle', { r: 8, class: 'e grip' }), halo = svg.add('circle', { r: 14, class: 'e halo' });
  svg.add('text', { x: LEFT, y: TOP - 12 }, 'Heat that arrives in each second');
  svg.add('text', { x: LEFT + ACROSS * SIZE, y: TOP + 50, class: 'end' }, 'one square: 1 J');
  svg.add('rect', { x: LEFT - 2, y: TOP - 2, width: ACROSS * SIZE + 3, height: 4 * SIZE + 3, rx: 3, class: 'grid' });
  const squares = svg.add('path', { class: 'c solid plain' });
  let t = 0;
  function tremble() {
    const cols = long * CM / 12.5;
    atoms.forEach((e, i) => {
      const c = i % COLS, r = Math.floor(i / COLS), on = c < cols && r < thick;
      svg.show(e, on);
      if (!on) return;
      // The warmer, the wider it swings around its place.
      const far = 0.5 + 2.4 * (1 - (c + 0.5) / cols), turn = t * 14 + i * 2.4;
      svg.set(e, { cx: X + (c + 0.5) * 12.5 + far * Math.cos(turn), cy: Y + (r + 0.5 - thick / 2) * ROW + far * Math.sin(turn * 1.3) });
    });
  }
  function draw() {
    const end = X + long * CM, high = thick * ROW, j = flow();
    svg.set(rod, { y: Y - high / 2, width: end - X, height: high });
    svg.set(ice, { x: end });
    svg.set(cold, { x: end + 34 });
    for (const e of [grip, halo]) svg.set(e, { cx: end, cy: Y - high / 2 });
    let d = '';
    for (let n = 0; n < j - 1e-9; n++) d += `M${LEFT + (n % ACROSS) * SIZE} ${TOP + Math.floor(n / ACROSS) * SIZE}h${round(Math.max(0.5, Math.min(1, j - n) * (SIZE - 1)), 2)}v${SIZE - 1}h${round(-Math.max(0.5, Math.min(1, j - n) * (SIZE - 1)), 2)}Z`;
    svg.set(squares, { d });
    tremble();
  }
  stage.motion((s) => { t += s; tremble(); });
  stage.drawn(draw);
  stage.numbers(() => `${KINDS[kind][0]} | ${long} cm long | ${thick} cm² thick | [c:${say(flow())} J] each second`);
  const longer = (v) => { long = snap(limit(v, 10, 40), 5); }, thicker = (v) => { thick = snap(limit(v, 1, 4), 1); };
  stage.handle({
    at: () => [X + long * CM, Y - thick * ROW / 2], to: (x, y) => { longer((x - X) / CM); thicker((Y - y) * 2 / ROW); },
    axes: [
      { label: 'Length of the rod', min: 10, max: 40, step: 5, get: () => long, set: longer, say: (v) => `${v} centimeters` },
      { label: 'Cross section of the rod', min: 1, max: 4, step: 1, get: () => thick, set: thicker, say: (v) => `${v} square centimeters` },
    ],
  });
  stage.choice({ label: 'What the rod is made of', options: KINDS.map(([n]) => n), get: () => kind, set: (i) => { kind = i; } });
  const set = (k, l, a) => () => { [kind, long, thick] = [k, l, a]; stage.update(); };
  return {
    checks: {
      double: () => kind === 1 && long === 20 && thick === 2,
      long: () => kind === 1 && long === 40 && thick === 4,
      wood: () => kind === 3 && long === 10 && thick === 4,
    },
    solve: { double: set(1, 20, 2), long: set(1, 40, 4), wood: set(3, 10, 4) },
  };
});
