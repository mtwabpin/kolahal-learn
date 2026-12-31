// The gardener's ellipse: a string of 10 is tied to two pins, and a pencil that keeps it tight draws the curve.
visual('math-conic-pins-string', (stage) => {
  const W = 360, H = 326, S = 26, CX = 180, CY = 140, A = 5, BAR = 304; // A: half of the string. BAR: the grip of the pins is down here
  let c = 4, at = 0.9, from = 0.9, to = 0.9; // the pins' distance from the middle, and the part that is drawn
  const b = () => Math.sqrt(A * A - c * c), X = (x) => CX + x * S, Y = (y) => CY - y * S;
  const point = (t) => [A * Math.cos(t), b() * Math.sin(t)], whole = () => to - from >= TAU * 0.97;

  const svg = stage.svg(W, H, 'Two pins with a string around a pencil, and the oval that the pencil draws');
  const oval = svg.add('ellipse', { cx: CX, cy: CY, rx: A * S, class: 'f dashed' });
  svg.add('line', { x1: X(-5), x2: X(5), y1: CY, y2: CY, class: 'grid' });
  const upright = svg.add('line', { x1: CX, x2: CX, class: 'd bold' }), high = svg.add('text', { class: 'd strong end', x: CX - 6 }, 'b'), middle = svg.add('circle', { cx: CX, cy: CY, r: 3, class: 'f solid' });
  const gap = svg.add('line', { x1: CX, y1: CY, y2: CY, class: 'c heavy' }), gapName = svg.add('text', { y: CY + 20, class: 'c strong middle' }, 'c');
  const trace = svg.add('path', { class: 'e heavy' }), stem = svg.add('line', { y1: CY, y2: BAR, class: 'c dashed' });
  const strings = ['a', 'b'].map((k) => svg.add('line', { class: `${k} bold` })), pins = [0, 1].map(() => svg.add('circle', { cy: CY, r: 6, class: 'c dot' }));
  const track = svg.add('line', { x1: CX, x2: X(4.5), y1: BAR, y2: BAR, class: 'grid' }), pinHalo = svg.add('circle', { cy: BAR, r: 14, class: 'c halo' }), pinGrip = svg.add('circle', { cy: BAR, r: 8, class: 'c grip' });
  svg.add('text', { x: CX - 22, y: BAR + 5, class: 'end' }, 'Move the pins');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  svg.root.insertBefore(track, middle);

  function draw() {
    const [x, y] = point(at), count = 120;
    svg.set(oval, { ry: b() * S });
    svg.set(upright, { y1: CY, y2: Y(b()) });
    svg.set(high, { y: Y(b() / 2) + 5 });
    svg.show(middle, c > 0);
    svg.set(gap, { x2: X(c) });
    svg.show(gapName, c > 0.6);
    svg.set(gapName, { x: X(c / 2) });
    svg.set(trace, { d: Array.from({ length: count + 1 }, (_, i) => { const [u, v] = point(from + Math.min(to - from, TAU) * i / count); return `${i ? 'L' : 'M'}${X(u).toFixed(1)} ${Y(v).toFixed(1)}`; }).join('') });
    [-c, c].forEach((f, i) => { svg.set(strings[i], { x1: X(f), y1: CY, x2: X(x), y2: Y(y) }); svg.set(pins[i], { cx: X(f) }); });
    svg.set(stem, { x1: X(c), x2: X(c) });
    for (const e of [pinHalo, pinGrip]) svg.set(e, { cx: X(c) });
    for (const e of [halo, grip]) svg.set(e, { cx: X(x), cy: Y(y) });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const [x] = point(at), first = round(A + c / A * x, 1);
    return `String: [a:${say(first)}] + [b:${say(10 - first)}] = 10 | [c:c] = ${say(c)} | [d:b] ${is(b())} | e ${is(c / A)}`;
  });
  const setPins = (v) => { c = limit(snap(v, 0.1), 0, 4.5); };
  /** To the place t on the curve, the shorter way round, and draws what is between. */
  const set = (t) => { at += Math.atan2(Math.sin(t - at), Math.cos(t - at)); from = Math.min(from, at); to = Math.max(to, at); };
  stage.handle({
    at: () => { const [x, y] = point(at); return [X(x), Y(y)]; }, to: (x, y) => set(Math.atan2((CY - y) / b(), (x - CX) / A)),
    axes: [{ label: 'Place of the pencil, in degrees', min: 0, max: 360, step: 5, get: () => Math.round((((at % TAU) + TAU) % TAU) * 360 / TAU), set: (v) => set(v * TAU / 360) }],
  });
  stage.handle({ at: () => [X(c), BAR], to: (x) => setPins((x - CX) / S), way: 'sideways', axes: [{ label: 'Distance of each pin from the middle', min: 0, max: 4.5, step: 0.1, get: () => c, set: setPins }] });
  const go = (v) => () => { c = v; from = 0.9; to = from + TAU; stage.update(); };
  return {
    checks: { round: whole, eight: () => Math.abs(b() - 4) < 0.001, circle: () => c === 0 },
    solve: { round: go(4), eight: go(3), circle: go(0) },
    film: {
      // Once round, in two pulls: the finger goes along with the pencil.
      round: async (film) => {
        const pencil = film.stage.parts[0], from = pencil.get()[0];
        await film.set(0, from + 180);
        await film.set(0, from + 360);
      },
    },
  };
});
