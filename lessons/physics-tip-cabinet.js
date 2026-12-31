// When a thing tips over: a cabinet is tilted at its corner and let go. It falls to the side of its edge on which its center of mass is.
visual('physics-tip-cabinet', (stage) => {
  // 100 units are 1 m. The empty cabinet has its center of mass in the middle.
  const WIDE = 100, TALL = 190, EMPTY = 20, LOAD = 40, DEG = 360 / TAU;
  let load = 95, tilt = 0, turn = 0, back = 0, from = 0, free = false, dragged = false;
  const center = () => (EMPTY * TALL / 2 + LOAD * load) / (EMPTY + LOAD);
  /** The tilt at which the center of mass is right above the edge. */
  const edge = () => Math.atan2(WIDE / 2, center()) * DEG;

  const W = 360, H = 306, PX = 162, GROUND = 284, LX = 28;
  const svg = stage.svg(W, H, 'A tall cabinet with a load in it, that can be tilted over its lower right edge');
  /** A point of the cabinet, counted from its lower left corner, as it is now. */
  const place = (x, y, a = tilt / DEG) => { const u = x - WIDE; return [PX + u * Math.cos(a) + y * Math.sin(a), GROUND + u * Math.sin(a) - y * Math.cos(a)]; };
  svg.add('path', { d: `M4 ${GROUND + 1.5}H${W - 4}`, class: 'f bold' });
  svg.add('path', { d: `M${PX} ${GROUND + 3}l-7 11h14Z`, class: 'solid' });
  const cabinet = svg.group();
  cabinet.add('rect', { x: PX - WIDE, y: GROUND - TALL, width: WIDE, height: TALL, rx: 3, class: 'f area' });
  const box = cabinet.group();
  box.add('rect', { x: PX - WIDE + 5, y: -16, width: 90, height: 32, rx: 4, class: 'b area' });
  box.add('text', { x: PX - WIDE + 58, y: 5, style: 'fill:var(--text);stroke:none' }, `${LOAD} kg`);
  const boxHalo = box.add('circle', { cx: PX - WIDE + LX, r: 14, class: 'b halo' });
  box.add('circle', { cx: PX - WIDE + LX, r: 8, class: 'b grip' });
  const plumb = svg.add('path', { class: 'c dashed bold' }), weight = svg.arrow('c heavy'), dot = svg.add('circle', { r: 7, class: 'c dot' });
  const says = svg.add('text', { x: W - 8, y: 52, class: 'strong end' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    // Let go: from here on only the weight acts.
    if (dragged && !stage.held) { dragged = false; letGo(); }
    svg.set(cabinet.root, { transform: `rotate(${round(tilt)} ${PX} ${GROUND})` });
    svg.set(box.root, { transform: `translate(0 ${round(GROUND - load)})` });
    svg.show(boxHalo, tilt === 0);
    const [x, y] = place(WIDE / 2, center()), [hx, hy] = place(0, TALL);
    svg.set(plumb, { d: `M${x} ${y}V${GROUND}` });
    weight.to(x, y, x, Math.min(y + 46, GROUND - 1));
    svg.set(dot, { cx: x, cy: y });
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
    svg.set(says, {}, tilt === 0 ? 'stands' : tilt >= 90 ? 'has tipped over' : tilt < edge() ? 'falls back' : 'tips over');
  }
  /** One step of the fall. True when it has come to rest. */
  function step(s) {
    turn += 420 * Math.sin((tilt - edge() || 0.1) / DEG) * s;
    tilt = limit(tilt + turn * s, 0, 90);
    if (tilt > 0 && tilt < 90) return false;
    if (tilt === 0) back = from;
    [turn, free] = [0, false];
    return true;
  }
  const fall = stage.motion((s) => { if (step(s)) fall.rest(); stage.update(); }, { go: false });
  function letGo() {
    if (tilt === 0 || tilt === 90) return;
    [from, turn, free] = [tilt, 0, true];
    if (stage.calm) for (let i = 0; i < 1e5 && !step(0.005); i++);
    else fall.go();
  }
  stage.drawn(draw);
  stage.numbers(() => `Tilt ${say(tilt, 0)}° | [c:Center of mass] at ${is(center() / 100, 2).replace('= ', '')} m | Limit ≈ ${say(edge(), 0)}°`);
  const lean = (a) => { fall.rest(); [turn, free, back] = [0, false, 0]; tilt = limit(snap(a, 0.5), 0, 90); };
  const start = Math.atan2(TALL, -WIDE);
  stage.handle({
    at: () => place(0, TALL),
    to: (x, y) => { let a = Math.atan2(GROUND - y, x - PX); if (a < -TAU / 4) a += TAU; lean((start - a) * DEG); dragged = true; },
    axes: [{ label: 'Tilt', min: 0, max: 90, step: 1, get: () => tilt, set: lean, say: (a) => `${say(a, 0)} degrees` }],
  });
  const shift = (v) => { load = limit(snap(v, 5), 20, 165); back = 0; };
  const inner = stage.handle({
    at: () => [PX - WIDE + LX, GROUND - load], way: 'upright', to: (x, y) => shift(GROUND - y),
    axes: [{ label: 'Height of the load', min: 20, max: 165, step: 5, get: () => load, set: shift, say: (v) => `${say(v)} cm` }],
  });
  // For the keyboard, where nothing is held that could be let go.
  const release = stage.buttons([['Let go', letGo]]);
  const look = () => { inner.show(tilt === 0); release.show(tilt > 0 && tilt < 90 && !free && !stage.held); };
  stage.again.push(look);
  look();
  const put = (u, a) => () => { lean(0); shift(u); lean(a); [from, tilt] = [a, a < edge() ? 0 : 90]; if (!tilt) back = a; stage.update(); };
  const film = (u, a) => async (f) => {
    if (tilt) await f.set(0, 0);
    if (load !== u) await f.set(1, u);
    await f.set(0, a);
    await f.press('Let go', 1.2);
  };
  return {
    checks: {
      over: () => tilt === 90 && !stage.held,
      low: () => tilt === 0 && !stage.held && back >= 40,
      high: () => tilt === 90 && !stage.held && edge() <= 20,
    },
    solve: { over: put(95, 35), low: put(20, 42), high: put(165, 22) },
    film: { over: film(95, 35), low: film(20, 42), high: film(165, 22) },
  };
});
