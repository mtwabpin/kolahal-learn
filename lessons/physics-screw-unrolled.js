// A paper ramp wound around a pin is a screw. The finger unrolls it by its tip, to the left: so the thread is right-handed, as on most screws.
visual('physics-screw-unrolled', (stage) => {
  const TURNS = 3, AROUND = 30, RISES = [3, 5, 6, 10], LOAD = 600; // millimeters, newtons
  let kind = 2, open = 1.5; // turns that are unrolled
  const rise = () => RISES[kind];
  /** Without friction: a force around the pin moves the load by one rise while it goes once around. */
  const force = () => LOAD * rise() / AROUND;

  const W = 360, H = 284, MM = 3.2, CX = 324, BASE = 152, R = AROUND / TAU * MM, N = 0.42, X0 = 20;
  const svg = stage.svg(W, H, 'A pin with a ramp of paper wound around it, partly unrolled. Below, the force around the pin and the force along it');
  svg.add('rect', { x: CX - R, y: 18, width: 2 * R, height: BASE - 18, rx: 3, class: 'f area' });
  const wound = svg.add('rect', { x: CX - R, width: 2 * R, class: 'b area plain' });
  const behind = svg.add('path', { class: 'e dashed', style: 'stroke-opacity:.6' }), paper = svg.add('path', { class: 'b area plain' }), steps = svg.add('path', { class: 'b dashed' });
  const edge = svg.add('path', { class: 'e heavy' });
  svg.add('path', { d: `M8 ${BASE}H${W - 8}`, class: 'axis' });
  const span = svg.add('path', { class: 'f' }), spanText = svg.add('text', { y: BASE + 30, class: 'middle' }, `once around: ${AROUND} mm`), up = svg.add('text', { class: 'e strong end' });
  const halo = svg.add('circle', { cy: BASE, r: 14, class: 'b halo' }), grip = svg.add('circle', { cy: BASE, r: 8, class: 'b grip' });
  const around = svg.arrow('a heavy'), along = svg.arrow('c heavy'), aroundText = svg.add('text', { y: 213, class: 'a strong' });
  svg.add('text', { x: X0, y: 255, class: 'c strong' }, `Along the pin: ${LOAD} N`);
  along.to(X0, 268, X0 + LOAD * N, 268);

  const tip = () => CX - open * AROUND * MM, high = (turns) => BASE - turns * rise() * MM;
  function draw() {
    // What is still wound: the edge goes up around the pin, and is drawn where it is in front, or pale behind.
    const lines = { front: '', back: '' };
    const count = Math.round((TURNS - open) * 32);
    let last = '';
    for (let k = 0; k <= count; k++) {
      const a = k / 32 * TAU, p = `${round(CX + R * Math.sin(a))} ${round(high(open + k / 32))}`, side = Math.cos(a) > -1e-9 ? 'front' : 'back';
      if (side !== last) lines[side] += `M${p}`; else lines[side] += `L${p}`;
      if (last && side !== last) lines[last] += `L${p}`;
      last = side;
    }
    svg.set(behind, { d: lines.back });
    const left = open < TURNS - 0.01;
    svg.show(wound, left);
    svg.set(wound, { y: high(TURNS), height: BASE - high(TURNS) });
    svg.set(paper, { d: `M${CX} ${BASE}V${high(open)}L${tip()} ${BASE}Z` });
    svg.set(edge, { d: `M${tip()} ${BASE}L${CX} ${high(open)}${lines.front}` });
    // A dashed line at each full turn, counted from the tip.
    svg.set(steps, { d: Array.from({ length: Math.floor(open + 1e-6) }, (_, k) => `M${tip() + (k + 1) * AROUND * MM} ${BASE}V${high(k + 1)}`).join('') });
    const one = open >= 1.3, x = tip() + AROUND * MM;
    svg.show(span, one);
    svg.show(spanText, one);
    svg.show(up, one);
    svg.set(span, { d: `M${x} ${BASE + 8}v8M${x} ${BASE + 12}H${tip()}M${tip()} ${BASE + 8}v8` });
    svg.set(spanText, { x: limit(x - AROUND * MM / 2, 72, W - 76) });
    svg.set(up, { x: x - 7, y: high(1) - 7 }, `${rise()} mm`);
    for (const e of [halo, grip]) svg.set(e, { cx: tip() });
    around.to(X0, 226, X0 + force() * N, 226);
    svg.set(aroundText, { x: X0 }, `Around the pin: ${force()} N`);
  }
  const setOpen = (v) => { v = limit(v, 0.5, TURNS); const w = Math.round(v * 2) / 2; open = Math.abs(v - w) < 0.05 ? w : v; };
  stage.drawn(draw);
  stage.numbers(() => `Unrolled: ${say(open, 1)} of ${TURNS} turns | The screw rises [e:${rise() * TURNS} mm] in ${TURNS} turns`);
  stage.handle({
    at: () => [tip(), BASE], way: 'sideways', to: (x) => setOpen((CX - x) / AROUND / MM),
    axes: [{ label: 'Turns that are unrolled', min: 0.5, max: TURNS, step: 0.1, get: () => open, set: setOpen }],
  });
  stage.stepper({ label: 'Rise in one turn', color: 'e', min: 0, max: RISES.length - 1, get: () => kind, set: (i) => { kind = i; }, say: (i) => `${RISES[i]} mm` });
  const set = (k, o) => () => { kind = k; open = o; stage.update(); };
  return {
    checks: { open: () => open === TURNS, fine: () => rise() === 3, coarse: () => rise() === 10 && open === 0.5 },
    solve: { open: set(2, 3), fine: set(0, 3), coarse: set(3, 0.5) },
  };
});
