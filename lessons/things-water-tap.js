// Two taps cut open. In one a screw presses a soft washer onto a ring, in the other two plates with holes lie on each other. The finger turns the handle.
visual('things-water-tap', (stage) => {
  const SEAT = 10, LEAD = 2, TURNS = 2.5, MOST = 12; // millimeters across the ring, millimeters up for each turn; liters a minute
  let kind = 0, turns = 1, quarter = 0;
  const lift = () => turns * LEAD;
  /** How much of the full opening is free. Around the washer's edge: around times lift, against the area of the hole. Between the plates: how far the holes lie on each other. */
  const free = () => (kind ? quarter : Math.min(1, lift() * 4 / SEAT));
  const flow = () => { const a = free(); return MOST * a * Math.sqrt(1.15 / (a * a + 0.15)); };

  const W = 360, H = 318, CX = 112, KX = 276, KY = 92, KR = 50, SEATY = 196, MM = 7, HOLE = SEAT * MM / 2; // the cut on the left, the handle from above on the right
  const svg = stage.svg(W, H, 'A tap cut open from the side, and beside it its handle seen from above');
  const water = svg.add('path', { class: 'a area plain' }), out = svg.add('path', { class: 'a area plain' }), jet = svg.add('path', { class: 'a solid plain' });
  const body = svg.add('path', { class: 'f heavy' }), ring = svg.add('path', { class: 'f solid' });
  const screw = svg.group(), disc = svg.group(), top = svg.group(), plates = svg.group();
  // The screw tap's moving part: handle, rod with a thread, washer.
  screw.add('rect', { x: CX - 40, y: -142, width: 80, height: 18, rx: 7, class: 'd area' });
  screw.add('path', { d: `M${CX - 9} -124V-13H${CX + 9}V-124`, class: 'd area' });
  screw.add('path', { d: Array.from({ length: 5 }, (_, k) => `M${CX - 13} ${-92 + k * 11}L${CX + 13} ${-97 + k * 11}`).join(''), class: 'd bold' });
  screw.add('rect', { x: CX - 40, y: -24, width: 80, height: 12, rx: 3, class: 'd solid' });
  screw.add('rect', { x: CX - 40, y: -12, width: 80, height: 12, rx: 4, class: 'b solid' });
  const nut = svg.add('path', { d: `M${CX - 30} 96H${CX - 15}V128H${CX - 30}ZM${CX + 15} 96H${CX + 30}V128H${CX + 15}Z`, class: 'f solid' });
  // The disc tap's: handle, rod, two plates with holes.
  disc.add('rect', { x: CX - 40, y: 44, width: 80, height: 18, rx: 7, class: 'd area' });
  disc.add('path', { d: `M${CX - 8} 62V168H${CX + 8}V62`, class: 'd area' });
  const upper = disc.add('path', { class: 'd solid' }), lower = disc.add('path', { class: 'f solid' });
  // From above.
  top.add('circle', { cx: KX, cy: KY, r: KR, class: 'd area' });
  const cross = top.add('path', { d: 'M-38 0H38M0 -46V38', class: 'd bold' });
  svg.add('text', { x: KX, y: 16, class: 'middle' }, 'from above');
  const halo = svg.add('circle', { r: 15, class: 'd halo' }), grip = svg.add('circle', { r: 9, class: 'd grip' });
  const note = [0, 1].map((k) => svg.add('text', { x: KX, y: 172 + k * 18, class: 'middle' }));
  // The plates from above: gray with two holes below, green with two holes over it.
  const PX = KX, PY = 240, PR = 44, quarterOf = (a, r) => `M${PX} ${PY}L${round(PX + r * Math.cos(a), 1)} ${round(PY + r * Math.sin(a), 1)}A${r} ${r} 0 0 1 ${round(PX + r * Math.cos(a + TAU / 4), 1)} ${round(PY + r * Math.sin(a + TAU / 4), 1)}Z`;
  plates.add('circle', { cx: PX, cy: PY, r: PR, class: 'f area' });
  const both = plates.add('path', { class: 'a solid plain' }), holes = plates.add('path', { d: quarterOf(-TAU / 8, PR - 7) + quarterOf(TAU * 3 / 8, PR - 7), class: 'f' }), turning = plates.add('path', { class: 'd area' });
  const names = [0, 1, 2].map(() => svg.add('text', { x: CX + 62 }));

  const angle = () => -TAU / 4 - (kind ? quarter * TAU / 4 : turns * TAU); // open is against the clock
  const knob = () => [KX + KR * Math.cos(angle()), KY + KR * Math.sin(angle())];
  const wedge = (a, b, r) => `M${PX} ${PY}L${round(PX + r * Math.cos(a), 1)} ${round(PY + r * Math.sin(a), 1)}A${r} ${r} 0 0 1 ${round(PX + r * Math.cos(b), 1)} ${round(PY + r * Math.sin(b), 1)}Z`;
  function draw() {
    const open = free(), up = lift() * MM, wide = kind ? HOLE : HOLE;
    svg.show(screw, !kind); svg.show(disc, kind === 1); svg.show(plates, kind === 1);
    // The body: water comes from the left below, goes up through the ring, and out to the right and down.
    svg.set(body, { d: `M8 232H${CX - wide}M8 272H${CX + wide}V${SEATY}H${CX + 56}M${CX - wide} 232V${SEATY}H${CX - 56}V128H${CX - 30}M${CX + 30} 128H${CX + 56}V136H${CX + 62}Q${CX + 100} 136 ${CX + 100} 172V214M${CX + 56} ${SEATY}V176H${CX + 60}Q${CX + 66} 176 ${CX + 66} 184V214` });
    svg.set(ring, { d: kind ? '' : `M${CX - wide - 7} ${SEATY + 2}V${SEATY - 6}H${CX - wide + 1}V${SEATY + 2}ZM${CX + wide - 1} ${SEATY + 2}V${SEATY - 6}H${CX + wide + 7}V${SEATY + 2}Z` });
    svg.set(water, { d: `M6 234H${CX - wide + 2}V${kind ? 196 : SEATY - 4}H${CX + wide - 2}V270H6Z` });
    const some = open > 0.004;
    svg.show(out, some);
    svg.set(out, { d: `M${CX - 54} ${SEATY - 2}V130H${CX + 54}V138H${CX + 62}Q${CX + 98} 138 ${CX + 98} 172V214H${CX + 68}V184Q${CX + 68} 174 ${CX + 58} 174H${CX + 54}V${SEATY - 2}Z` });
    const w = Math.sqrt(flow() / MOST) * 13;
    svg.show(jet, some);
    svg.set(jet, { d: `M${CX + 83 - w} 214H${CX + 83 + w}L${CX + 83 + w * 0.8} 312H${CX + 83 - w * 0.8}Z` });
    svg.set(screw.root, { transform: `translate(0 ${round(SEATY - 6 - up, 1)})` });
    // The plates from the side: a hole on each side of the middle, as wide as the two share.
    const slab = (y, h, gap) => { const a = wide - 2, b = round(a - gap, 1); return `M${CX - 54} ${y}H${CX - a}v${h}H${CX - 54}ZM${CX - b} ${y}H${CX + b}v${h}H${CX - b}ZM${CX + a} ${y}H${CX + 54}v${h}H${CX + a}Z`; };
    svg.set(lower, { d: slab(184, 12, wide - 12) });
    svg.set(upper, { d: slab(168, 14, open * (wide - 12)) });
    const a = -quarter * TAU / 4 + TAU / 8;
    svg.set(turning, { d: wedge(a, a + TAU / 4, PR) + wedge(a + TAU / 2, a + TAU * 3 / 4, PR) });
    svg.set(both, { d: some ? [0, TAU / 2].map((o) => wedge(TAU / 8 - quarter * TAU / 4 + o, TAU / 8 + o, PR - 7)).join('') : '' });
    const [x, y] = knob();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(cross, { transform: `translate(${KX} ${KY}) rotate(${round((angle() + TAU / 4) / TAU * 360, 1)})` });
    svg.set(note[0], { class: 'middle strong' }, kind ? (quarter === 1 ? 'a quarter turn' : quarter === 0 ? 'shut' : `${say(quarter * 90, 0)}° of 90°`) : turns === 0 ? 'shut' : turns === 1 ? '1 turn open' : `${say(turns)} turns open`);
    svg.set(note[1], {}, kind ? '' : turns ? `washer ${say(lift(), 1)} mm up` : 'pressed on the ring');
    const words = kind ? [['', 0, ''], ['', 0, ''], ['', 0, '']] : [['thread', 110, ''], ['washer', 0, 'b'], ['', 0, '']];
    words.forEach(([t, h, c], k) => svg.set(names[k], { y: h, x: k ? 6 : CX + 38, class: c }, t));
    if (!kind) svg.set(names[1], { x: 6, y: 160 }, 'washer');
    else { svg.set(names[0], { x: CX + 38, y: 110, class: '' }, 'rod'); svg.set(names[1], { x: 6, y: 160, class: 'd' }, 'plates'); }
  }
  const setTurns = (v) => { turns = limit(Math.abs(v) < 0.04 ? 0 : Math.round(v * 20) / 20, 0, TURNS); }, setQuarter = (v) => { quarter = limit(Math.round(v * 20) / 20, 0, 1); };
  const value = () => (kind ? quarter : turns), setValue = (v) => (kind ? setQuarter(v) : setTurns(v));
  stage.drawn(draw);
  stage.numbers(() => `Open: ${say(free() * 100, 0)}% | [a:Water]: **${say(flow(), 1)} L** a minute`);
  let raw = null;
  stage.handle({
    at: knob,
    to: (x, y) => {
      if (raw === null) raw = value();
      const part = kind ? TAU / 4 : TAU, at = -TAU / 4 - raw * part;
      let by = Math.atan2(y - KY, x - KX) - at;
      by -= Math.round(by / TAU) * TAU;
      raw = limit(raw - by / part, 0, kind ? 1 : TURNS);
      setValue(raw);
    },
    axes: [{ label: 'The handle', min: 0, max: 2.5, step: 0.05, get: value, set: (v) => { raw = null; setValue(v); }, say: (v) => (kind ? `${say(v * 90, 0)} degrees` : `${say(v)} turns`) }],
  });
  stage.again.push(() => { if (!stage.held) raw = null; });
  const choose = (i) => { kind = i; raw = null; };
  stage.choice({ label: 'The tap', options: ['Screw tap', 'Disc tap'], get: () => kind, set: choose });
  const go = (k, v) => () => { choose(k); setValue(v); stage.update(); };
  const film = (k, v) => async (m) => { if (kind !== k) await m.set(1, k); await m.set(0, v); await m.wait(0.5); };
  return {
    checks: {
      shut: () => !kind && turns === 0,
      enough: () => !stage.held && !kind && turns >= 1.2 && turns <= 1.4,
      half: () => !stage.held && kind === 1 && quarter >= 0.45 && quarter <= 0.55,
      full: () => kind === 1 && quarter === 1,
    },
    solve: { shut: go(0, 0), enough: go(0, 1.25), half: go(1, 0.5), full: go(1, 1) },
    film: { shut: film(0, 0), enough: film(0, 1.25), half: film(1, 0.5), full: film(1, 1) },
  };
});
