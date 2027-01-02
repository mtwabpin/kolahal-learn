// A sheet, bent around a round edge. While the finger pushes it is where the finger is, and when it lets go it springs back.
visual('engineering-parts-bend', (stage) => {
  // Lengths in mm, 2 units each: a sheet of 3 mm. Strengths and stiffness in MPa, chosen values that are usual for such metals.
  const T = 3, K = 2, X0 = 118, LOW = 232, LONG = 98, METALS = [['Soft steel', 250, 210000], ['Hard aluminum', 275, 69000]];
  let metal = 0, radius = 20, peak = 0, now = 0;
  const rad = (v) => v * TAU / 360;
  /** What is left of a bend to the angle v: the elastic part of the bending goes back, and the middle of the sheet keeps its length. */
  function rest(v) {
    const [, Y, E] = METALS[metal], x = radius * Y / E / T, after = radius / (1 - 3 * x + 4 * x ** 3);
    return v * (radius + T / 2) / (after + T / 2);
  }
  const shown = () => (stage.held ? Math.max(now, rest(peak)) : rest(peak));
  const outside = () => T / 2 / (radius + T / 2);
  /** The sheet bent to the angle v: the place at the distance s behind the start of the bend, and h above the lower face. */
  function spot(s, h, v) {
    const a = rad(v), m = radius + T / 2, arc = m * a, b = Math.min(s, arc) / m, far = Math.max(0, s - arc), q = radius + T - h;
    return [X0 + K * (q * Math.sin(b) + far * Math.cos(b)), LOW - K * (radius + T - q * Math.cos(b) + far * Math.sin(b))];
  }
  const face = (h, v, from = 0) => { const out = []; for (let k = 0; k <= 40; k++) out.push(spot(from + (LONG - from) * k / 40, h, v)); return out; };
  const join = (list) => list.map(([x, y]) => `${round(x, 1)} ${round(y, 1)}`).join('L');

  const svg = stage.svg(360, 270, 'A sheet of metal from the side, clamped at the left and bent up around a round edge');
  svg.add('rect', { x: 14, y: LOW, width: 104, height: 26, class: 'f solid plain', style: 'fill-opacity:.4' });
  const block = svg.add('path', { class: 'f', style: 'fill:var(--c);fill-opacity:.25' }), goal = svg.add('path', { class: 'd dashed bold' }), was = svg.add('path', { class: 'f dashed' });
  const sheet = svg.add('path', { class: 'a', style: 'fill:var(--c);fill-opacity:.35' }), outer = svg.add('path', { class: 'c heavy' }), inner = svg.add('path', { class: 'a heavy' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), says = svg.add('text', { x: 62, class: 'strong middle' });
  function draw() {
    const v = shown(), q = radius * K, top = LOW - T * K;
    svg.set(block, { d: `M14 ${top}H${X0}A${q} ${q} 0 0 0 ${X0 + q} ${top - q}H${X0 - 60}V${top - q - 12}H14Z` });
    svg.set(sheet, { d: `M14 ${LOW}L${join(face(0, v))}L${join(face(T, v).reverse())}L14 ${top}Z` });
    const arc = (h) => { const out = []; for (let k = 0; k <= 20; k++) out.push(spot((radius + T / 2) * rad(v) * k / 20, h, v)); return `M${join(out)}`; };
    for (const e of [outer, inner]) svg.show(e, v > 1);
    svg.set(outer, { d: arc(0) }); svg.set(inner, { d: arc(T) });
    svg.show(was, !stage.held && peak > 0);
    svg.set(was, { d: `M${join(face(T / 2, peak))}` });
    const gx = X0 + (radius + T) * K;
    svg.set(goal, { d: `M${gx + 5} ${LOW - 6}V${LOW - 190}` });
    const end = spot(LONG, T / 2, v);
    for (const e of [halo, grip]) svg.set(e, { cx: end[0], cy: end[1] });
    svg.set(says, { y: 30 }, is(v, 0).replace('= ', '').replace('≈ ', '') + '°');
  }
  stage.drawn(draw);
  stage.numbers(() => `Pushed to ${Math.round(peak)}° | rests at ${is(rest(peak), 1).replace('= ', '')}° | [c:outside] ${is(peak ? 100 * outside() : 0, 0)}% longer`);
  const push = (v) => { now = limit(Math.round(v), 0, 130); peak = Math.max(peak, now); };
  stage.handle({
    at: () => spot(LONG, T / 2, shown()),
    to: (x, y) => { let best = 0, near = 1e9; for (let v = 0; v <= 130; v++) { const p = spot(LONG, T / 2, v), l = Math.hypot(p[0] - x, p[1] - y); if (l < near) [best, near] = [v, l]; } push(best); },
    axes: [{ label: 'Push the sheet to', min: 0, max: 130, step: 1, get: () => peak, set: push, say: (v) => `${v}°, rests at ${round(rest(v), 1)}°` }],
  });
  const flat = () => { peak = now = 0; };
  stage.choice({ label: 'Metal', options: METALS.map((m) => m[0]), get: () => metal, set: (i) => { metal = i; flat(); } });
  stage.slider({ label: 'Radius of the edge', min: 6, max: 30, step: 1, get: () => radius, set: (v) => { radius = v; flat(); }, say: (v) => `${v} mm` });
  stage.buttons([['New sheet', flat]]);
  const good = () => Math.abs(rest(peak) - 90) <= 1;
  const need = () => { for (let v = 90; v < 130; v++) if (rest(v) >= 89.6) return v; return 130; };
  const fill = (m, v) => () => { metal = m; radius = 20; flat(); push(v ?? need()); stage.update(); };
  return {
    checks: { back: () => !stage.held && peak >= 85 && rest(peak) < peak - 0.2, over: () => !stage.held && metal === 0 && good(), hard: () => !stage.held && metal === 1 && good() },
    solve: { back: fill(0, 88), over: fill(0), hard: fill(1) },
    film: {
      back: async (f) => { await f.set(0, 88); await f.wait(0.6); }, over: async (f) => { await f.set(0, need()); await f.wait(0.6); },
      hard: async (f) => { await f.set(1, 1); await f.set(0, need()); await f.wait(0.6); },
    },
  };
});
