// The displacement current: a capacitor is charged, and a film is spanned in a ring around the wire. Pulled over the first plate, no charge goes
// through the film any more, but the field between the plates, which grows, does. Both count the same.
visual('engineering-physics-displacement-film', (stage) => {
  const W = 360, H = 304, Y = 92, RING = 72, PLATES = [186, 258], TALL = 52, TAU_C = 2, END = 10; // microseconds
  let film = 110, t = 0;

  // ---- The numbers: 1000 V, 1000 ohms, 2 nF, plates 1 mm apart ----
  const current = (s = t) => Math.exp(-s / TAU_C); // amperes
  const field = (s = t) => 1 - Math.exp(-s / TAU_C); // kilovolts for each millimeter
  const inGap = () => film > PLATES[0];

  const svg = stage.svg(W, H, 'A wire leads to two plates. Around the wire is a ring with a film in it, which can be pulled over the first plate. Under it the field between the plates as a curve over time');
  // ---- The circuit ----
  const back = svg.add('path', { d: `M${RING} ${Y - 46}A12 46 0 0 0 ${RING} ${Y + 46}`, class: 'a bold' });
  svg.add('path', { d: `M6 ${Y}H${PLATES[0]}M${PLATES[1]} ${Y}H${W - 6}`, class: 'f', style: 'stroke-width:7;stroke-opacity:.35' });
  const dots = svg.add('path', { class: 'c', style: 'stroke-width:6' });
  const lines = [-42, -28, -14, 14, 28].map((dy) => ({ dy, arrow: svg.arrow('e') }));
  const bag = svg.add('path', { class: 'b area bold', style: 'fill-opacity:.16' });
  svg.add('path', { d: `M${PLATES[0]} ${Y - TALL}v${2 * TALL}M${PLATES[1]} ${Y - TALL}v${2 * TALL}`, class: 'f', style: 'stroke-width:6' });
  const wires = [svg.arrow('c heavy'), svg.arrow('c heavy')], grows = svg.arrow('d heavy');
  const ring = svg.add('path', { d: `M${RING} ${Y - 46}A12 46 0 0 1 ${RING} ${Y + 46}`, class: 'a' }), round_ = svg.add('path', { class: 'a solid', d: `M${RING + 12} ${Y + 36}l-6 -11h12Z` });
  svg.add('text', { x: RING - 2, y: Y - 54, class: 'a strong middle' }, 'B');
  svg.add('text', { x: PLATES[0], y: Y + TALL + 31, class: 'strong middle' }, '+');
  svg.add('text', { x: PLATES[1], y: Y + TALL + 31, class: 'strong middle' }, '−');
  svg.add('text', { x: (PLATES[0] + PLATES[1]) / 2, y: Y - TALL - 7, class: 'e strong middle' }, 'E');
  const grip = svg.add('circle', { cy: Y, r: 8, class: 'b grip' }), halo = svg.add('circle', { cy: Y, r: 14, class: 'b halo' });
  /** The film from the side: flat in the ring, or a bag that reaches to [film]. */
  function shape() {
    const deep = film - RING, r = Math.min(30, deep / 2), h = 46 + 21 * Math.min(1, deep / 80), a = RING + r, b = film - r;
    return `M${RING} ${Y - 46}Q${RING + r * 0.3} ${Y - h} ${a} ${Y - h}L${b} ${Y - h}Q${film} ${Y - h} ${film} ${Y}Q${film} ${Y + h} ${b} ${Y + h}L${a} ${Y + h}Q${RING + r * 0.3} ${Y + h} ${RING} ${Y + 46}`;
  }
  // ---- The curve ----
  const plot = stage.plot({ svg, x: [0, END], y: [0, 1.15], box: [40, 190, W - 12, H - 24], xName: 'time in µs', yName: 'E in kV/mm', xStep: 2, yStep: 0.5 });
  plot.curve((s) => field(s), 'e bold');
  const slope = plot.points([], 'd heavy');
  const point = svg.add('circle', { r: 8, class: 'd grip' }), pointHalo = svg.add('circle', { r: 14, class: 'd halo' });
  let moved = 0;
  function charges() {
    let d = '';
    for (const [from, to] of [[8, PLATES[0] - 6], [PLATES[1] + 8, W - 8]]) for (let px = from + moved % 18; px < to; px += 18) d += `M${px.toFixed(1)} ${Y}h0`;
    svg.set(dots, { d });
  }
  function draw() {
    const i = current(), e = field();
    charges();
    svg.set(bag, { d: shape() });
    for (const c of [grip, halo]) svg.set(c, { cx: film });
    for (const { dy, arrow } of lines) {
      if (e < 0.02) { arrow.show(false); continue; }
      arrow.to(PLATES[0] + 5, Y + dy, PLATES[1] - 5, Y + dy, 8);
      svg.set(arrow.line, { style: `stroke-width:${round(0.6 + 2.6 * e)}` });
    }
    const l = i < 0.02 ? 0 : 8 + 50 * i;
    wires[0].to(128 - l / 2, Y + 20, 128 + l / 2, Y + 20);
    wires[1].to(310 - l / 2, Y + 20, 310 + l / 2, Y + 20);
    grows.to(222 - l / 2, Y + 43, 222 + l / 2, Y + 43);
    svg.set(back, { style: `stroke-opacity:${round(0.25 + 0.6 * i)}` });
    svg.set(ring, { style: `stroke-width:${round(1 + 4 * i)}` });
    svg.show(round_, i >= 0.02);
    for (const c of [point, pointHalo]) svg.set(c, { cx: plot.X(t), cy: plot.Y(e) });
    // The tangent: how fast the field grows. It is half as steep when the current is half as large.
    slope.redo([[t - 1, e - i / TAU_C], [t + 1.4, e + 1.4 * i / TAU_C]]);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const i = `${is(current())} A`;
    return `Through the film: ${inGap() ? `[d:growing field] ${i}` : `[c:charges] ${i}`} | [a:B] on the ring ${is(2 * current(), 1)} µT`;
  });
  stage.handle({
    at: () => [film, Y], way: 'sideways',
    // Never through the metal of the plate.
    to: (px) => { film = limit(px, 90, 236); if (film > 170 && film < 212) film = film < 191 ? 170 : 212; },
    axes: [{ label: 'The film', min: 90, max: 236, step: 2, get: () => film, set: (v) => { film = v > 170 && v < 212 ? (film <= 170 ? 212 : 170) : v; }, say: () => (inGap() ? 'between the plates' : 'across the wire') }],
  });
  stage.handle({
    at: () => [plot.X(t), plot.Y(field())], way: 'sideways', to: (px) => { time.rest(); t = limit(snap(plot.xAt(px), 0.1), 0, END); },
    axes: [{ label: 'Time', min: 0, max: END, step: 0.1, get: () => t, set: (v) => { time.rest(); t = v; }, say: (v) => `${say(v, 1)} microseconds` }],
  });
  const time = stage.motion((s) => { t = Math.min(END, t + s * 2); if (t >= END) time.rest(); stage.update(); }, { go: false });
  stage.buttons([['Charge it from the start', () => { if (stage.calm) { t = END; return; } t = 0; time.go(); }]]);
  stage.motion((s) => { if (current() < 0.02) return; moved += 34 * current() * s; charges(); });
  const set = (f, s) => () => { film = f; t = s; stage.update(); };
  return {
    checks: {
      gap: () => !stage.held && inGap(),
      half: () => !stage.held && !time.on && inGap() && Math.abs(current() - 0.5) <= 0.03,
      full: () => !stage.held && !time.on && current() < 0.02,
    },
    solve: { gap: set(222, 0), half: set(222, 1.4), full: set(222, 10) },
  };
});
