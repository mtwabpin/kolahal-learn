// The corner of a box: a board with tails lies on a board with pins. A finger pulls it away or lifts it off, and it goes only as far as the shapes let it.
// Each side of a tail has half a millimeter of room, more than a good joint, so that one sees it slide and stop.
visual('things-wood-dovetail', (stage) => {
  const LONG = 20, ROOM = 0.5, THICK = 12, U = 3; // mm, and units for a mm
  let slope = 0, pull = 0, lift = 0;
  const tan = () => Math.tan(slope * Math.PI / 180), free = () => ROOM / Math.max(tan(), 1e-6), most = () => (free() >= LONG ? 30 : free());
  const W = 360, H = 300, EX = 236, TOP = 66, HIGH = 138; // where the joint ends, and how wide the board is
  const svg = stage.svg(W, H, 'The corner of a box: a board with two tails, laid between the pins of an upright board');
  const wide = 17 * U, mids = [TOP + 37, TOP + 101], half = (x, add = 0) => wide / 2 / 1.35 + x * tan() + add; // half a tail's width, x units from its root
  const root = EX - LONG * U;
  const tails = (add, shut) => { // the line of the joint from the top down, from the root to the end
    let d = `M${root} ${TOP}`; for (const m of mids) d += `L${root} ${round(m - half(0, add), 1)}L${EX} ${round(m - half(LONG * U, add), 1)}L${EX} ${round(m + half(LONG * U, add), 1)}L${root} ${round(m + half(0, add), 1)}`; return `${d}L${root} ${TOP + HIGH}${shut}`;
  };
  // The upright board: its front goes down from the corner, its end with the pins is seen from above.
  const DROP = 62, front = svg.add('path', { d: `M${root} ${TOP + HIGH}H${EX}V${TOP + HIGH + DROP}H${root}Z`, class: 'a area bold' });
  const pinsBack = svg.add('path', { style: 'fill:var(--card);stroke:none' }), pins = svg.add('path', { class: 'a area bold' });
  for (let i = 1; i < 6; i++) svg.add('path', { d: `M${root + i * 10} ${TOP + HIGH + 4}v${DROP - 8}`, class: 'a', style: 'stroke-opacity:.45' });
  const shade = svg.add('path', { class: 'f area plain', style: 'fill-opacity:.25' });
  const board = svg.group(), sideEdge = board.add('path', { class: 'b solid bold', style: 'fill-opacity:.55' }), bg = board.add('path', { style: 'fill:var(--card);stroke:none' }), face = board.add('path', { class: 'b area bold' });
  const LEFT = 96; for (let i = 0; i < 8; i++) { const y = TOP + 12 + i * 16.5; board.add('path', { d: `M${LEFT + 6} ${y}C${LEFT + 30} ${y + Math.sin(i * 2) * 3} ${LEFT + 50} ${y - 3} ${root - 6} ${y}`, class: 'b', style: 'stroke-opacity:.5' }); }
  const GX = 132, GY = TOP + 69, halo = board.add('circle', { cx: GX, cy: GY, r: 15, class: 'd halo' }); board.add('circle', { cx: GX, cy: GY, r: 9, class: 'd grip' });
  svg.add('text', { x: 262, y: TOP + 72, class: 'a strong' }, 'pins'); svg.add('text', { x: 262, y: TOP + 90 }, 'upright board');
  const word = svg.add('text', { x: 348, y: 26, class: 'end strong' });
  function draw() {
    svg.set(pins, { d: `${tails(ROOM * U, '')}H${EX}V${TOP}Z`, 'fill-rule': 'evenodd' }); svg.set(pinsBack, { d: `M${root} ${TOP}H${EX}V${TOP + HIGH}H${root}Z` });
    const shape = `${tails(0, '')}H${LEFT}V${TOP}Z`;
    svg.set(face, { d: shape }); svg.set(bg, { d: shape }); svg.set(shade, { d: shape, transform: `translate(${round(-pull * U, 1)} 0)` }); svg.show(shade, lift > 0.5);
    svg.set(sideEdge, { d: `M${LEFT} ${TOP + HIGH}H${root}v${lift > 0.5 ? round(Math.min(18, 4 + lift), 1) : 4}H${LEFT}Z` });
    svg.set(board.root, { transform: `translate(${round(-pull * U, 1)} ${round(-lift * U, 1)})` });
    svg.set(word, {}, lift >= THICK ? 'lifted off' : lift > 0.5 ? 'it comes up' : pull > LONG ? 'it came apart' : pull >= most() - 0.06 && slope > 0 && pull > 0.3 ? 'the pins hold it' : pull > 0.3 ? 'it slides' : 'together');
  }
  const ratio = () => (slope ? `1 in ${say(1 / tan(), slope < 4 ? 0 : 1)}` : 'straight');
  stage.drawn(draw);
  stage.numbers(() => `Slope: [b:${slope}°], ${ratio()} | Pulled: [d:${say(pull, 1)} mm] | Lifted: [d:${say(lift, 0)} mm]`);
  function put(p, l) { // over the pins it goes where it likes; between them only as far as they let it
    p = limit(p, 0, 30); l = limit(l, 0, 15);
    if (l >= THICK) { lift = l; pull = p; return; }
    if (pull > most() + 1e-6 && lift >= THICK) { lift = Math.max(THICK, l); pull = p; if (p <= most()) { lift = l; } return; }
    if (pull <= most() + 1e-6) { pull = Math.min(p, most()); lift = l; }
  }
  const x0 = () => GX - pull * U, y0 = () => GY - lift * U;
  stage.handle({ at: () => [x0(), y0()], to: (x, y) => { let p = (GX - x) / U, l = (GY - y) / U; if (lift < 1 && l < 3) l = 0; else if (pull <= most() && lift > 0 && p < 3) p = 0; put(p, l); }, axes: [{ label: 'Pull the board away', min: 0, max: 30, step: 0.5, get: () => pull, set: (v) => put(v, lift), say: (v) => `${say(v, 1)} mm` }, { label: 'Lift the board', min: 0, max: 15, step: 1, get: () => lift, set: (v) => put(pull, v), say: (v) => `${say(v, 0)} mm` }] });
  const setS = (v) => { slope = limit(Math.round(v), 0, 10); pull = 0; lift = 0; };
  stage.slider({ label: 'Slope of the tails', color: 'b', min: 0, max: 10, step: 1, get: () => slope, set: setS, say: (v) => `${v}°` });
  const go = (s, p, l) => () => { setS(s); if (l) put(0, l); else put(p, 0); stage.update(); };
  return {
    checks: { straight: () => !stage.held && slope === 0 && pull > LONG && lift === 0, tail: () => !stage.held && slope >= 6 && lift === 0 && pull >= most() - 0.1, off: () => !stage.held && slope >= 6 && lift >= THICK },
    solve: { straight: go(0, 26, 0), tail: go(8, 26, 0), off: go(8, 0, 15) },
    film: { straight: async (f) => { await f.set(0, 26, 0); await f.wait(0.3); }, tail: async (f) => { await f.set(1, 8); await f.set(0, 12, 0); await f.wait(0.5); }, off: async (f) => { await f.set(0, 0, 0); await f.set(0, 0, 15); await f.wait(0.4); } },
  };
});
