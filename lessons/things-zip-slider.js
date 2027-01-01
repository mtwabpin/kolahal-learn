// A zipper with plastic teeth, large and with its slider cut open. The teeth sit on two tapes that the slider bends: where the row is bent, two heads
// stand far enough apart for one of the other side to go between. Where it is straight they don't.
visual('things-zip-slider', (stage) => {
  const P = 26, HEAD = 14.6, NECK = 8.6, LEN = 29, BEND = 80, ANGLE = 27 * Math.PI / 180; // units: from tooth to tooth, a head, a neck, a tooth, the radius of the bend
  const MM = 3 / P; // millimeters for a unit: a tooth every 3 mm
  const TOP = 120, LOW = 250, FOOT = 330, MID = 180, TAPE = 17, PULL = 36; // where the slider can be, and how far a tape is from the middle
  let at = 215, pull = 0, pulled = false, free = false;
  const gap = (r) => P * (1 + (r ? (LEN - 6) / r : 0)) - HEAD; // between two heads of one side, in a row bent with radius r

  /** Where the tape of the left side is, [m] units from the lower end: [x, y, the way it is turned]. The other side is its mirror image. */
  function tape(m) {
    const u = m - (FOOT - at);
    if (u <= 0) return [MID - TAPE, FOOT - m, 0];
    const a = Math.min(u / BEND, ANGLE), rest = Math.max(0, u - BEND * ANGLE);
    return [MID - TAPE - BEND * (1 - Math.cos(a)) - rest * Math.sin(a), at - BEND * Math.sin(a) - rest * Math.cos(a), a];
  }
  const W = 360, H = 330, svg = stage.svg(W, H, 'A zipper, large: two rows of teeth, and a slider cut open that brings them together');
  const clip = `zip${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: clip }).append(svg.add('rect', { width: W, height: H }));
  const all = svg.group({ 'clip-path': `url(#${clip})` });
  const plate = all.add('path', { class: 'e area plain', style: 'fill-opacity:.16' });
  const sides = [-1, 1].map((s) => ({ s, color: s < 0 ? 'a' : 'b', cloth: all.add('path', { class: `${s < 0 ? 'a' : 'b'} area plain`, style: 'fill-opacity:.13' }), edge: all.add('path', { class: `${s < 0 ? 'a' : 'b'} heavy` }), teeth: [] }));
  // A tooth points away from its tape: a neck, and a head that is thicker. Its own place: 0 on the tape, to the right.
  const n = NECK / 2, h = HEAD / 2, K = TAPE + 0.6;
  const SHAPE = `M-3 ${-n - 1.5}L2 ${-n}H${K - 3}Q${K} ${-h} ${K + 2.5} ${-h}H${LEN - 2.5}Q${LEN} ${-h + 0.4} ${LEN} 0Q${LEN} ${h - 0.4} ${LEN - 2.5} ${h}H${K + 2.5}Q${K} ${h} ${K - 3} ${n}H2L-3 ${n + 1.5}Z`;
  const COUNT = 17;
  for (const side of sides) for (let k = 0; k < COUNT; k++) side.teeth.push(all.add('path', { d: SHAPE, class: `${side.color} solid`, style: 'stroke:var(--card);stroke-width:1' }));
  const walls = all.add('path', { class: 'e heavy' }), wedge = all.add('path', { class: 'e solid' }), tab = all.add('path', { class: 'e bold' });
  const name = svg.add('text', { x: 314, class: 'e' }, 'slider');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const halo2 = svg.add('circle', { r: 14, class: 'b halo' }), grip2 = svg.add('circle', { r: 8, class: 'b grip' }), force = [svg.arrow('c heavy'), svg.arrow('c heavy')], holds = svg.add('text', { x: 30, y: 318, class: 'c strong' });
  const CY = 296, CX = 232, shift = () => pull / PULL * 1.2; // what play the teeth have

  function draw() {
    if (free && !stage.held) { pull = 0; free = false; }
    const d = shift();
    for (const side of sides) {
      const flip = (x) => (side.s < 0 ? x - d : W - x + d), line = [];
      for (let m = 0; m <= 400; m += 8) { const [x, y] = tape(m); line.push(`${round(flip(x), 1)} ${round(y, 1)}`); }
      svg.set(side.edge, { d: `M${line.join('L')}` });
      svg.set(side.cloth, { d: `M${line.join('L')}L${side.s < 0 ? -40 : W + 40} -30V${FOOT}Z` });
      side.teeth.forEach((t, k) => {
        const [x, y, a] = tape(k * P + (side.s < 0 ? 5 : 5 + P / 2)), turn = a * 180 / Math.PI;
        svg.set(t, { transform: side.s < 0 ? `translate(${round(flip(x))} ${round(y)}) rotate(${round(-turn)})` : `translate(${round(flip(x))} ${round(y)}) scale(-1 1) rotate(${round(-turn)})` });
      });
    }
    // The slider: two walls that hold the tapes together below and apart above, and a wedge between them.
    const out = (o) => [40, 20, 0].map((m) => tape(FOOT - at - m)).concat([10, 20, 30, 42, 60, 82].map((m) => tape(FOOT - at + m))).map(([x, y, a]) => [x - o * Math.cos(a), y + o * Math.sin(a)]);
    const L = out(12), txt = (l) => l.map(([x, y]) => `${round(x, 1)} ${round(y, 1)}`).join('L'), R = L.map(([x, y]) => [W - x, y]);
    svg.set(walls, { d: `M${txt(L)}M${txt(R)}` });
    svg.set(plate, { d: `M${txt(L)}L${txt([...R].reverse())}Z` });
    svg.set(wedge, { d: `M${MID} ${at - 44}C${MID + 5} ${at - 54} ${MID + 11} ${at - 68} ${MID + 15} ${at - 82}Q${MID} ${at - 92} ${MID - 15} ${at - 82}C${MID - 11} ${at - 68} ${MID - 5} ${at - 54} ${MID} ${at - 44}Z` });
    svg.set(tab, { d: `M${MID + 31} ${at}H280` });
    for (const e of [halo, grip]) svg.set(e, { cx: 290, cy: at });
    svg.set(name, { y: at + 5 });
    for (const e of [halo2, grip2]) svg.set(e, { cx: CX + pull, cy: CY });
    for (const [i, f] of force.entries()) { f.show(pull > 2); if (pull > 2) f.to(i ? CX + pull + 12 : 70, CY, i ? CX + pull + 14 + pull * 0.3 : 68 - pull, CY, 12); }
    svg.set(holds, {}, pull > PULL * 0.7 ? 'the teeth hold' : '');
  }
  stage.drawn(draw);
  const closed = () => Math.round((FOOT - at) / P * 2);
  stage.numbers(() => `A head: **${say(HEAD * MM, 1)} mm** | Gap in the closed row: **${say(gap(0) * MM, 1)} mm** | In the bend: **${say(gap(BEND) * MM, 1)} mm**`);
  stage.handle({
    at: () => [290, at], way: 'upright', to: (x, y) => { at = limit(y, TOP, LOW); },
    axes: [{ label: 'The slider, from open to closed', min: 0, max: LOW - TOP, step: 5, get: () => LOW - at, set: (v) => { at = LOW - v; }, say: () => `${closed()} teeth closed` }],
  });
  stage.handle({
    at: () => [CX + pull, CY], way: 'sideways', to: (x) => { pull = limit(x - CX, 0, PULL); free = true; if (pull > PULL * 0.8) pulled = true; },
    axes: [{ label: 'Pull the two sides apart', min: 0, max: PULL, step: 5, get: () => pull, set: (v) => { pull = v; free = false; if (pull > PULL * 0.8) pulled = true; }, say: (v) => (v > PULL * 0.7 ? 'the teeth hold' : `pulled by ${say(v)}`) }],
  });
  return {
    checks: { shut: () => at <= TOP + 6, pull: () => pulled, open: () => at >= LOW - 4 },
    solve: { shut() { at = TOP; stage.update(); }, pull() { pull = PULL; pulled = true; stage.update(); }, open() { pull = 0; at = LOW; stage.update(); } },
  };
});
