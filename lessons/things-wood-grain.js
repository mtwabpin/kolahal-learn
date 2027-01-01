// A stick cut from a plank at an angle to its grain, laid on two supports and loaded. What it carries follows Hankinson's formula with the strength
// across at 4.5% of that along the grain, which fits the bending tests in the Wood Handbook (slope 1 in 10: 81%, 1 in 5: 55%). A straight stick carries 100 kg.
visual('things-wood-grain', (stage) => {
  const ACROSS = 0.045, MOST = 120;
  let angle = 30, load = 0, broke = 0;
  const part = (deg) => { const s = Math.sin(deg * Math.PI / 180) ** 2; return ACROSS / (s + ACROSS * (1 - s)); }, holds = () => 100 * part(angle);
  const W = 360, H = 318, PX = 104, PY = 92, R = 64, svg = stage.svg(W, H, 'A plank with its grain and a stick marked on it, and the stick on two supports with a weight on it');
  svg.add('rect', { x: 10, y: 10, width: 188, height: 164, rx: 4, style: 'fill:var(--card);stroke:none' }); svg.add('rect', { x: 10, y: 10, width: 188, height: 164, rx: 4, class: 'b area bold' });
  for (let i = 0; i < 13; i++) { const y = 20 + i * 12; svg.add('path', { d: `M12 ${y}C60 ${y + Math.sin(i * 2.1) * 4} 140 ${y - Math.sin(i * 1.7) * 4} 196 ${y}`, class: 'b', style: 'stroke-opacity:.6' }); }
  const stick = svg.add('path', { class: 'd area heavy' }), h1 = [svg.add('circle', { r: 15, class: 'd halo' }), svg.add('circle', { r: 9, class: 'd grip' })];
  svg.add('text', { x: 280, y: 32, class: 'middle' }, 'angle to the grain'); const deg = svg.add('text', { x: 280, y: 54, class: 'd middle strong' }), says = svg.add('text', { x: 280, y: 100, class: 'middle strong' }), says2 = svg.add('text', { x: 280, y: 120, class: 'middle' });
  // The test.
  const SL = 40, SR = 320, SY = 226, HALF = 9, MID = 180, id = `grain${Stage.count = (Stage.count ?? 0) + 1}`;
  for (const x of [SL + 12, SR - 12]) svg.add('path', { d: `M${x} ${SY + HALF + 2}L${x - 12} ${SY + 42}H${x + 12}Z`, class: 'f area bold' });
  const clip = svg.add('clipPath', { id }), cutter = svg.add('path', {}); clip.append(cutter);
  const back = svg.add('path', { style: 'fill:var(--card);stroke:none' }), beam = svg.add('path', { class: 'b area bold' }), fibers = svg.add('path', { class: 'b', 'clip-path': `url(#${id})`, style: 'stroke-opacity:.8' });
  const weight = svg.group(); weight.add('path', { d: 'M-26 0H26L20 -30H-20Z', class: 'c solid', style: 'stroke:var(--card)' }); const kg = weight.add('text', { y: -10, class: 'middle on' });
  const T0 = 84, T1 = 338, TY = 296, X = (v) => T0 + v / MOST * (T1 - T0);
  svg.add('text', { x: 12, y: TY + 5 }, 'weight'); svg.add('path', { d: `M${T0} ${TY}H${T1}`, class: 'f heavy' }); const gone = svg.add('path', { class: 'c heavy' }), h2 = [svg.add('circle', { cy: TY, r: 15, class: 'c halo' }), svg.add('circle', { cy: TY, r: 9, class: 'c grip' })];
  function draw() {
    const a = angle * Math.PI / 180, [c, s] = [Math.cos(a), Math.sin(a)], at = (u, v) => `${round(PX + u * c + v * s, 1)} ${round(PY - u * s + v * c, 1)}`;
    svg.set(stick, { d: `M${at(-R - 8, -8)}L${at(R + 8, -8)}L${at(R + 8, 8)}L${at(-R - 8, 8)}Z` }); for (const e of h1) svg.set(e, { cx: PX + R * c, cy: PY - R * s });
    svg.set(deg, {}, `${angle}°`);
    // The beam: bent by the load, or in two halves, split along the grain.
    const sag = broke ? 0 : 16 * load / 100 / Math.max(0.35, part(angle) ** 0.5), y = (x) => SY + sag * (1 - ((x - MID) / 128) ** 2), run = Math.min(70, 2 * HALF / Math.max(0.12, Math.tan(Math.max(a, 0.02)))), drop = broke ? 17 : 0;
    const yy = (x) => (broke ? SY + drop * (1 - Math.abs(x - MID) / 128) : y(x)), pts = (from, to, off) => Array.from({ length: 15 }, (_, i) => from + (to - from) * i / 14).map((x) => `${round(x, 1)} ${round(yy(x) + off, 1)}`);
    let d, f = '';
    if (!broke) d = `M${[...pts(SL, SR, -HALF), ...pts(SR, SL, HALF)].join('L')}Z`;
    else { const k = run / 2; d = `M${[...pts(SL, MID + k - 3, -HALF), ...pts(MID - k - 3, SL, HALF)].join('L')}ZM${[...pts(MID + k + 3, SR, -HALF), ...pts(SR, MID - k + 3, HALF)].join('L')}Z`; }
    svg.set(beam, { d }); svg.set(back, { d }); svg.set(cutter, { d });
    for (let i = -14; i < 60; i++) { if (a < 0.02) { if (i >= 0 && i < 3) f += `M${pts(SL, SR, -HALF + 4.5 * (i + 1)).join('L')}`; continue; } const gap = 5 / Math.sin(a), len = 2 * HALF / Math.tan(a), x = SL + i * gap; if (x > SR || x + len < SL) continue; f += `M${round(x, 1)} ${round(yy(limit(x, SL, SR)) + HALF, 1)}L${round(x + len, 1)} ${round(yy(limit(x + len, SL, SR)) - HALF, 1)}`; }
    svg.set(fibers, { d: f });
    svg.set(weight.root, { transform: `translate(${MID} ${round(yy(MID) - HALF - 1, 1)})` }); svg.show(weight, load > 0 && !broke); svg.set(kg, {}, `${load} kg`);
    svg.set(says, {}, broke ? 'broken' : load ? 'it holds' : 'no weight yet'); svg.set(says2, {}, broke ? `at ${broke} kg` : load ? `${load} kg` : 'push the weight');
    svg.set(gone, { d: `M${T0} ${TY}H${round(X(load), 1)}` }); for (const e of h2) svg.set(e, { cx: X(load) });
  }
  stage.drawn(draw);
  stage.numbers(() => `Grain: [d:${angle}°] to the stick | Weight: [c:${load} kg] | ${broke ? `**Broke at ${broke} kg**` : 'In one piece'}`);
  const fresh = () => { load = 0; broke = 0; }, setA = (v) => { const to = limit(Math.round(v), 0, 90); if (to !== angle) { angle = to; fresh(); } };
  const setL = (v) => { const to = limit(Math.round(v), 0, MOST); if (!broke && to > holds()) { broke = Math.max(1, Math.round(holds())); } load = to; };
  stage.handle({ at: () => { const a = angle * Math.PI / 180; return [PX + R * Math.cos(a), PY - R * Math.sin(a)]; }, to: (x, y) => setA(Math.atan2(PY - y, Math.max(x - PX, 0)) * 180 / Math.PI), axes: [{ label: 'Angle of the stick to the grain', min: 0, max: 90, step: 1, get: () => angle, set: setA, say: (v) => `${v}°` }] });
  stage.handle({ at: () => [X(load), TY], way: 'sideways', to: (x) => setL((x - T0) / (T1 - T0) * MOST), axes: [{ label: 'Weight on the stick', min: 0, max: MOST, step: 2, get: () => load, set: setL, say: (v) => `${v} kg, ${broke ? 'broken' : 'it holds'}` }] });
  stage.buttons([['New stick', fresh]]);
  const go = (a, w) => () => { angle = a; fresh(); setL(w); stage.update(); };
  return {
    checks: { along: () => !stage.held && angle <= 3 && load >= 80 && !broke, across: () => !stage.held && angle >= 85 && broke > 0, slant: () => !stage.held && angle >= 10 && angle <= 15 && broke > 0 },
    solve: { along: go(0, 88), across: go(90, 20), slant: go(12, 70) },
    film: { along: async (f) => { await f.set(0, 0); await f.set(1, 88); await f.wait(0.4); }, across: async (f) => { await f.set(0, 90); await f.set(1, 20); await f.wait(0.5); }, slant: async (f) => { await f.set(0, 12); await f.set(1, 70); await f.wait(0.5); } },
  };
});
