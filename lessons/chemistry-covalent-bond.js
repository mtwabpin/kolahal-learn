// The covalent bond: two hydrogen atoms over the curve of their energy. A finger moves one of them. Let go, and it
// rolls to the lowest place, unless it is too far away.
visual('chemistry-covalent-bond', (stage) => {
  // The curve is Morse's: 436 kJ/mol deep, at 74 pm, as wide as measured for hydrogen.
  const DEEP = 436, REST = 74, WIDE = 0.0194, CLOSEST = 34, FARTHEST = 340, FREE = 290;
  const energy = (r) => DEEP * ((1 - Math.exp(-WIDE * (r - REST))) ** 2 - 1);
  /** The force on the right atom: under 0 it is pulled to the left one. */
  const force = (r) => { const e = Math.exp(-WIDE * (r - REST)); return -2 * DEEP * WIDE * (1 - e) * e; };
  let r = 310, speed = 0, placed = true, found = false;

  const LEFT = 58, SCALE = 0.75, Y = 78, svg = stage.svg(360, 312, 'Two hydrogen atoms, and under them their energy at each distance');
  const at = (pm) => LEFT + pm * SCALE;
  const defs = svg.add('defs'), id = `cloud${Math.random().toString(36).slice(2, 8)}`;
  const fade = document.createElementNS('http://www.w3.org/2000/svg', 'radialGradient');
  fade.id = id;
  for (const [offset, much] of [[0, 0.6], [0.5, 0.3], [1, 0]]) {
    const stop = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop.setAttribute('offset', offset);
    stop.style.cssText = `stop-color:var(--info);stop-opacity:${much}`;
    fade.append(stop);
  }
  defs.append(fade);
  const cloud = () => svg.add('ellipse', { cy: Y, rx: 48, ry: 48, style: `fill:url(#${id});stroke:none` });
  const plot = stage.plot({ svg, x: [0, FARTHEST], y: [-480, 200], box: [LEFT, 146, at(FARTHEST), 306], grid: false, numbers: false });
  // Under the line and past the curve's bend, where the dashed line never crosses it.
  svg.add('text', { x: at(FARTHEST), y: plot.Y(0) + 26, class: 'end' }, 'distance');
  svg.add('text', { x: LEFT - 7, y: 158, class: 'end' }, 'energy');
  plot.curve(energy, 'b bold', CLOSEST - 2, FARTHEST);
  const bottom = svg.add('text', { x: at(REST) + 40, y: plot.Y(-DEEP) + 4, class: 'b' }, '74 pm: lowest');
  const down = svg.add('line', { class: 'dashed' }), ball = svg.add('circle', { r: 7, class: 'b dot' });
  const clouds = [cloud(), cloud(), cloud()], arrows = [svg.add('path', { class: 'e bold' }), svg.add('path', { class: 'e bold' })];
  const halo = svg.add('circle', { cy: Y, r: 17, class: 'c halo' });
  const nuclei = [0, 1].map(() => [svg.add('circle', { cy: Y, r: 11, class: 'c dot' }), svg.add('text', { y: Y + 5, class: 'middle on' }, '+')]);
  const electrons = [0, 1].map(() => svg.add('circle', { r: 6, class: 'a dot' }));

  let motion = null;
  function draw() {
    if (!stage.held && !placed && r < FREE && Math.abs(r - REST) > 0.5) {
      if (stage.calm) r = REST; else if (motion && !motion.on) motion.go();
    }
    if (Math.abs(r - REST) < 3 && !stage.held) found = true;
    const x = [LEFT, at(r)], middle = (x[0] + x[1]) / 2, shared = limit((210 - r) / 110, 0, 1), f = force(r);
    clouds.forEach((c, i) => svg.set(c, { cx: [...x, middle][i], opacity: i < 2 ? 1 : shared }));
    svg.set(clouds[2], { rx: 40, ry: 30 });
    nuclei.forEach(([c, t], i) => { svg.set(c, { cx: x[i] }); svg.set(t, { x: x[i] }); });
    svg.set(halo, { cx: x[1] });
    // Far apart each has its own electron. Close together both are between the nuclei.
    electrons.forEach((e, i) => {
      const side = i ? 1 : -1;
      svg.set(e, { cx: x[i] + (middle - x[i]) * shared, cy: Y + side * (30 - 11 * shared) });
    });
    const long = Math.min(Math.abs(f) * 10, 44), out = Math.sign(f);
    arrows.forEach((a, i) => {
      const way = (i ? 1 : -1) * out, tip = x[i] + way * long;
      svg.set(a, { d: long < 6 ? '' : `M${x[i]} 18H${tip}M${tip - way * 7} 12L${tip} 18L${tip - way * 7} 24` });
    });
    svg.set(down, { x1: x[1], x2: x[1], y1: Y + 20, y2: plot.Y(energy(r)) - 8 });
    svg.set(ball, { cx: x[1], cy: plot.Y(energy(r)) });
    svg.show(bottom, found);
  }
  motion = stage.motion((s) => {
    // Small steps, for the wall on the left is steep.
    for (let i = 0; i < 10; i++) {
      speed += (force(r) / 0.0023 - 7 * speed) * s / 10;
      r += speed * s / 10;
      if (r < CLOSEST) [r, speed] = [CLOSEST, 0];
    }
    if (Math.abs(r - REST) < 0.5 && Math.abs(speed) < 4) { [r, speed] = [REST, 0]; motion.rest(); }
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  // Keys put it where they say, and it stays there: else it could not be moved away with them.
  const put = (v) => { [r, speed, placed] = [limit(v, CLOSEST, FARTHEST), 0, true]; motion.rest(); };
  stage.handle({
    at: () => [at(r), Y], way: 'sideways', to: (x) => { put((x - LEFT) / SCALE); placed = false; },
    axes: [{ label: 'Distance between the two atoms in picometers', min: CLOSEST, max: FARTHEST, step: 2, get: () => r, set: put }],
  });
  stage.numbers(() => {
    const f = force(r);
    return `distance: ${Math.round(r)} pm | ${r >= FREE ? 'two separate atoms' : Math.abs(r - REST) < 1 && !motion.on ? 'bonded, at rest' : f < 0 ? '[e:they pull each other]' : '[e:they push each other]'}`;
  });
  const go = (v) => () => { put(v); stage.update(); };
  return {
    checks: { bond: () => !stage.held && !motion.on && Math.abs(r - REST) < 3, squeeze: () => r <= 50, part: () => r >= FREE },
    solve: { bond: go(REST), squeeze: go(44), part: go(320) },
  };
});
