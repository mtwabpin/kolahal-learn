// A wall that holds back 4 m of sand. A finger lets it give way a little, or pushes it into the sand, and the force on it changes ninefold.
visual('engineering-soil-wall', (stage) => {
  // Sand with a friction angle of 30°, 18 kN/m³ damp and 20 full of water. [move] is how far the wall went into the sand, in millimeters.
  const H = 4, DAMP = 18, FULL = 20, WATER = 10, KA = 1 / 3, K0 = 1 / 2, KP = 3, AWAY = 8, INTO = 80, OUT = -20, FAR = 90;
  let move = 0, flooded = 0;
  /** The part of the weight that presses sideways. The ends are Rankine's; the curve between them is a chosen one, steep to the left and slow to the right. */
  const part = (v) => (v < 0 ? K0 + (KA - K0) * Math.sin(TAU / 4 * Math.min(1, -v / AWAY)) : K0 + (KP - K0) * (1 - (1 - Math.min(1, v / INTO)) ** 3));
  /** The force on each meter of the wall, in kN. Water in the sand carries its part of the weight, and presses on the wall with all of its own. */
  const force = (v) => (flooded ? part(v) * (FULL - WATER) * H * H / 2 + WATER * H * H / 2 : part(v) * DAMP * H * H / 2);

  const svg = stage.svg(360, 322, 'A wall with sand behind it, the force that holds it, and a curve of this force over the movement of the wall');
  const TOP = 42, BASE = 142, U = 0.7, X0 = 112, T = 13, END = 352, high = BASE - TOP;
  const sand = svg.add('path', { class: 'b area plain' }), wedge = svg.add('path', { class: 'b area' }), water = svg.add('path', { class: 'a area plain' }), cut = svg.add('path', { class: 'c bold dashed' });
  svg.add('path', { d: `M6 ${BASE}H${END}`, class: 'f bold' });
  const ghost = svg.add('rect', { x: X0 - T, y: TOP - 6, width: T, height: high + 6, class: 'f dashed' }), wall = svg.add('rect', { y: TOP - 6, width: T, height: high + 6, class: 'f solid plain' }), pushes = svg.arrow('e heavy');
  const grip = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const plot = stage.plot({ svg, x: [OUT, FAR], y: [0, 480], box: [46, 184, 350, 282], numbers: false, xStep: 20, yStep: 120 });
  for (const v of [-20, 0, 20, 40, 60, 80]) svg.add('text', { x: plot.X(v), y: 298, class: 'middle' }, say(v));
  svg.add('text', { x: 350, y: 315, class: 'end' }, 'mm into the sand');
  svg.add('text', { x: 46, y: 315 }, 'away');
  for (const v of [120, 240, 360, 480]) svg.add('text', { x: 40, y: plot.Y(v) + 5, class: 'end' }, String(v));
  svg.add('text', { x: 6, y: 168 }, 'kN to hold each meter of wall');
  const curve = plot.curve(force, 'e'), dot = svg.add('circle', { r: 6, class: 'e dot' });
  const face = () => X0 + move * U;
  function draw() {
    const x = face(), reach = high * Math.tan(TAU / 12), far = high / Math.tan(TAU / 12), d = move * U;
    svg.set(wall, { x: x - T });
    svg.show(ghost, Math.abs(move) > 3);
    // The wedge slides as one block along the plane that starts at the old foot of the wall: down when the wall gives way, up when it is pushed in.
    const giving = move < 0, wide = giving ? reach : far, rise = d * high / wide, edge = X0 + wide, P = (a, b) => `${round(a, 1)} ${round(b, 1)}`;
    const toe = giving ? `${P(x, BASE)}H${X0}` : P(x, BASE - rise), tip = [edge + d, TOP - rise];
    svg.set(sand, { d: giving ? `M${X0} ${BASE}L${P(edge, TOP)}H${END}V${BASE}Z` : `M${P(x, BASE)}V${round(BASE - rise, 1)}L${P(edge, TOP)}H${END}V${BASE}Z` });
    svg.set(wedge, { d: `M${toe}L${P(...tip)}H${round(x, 1)}Z`, class: move ? 'b area' : 'b area plain' });
    svg.set(water, { d: `M${P(x, BASE)}V${round(Math.max(TOP, TOP - rise), 1)}H${round(giving ? tip[0] : x, 1)}L${P(edge, TOP)}H${END}V${BASE}Z` });
    svg.show(water, !!flooded);
    svg.set(cut, { d: `M${X0} ${BASE}L${P(...(giving ? [edge, TOP] : tip))}`, style: `stroke-opacity:${round(0.25 + 0.75 * (giving ? Math.min(1, -move / AWAY) : Math.min(1, move / INTO)), 2)}` });
    svg.show(cut, move !== 0);
    const y = BASE - high / 3, long = 10 + force(move) * 0.19;
    pushes.to(x - T - long, y, x - T - 1, y, 12);
    for (const e of grip) svg.set(e, { cx: x - T / 2, cy: TOP - 16 });
    curve.redo(force);
    svg.set(dot, { cx: plot.X(move), cy: plot.Y(force(move)) });
  }
  stage.drawn(draw);
  const went = () => (move ? `Wall ${say(Math.abs(move))} mm ${move < 0 ? 'away' : 'into the sand'}` : 'Wall not moved');
  stage.numbers(() => `${went()} | [e:Force] ${say(force(move), 0)} kN | ${flooded ? '[a:full of water]' : 'damp sand'}`);
  const shove = (v) => { move = limit(snap(v, 2), OUT, FAR); };
  stage.handle({ at: () => [face() - T / 2, TOP - 16], way: 'sideways', to: (x) => shove((x + T / 2 - X0) / U), axes: [{ label: 'How far the wall is pushed into the sand', min: OUT, max: FAR, step: 2, get: () => move, set: shove, say: (v) => `${say(v)} mm` }] });
  stage.choice({ label: 'The drain behind the wall', options: ['Drain works', 'Drain blocked'], get: () => flooded, set: (i) => { flooded = i; } });
  const put = (v, f) => () => { move = v; flooded = f; stage.update(); };
  return {
    checks: { away: () => !stage.held && !flooded && move <= -AWAY, into: () => !stage.held && !flooded && move >= INTO, water: () => !stage.held && !!flooded && move <= -AWAY },
    solve: { away: put(-12, 0), into: put(84, 0), water: put(-12, 1) },
  };
});
