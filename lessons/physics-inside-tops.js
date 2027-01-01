// Protons in a strong magnet are like tops, and turn faster where the field is stronger. A finger tilts the field along a tube of water and sets the beat of a radio: only the tops with this beat tip over.
visual('physics-inside-tops', (stage) => {
  const W = 360, H = 304, L = 34, R = 322, TOP = 22, MID = 98, K = 1.9, EDGE = 20, GAMMA = 42.577, PULSE = 0.25; // K: units for each kHz. EDGE: half the tube in cm. GAMMA: kHz for each thousandth of a tesla. PULSE: how long the radio sounds, in ms, and it turns a top by 90 degrees in this time
  const MARKS = [-10, 10], ROW = 228, LONG = 20, TUBE = [256, 284];
  let end = 0, radio = 25, turn = 0; // how many kHz faster the tops at the right end turn, the radio's beat against the middle, and for the motion
  const X = (x) => (L + R) / 2 + x / EDGE * (R - L) / 2, Y = (f) => MID - f * K, beat = (x) => end * x / EDGE, one = 1 / (4 * PULSE);
  /** Where a top that stood upright points after the radio: how far it has tipped, 0 to 1 of a quarter turn by its part across the field. Exact for a radio of even strength. */
  function after(off) { const all = Math.hypot(off, one), a = TAU * all * PULSE, n = one / all, m = off / all, up = m * m + n * n * Math.cos(a); return { up, across: Math.sqrt(Math.max(0, 1 - up * up)) }; }
  const tip = (x) => after(beat(x) - radio).across, clear = (x) => tip(x) > 0.94 && after(beat(x) - radio).up > -0.4;
  /** How thick the slice is in cm: where at least half of it lies across. */
  function slice() { let n = 0; for (let x = -EDGE; x < EDGE; x += 0.05) if (tip(x) >= 0.5) n++; return n * 0.05; }
  const only = (x) => end >= 20 && clear(x) && tip(x - 6) < 0.5 && tip(x + 6) < 0.5;
  const setEnd = (v) => { end = limit(Math.round(v), 0, 38); }, setRadio = (v) => { radio = limit(Math.round(v), -38, 38); };

  const svg = stage.svg(W, H, 'A graph of how fast the tops turn along a tube of water, with a line for the radio, and below the tops, which lie across where the two lines meet');
  for (const f of [-30, 0, 30]) { svg.add('line', { x1: L, x2: R, y1: Y(f), y2: Y(f), class: 'grid' }); }
  svg.add('text', { x: L, y: 12 }, 'turns faster ↑');
  const field = svg.add('line', { x1: L, x2: R, class: 'a heavy' }), fieldName = svg.add('text', { class: 'a middle strong', x: 338 }, 'tops'), wave = svg.add('line', { x1: L, x2: R, class: 'b bold dashed' }), waveName = svg.add('text', { class: 'b middle strong', x: 20 }, 'radio');
  const drop = svg.add('path', { class: 'd dashed', style: 'stroke-opacity:.8' });
  const grips = [['b', 20], ['a', 338]].map(([c, x]) => ({ halo: svg.add('circle', { cx: x, r: 15, class: `${c} halo` }), grip: svg.add('circle', { cx: x, r: 9, class: `${c} grip` }) }));
  svg.add('rect', { x: L, y: TUBE[0], width: R - L, height: TUBE[1] - TUBE[0], rx: 10, class: 'f', style: 'fill:none' });
  const strips = Array.from({ length: 144 }, (_, i) => svg.add('rect', { x: L + i * 2, y: TUBE[0] + 2, width: 2.2, height: TUBE[1] - TUBE[0] - 4, class: 'd solid plain' }));
  for (const [i, m] of MARKS.entries()) { svg.add('path', { d: `M${X(m)} ${TUBE[1] + 3}l-5 8h10Z`, class: 'solid plain', style: 'fill:var(--text)' }); svg.add('text', { x: X(m) + 9, y: 297, class: 'strong' }, 'PQ'[i]); }
  const tops = Array.from({ length: 15 }, (_, i) => { const x = -17.5 + i * 2.5; return { x, ring: svg.add('ellipse', { cx: X(x), cy: ROW }), arrow: svg.arrow('bold') }; });
  stage.drawn(() => {
    svg.set(field, { y1: Y(-end), y2: Y(end) }); svg.set(wave, { y1: Y(radio), y2: Y(radio) });
    svg.set(grips[0].halo, { cy: Y(radio) }); svg.set(grips[0].grip, { cy: Y(radio) }); svg.set(grips[1].halo, { cy: Y(end) }); svg.set(grips[1].grip, { cy: Y(end) });
    svg.set(waveName, { y: Y(radio) + (radio > 24 ? 29 : -20) });
    svg.set(fieldName, { y: Y(end) + (end > 24 ? 29 : -20) });
    const meet = end ? radio / end * EDGE : null, on = meet !== null && Math.abs(meet) <= EDGE;
    svg.show(drop, on);
    if (on) svg.set(drop, { d: `M${X(meet)} ${Y(radio)}V${TUBE[0] - 2}` });
    strips.forEach((e, i) => svg.set(e, { style: `fill-opacity:${round(tip((i * 2 + 1) / (R - L) * 2 * EDGE - EDGE), 3)}` }));
    for (const t of tops) {
      const { up, across } = after(beat(t.x) - radio), a = turn * (1 + beat(t.x) / 60) * TAU + 0.35;
      const [dx, dy] = [LONG * across * Math.cos(a), -LONG * up * 0.95 + LONG * across * Math.sin(a) * 0.3];
      svg.set(t.ring, { rx: LONG * 0.45, ry: LONG * 0.14, class: 'f', style: 'fill:none;stroke-opacity:.5' });
      const c = across > 0.5 ? 'd' : 'f';
      svg.set(t.arrow.line, { class: `${c} bold` }); svg.set(t.arrow.head, { class: `${c} bold solid` });
      t.arrow.to(X(t.x), ROW, X(t.x) + dx, ROW + dy, 8);
    }
  });
  stage.numbers(() => { const s = slice(); return `${end ? `field: **${round(end / GAMMA / (EDGE / 100), 1)} mT** more for each meter` : 'the same field everywhere'} | across: **${s > 39 ? 'the whole tube' : s < 0.05 ? 'nothing' : `${s.toFixed(1)} cm`}**`; });
  stage.handle({ at: () => [20, Y(radio)], to: (x, y) => setRadio((MID - y) / K), way: 'upright', axes: [{ label: 'Beat of the radio against the middle, in kHz', min: -38, max: 38, step: 1, get: () => radio, set: setRadio }] });
  stage.handle({ at: () => [338, Y(end)], to: (x, y) => setEnd((MID - y) / K), way: 'upright', axes: [{ label: 'How much faster the tops turn at the right end, in kHz', min: 0, max: 38, step: 1, get: () => end, set: setEnd }] });
  stage.motion((s) => { turn += s * 0.5; stage.draw(); });
  const go = (e, r) => { end = e; radio = r; stage.update(); };
  return {
    checks: { all: () => !stage.held && end <= 1 && clear(-17.5) && clear(17.5), right: () => !stage.held && only(10), left: () => !stage.held && only(-10) },
    solve: { all: () => go(0, 0), right: () => go(32, 16), left: () => go(32, -16) },
  };
});
