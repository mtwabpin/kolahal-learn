// Heat radiation: a can of boiling water with four different sides, turned by a finger, and a plate that takes up what one side gives off.
visual('physics-can-and-plate', (stage) => {
  // What part each side gives off of the most that is possible. The same part is taken up of what arrives.
  const SIDES = [['black', 0.95], ['dull', 0.3], ['white', 0.9], ['shiny', 0.05]], MOST = 11; // W from 10 cm by 10 cm at 100 °C
  let turn = 90, shiny = false, empty = false, t = 0; // turn in degrees: at 0 the black side faces the plate
  const facing = (a = turn) => (Math.round(a / 90) % 4 + 4) % 4;
  const given = () => MOST * SIDES[facing()][1], part = () => (shiny ? 0.05 : 0.95), taken = () => given() * part();

  const W = 360, H = 232, X = 94, Y = 102, HALF = 50, FROM = X + HALF + 10, PLATE = 314, GAP = 10;
  const svg = stage.svg(W, H, 'A hot can with four different sides in a glass jar, seen from above. Waves of heat run from one side to a plate');
  svg.add('rect', { x: 4, y: 4, width: W - 8, height: 196, rx: 40, class: 'f bold' });
  const air = svg.group();
  for (let i = 0; i < 46; i++) air.add('circle', { cx: 16 + (i * 0.7548777 % 1) * (W - 32), cy: 14 + (i * 0.5698403 % 1) * 176, r: 1.6, class: 'f solid plain', style: 'fill-opacity:.5' });
  const waves = svg.add('path', { class: 'c bold' }), heads = svg.add('path', { class: 'c solid' }), back = svg.add('path', { class: 'b bold' });
  const shine = svg.add('linearGradient', { id: 'can-shine' });
  for (const [o, c] of [[0, '#8fa3b0'], [0.2, '#f6fafc'], [0.4, '#9fb2be'], [0.6, '#ffffff'], [0.8, '#8fa3b0'], [1, '#e8eff3']]) shine.append(svg.add('stop', { offset: o, style: `stop-color:${c}` }));
  // The sides have the colors of their names, in every theme.
  const look = ['#16141f', '#8d8996', '#fdfcf8', 'url(#can-shine)'].map((c) => `fill:${c};stroke:var(--muted)`);
  const can = svg.group();
  can.add('rect', { x: -HALF, y: -HALF, width: 2 * HALF, height: 2 * HALF, class: 'c area plain' });
  // Side k faces the plate when the can is turned by k quarters.
  SIDES.forEach((_, k) => can.add('rect', { x: HALF, y: -HALF, width: 10, height: 2 * HALF, rx: 2, style: look[k], transform: `rotate(${-90 * k})` }));
  const words = SIDES.map(([name]) => svg.add('text', { class: 'strong middle' }, name));
  svg.add('text', { x: X, y: 220, class: 'c strong middle' }, 'can, 100 °C');
  const plate = svg.add('rect', { x: PLATE, y: Y - 56, width: 12, height: 112, rx: 2 }), name = svg.add('text', { x: PLATE - 4, y: 220, class: 'strong middle' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const R = (HALF + 5) * Math.SQRT2, knob = () => { const a = (turn - 45) * Math.PI / 180; return [X + R * Math.cos(a), Y + R * Math.sin(a)]; };
  function rays() {
    const n = Math.max(1, Math.round(SIDES[facing()][1] * 10)), lost = Math.round(n * (1 - part()) - 0.01), still = turn % 90 === 0;
    let out = '', tips = '', home = '';
    for (let i = 0; i < n && still; i++) {
      const y = Y + (i - (n - 1) / 2) * GAP, end = PLATE - 12;
      for (let x = FROM + 2; x < end; x += 7) out += `${x === FROM + 2 ? 'M' : 'L'}${x} ${round(y + 2.6 * Math.sin((x - FROM) / 28 * TAU - t * 9), 1)}`;
      tips += `M${PLATE - 3} ${y}l-9 -4v8Z`;
      // What is thrown back, drawn in front of the plate.
      if (i < lost) home += `M${PLATE - 4} ${y + 5}h-34m6 -3l-6 3l6 3`;
    }
    svg.set(waves, { d: out });
    svg.set(heads, { d: tips });
    svg.set(back, { d: home });
  }
  function draw() {
    svg.set(can.root, { transform: `translate(${X} ${Y}) rotate(${round(turn, 1)})` });
    words.forEach((e, k) => { const a = (turn - 90 * k) * Math.PI / 180; svg.set(e, { x: X + 26 * Math.cos(a), y: Y + 34 * Math.sin(a) + 5 }); });
    const [x, y] = knob();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(plate, { style: look[shiny ? 3 : 0] });
    svg.set(name, {}, shiny ? 'shiny plate' : 'black plate');
    svg.show(air, !empty);
    rays();
  }
  stage.motion((s) => { t += s; rays(); });
  stage.drawn(draw);
  stage.numbers(() => `Given off: [c:${say(given(), 1)} W] | Taken up by the plate: [c:${say(taken(), taken() < 1 ? 2 : 1)} W]`);
  // When the finger lets go, the last bit goes by itself, so that one side faces the plate.
  let held = false;
  stage.again.push(() => { const over = held && !stage.held; held = stage.held; if (over && turn % 90) { turn = Math.round(turn / 90) * 90; stage.update(); } });
  const put = (a) => { const near = Math.round(a / 90) * 90; turn = Math.abs(a - near) > 12 ? a : near; };
  stage.handle({
    at: knob,
    to: (x, y) => { let a = Math.atan2(y - Y, x - X) * 180 / Math.PI + 45; while (a - turn > 180) a -= 360; while (a - turn < -180) a += 360; put(a); },
    axes: [{ label: 'Turn the can', min: -360, max: 360, step: 90, get: () => turn, set: put, say: () => `${SIDES[facing()][0]} side to the plate` }],
  });
  stage.choice({ label: 'The plate', options: ['Black plate', 'Shiny plate'], get: () => Number(shiny), set: (i) => { shiny = i === 1; } });
  stage.choice({ label: 'The jar', options: ['Air in the jar', 'No air'], get: () => Number(empty), set: (i) => { empty = i === 1; } });
  const set = (a, s, e) => () => { [turn, shiny, empty] = [a, s, e]; stage.update(); };
  const at = (k) => turn % 90 === 0 && facing() === k;
  return {
    checks: {
      most: () => at(0) && !shiny,
      white: () => at(2) && !shiny,
      least: () => at(3) && shiny,
      vacuum: () => at(0) && !shiny && empty,
    },
    solve: { most: set(0, false, false), white: set(180, false, false), least: set(270, true, false), vacuum: set(360, false, true) },
  };
});
