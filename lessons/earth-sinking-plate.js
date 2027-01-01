// Sea floor that goes down under the land, from above and cut open. The finger tilts the sinking plate. Volcanoes stand where its upper side is 100 km deep, and
// the earthquakes that were measured hang in the ground on a slant: put the plate there, and it is found.
visual('earth-sinking-plate', (stage) => {
  const W = 360, H = 300, TRENCH = 74, TOP = 112, KM = 0.4, MAP = [8, 84], THICK = 80 * KM, BEND = 80 * KM, LONG = 440 * KM, TRUE = 45; // a unit is 2.5 km
  let dip = 33; // degrees

  // ---- The numbers ----
  /** The upper side of the sinking plate, [s] units along it from the trench: it bends on a circle, then goes on straight. */
  function along(s, tilt = dip) {
    const t = tilt * TAU / 360, a = limit(s / BEND, 0, t), on = Math.max(0, s - BEND * t);
    return { x: TRENCH + Math.min(s, 0) + BEND * Math.sin(a) + on * Math.cos(t), y: TOP + BEND * (1 - Math.cos(a)) + on * Math.sin(t), nx: -Math.sin(a), ny: Math.cos(a) };
  }
  /** Where its upper side is [km] deep, in units along it. */
  function deep(km, tilt = dip) { let a = 0, b = 2000; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (along(m, tilt).y - TOP < km * KM) a = m; else b = m; } return (a + b) / 2; }
  const row = (tilt = dip) => (along(deep(100, tilt), tilt).x - TRENCH) / KM; // km from the trench to the volcanoes
  let seed = 5;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const quakes = Array.from({ length: 46 }, () => {
    const s = (8 + 420 * random() ** 1.25) * KM, p = along(s, TRUE), in_ = (2 + 22 * random()) * KM;
    return { x: p.x + p.nx * in_, y: p.y + p.ny * in_, v: MAP[0] + 8 + random() * (MAP[1] - MAP[0] - 16) };
  });

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A coast from above, and the ground below it cut open: sea floor sinks under the land. Its slope can be changed');
  const clip = svg.add('clipPath', { id: 'earth-sink-clip' });
  clip.append(svg.add('rect', { y: MAP[0], width: W, height: MAP[1] - MAP[0], rx: 8 }));
  const clip2 = svg.add('clipPath', { id: 'earth-sink-clip2' });
  clip2.append(svg.add('rect', { y: 0, width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-sink-clip)' }), cut = svg.group({ 'clip-path': 'url(#earth-sink-clip2)' });
  const curve = (v) => 7 * Math.sin((v - 8) / 76 * Math.PI) - 4; // the trench and all that goes with it is a little bent
  const down = (x) => { let d = ''; for (let v = MAP[0] - 2; v <= MAP[1] + 2; v += 5) d += `${d ? 'L' : 'M'}${round(x + curve(v), 1)} ${v}`; return d; };
  map.add('rect', { y: MAP[0], width: W, height: 80, class: 'a area plain', style: 'fill-opacity:.3' });
  map.add('path', { d: `${down(TRENCH + 30)}H${W}V0Z`, style: 'fill:color-mix(in srgb, var(--good) 24%, var(--card));stroke:var(--good)' });
  map.add('path', { d: down(TRENCH), class: 'a', style: 'stroke-width:5' });
  const dots = quakes.map((q) => map.add('circle', { cx: q.x + curve(q.v), cy: q.v, r: 3 })), peaks = [0, 1, 2, 3].map(() => map.add('path', { style: 'fill:var(--bad);stroke:var(--card);stroke-width:1.5' }));
  svg.add('text', { x: 8, y: 24, class: 'a' }, 'sea');
  svg.add('text', { x: W - 8, y: 24, class: 'd end' }, 'land');
  svg.add('text', { x: TRENCH - 8, y: 76, class: 'a end' }, 'trench');

  cut.add('rect', { y: TOP, width: W, height: H - TOP, class: 'c area plain', style: 'fill-opacity:.14' });
  const land = cut.add('path', { class: 'd area', style: 'fill-opacity:.3' }), water = cut.add('path', { class: 'a area plain', style: 'fill-opacity:.5' }), card = cut.add('path', { style: 'fill:var(--card);stroke:none' }), plate = cut.add('path', { class: 'e area', style: 'fill-opacity:.4' }), skin = cut.add('path', { class: 'e heavy' });
  for (const km of [100, 200, 300, 400]) { cut.add('line', { x1: 0, x2: W, y1: TOP + km * KM, y2: TOP + km * KM, class: 'grid' }); svg.add('text', { x: W - 6, y: TOP + km * KM - 4, class: 'end' }, `${km} km`); }
  const hot = cut.group(), cone = cut.add('path', { class: 'c area', style: 'fill-opacity:.6' });
  const inside = quakes.map((q) => cut.add('circle', { cx: q.x, cy: q.y, r: 3 }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const HOLD = 265 * KM, hold = () => { const p = along(HOLD); return [p.x + p.nx * THICK / 2, p.y + p.ny * THICK / 2]; };
  quakes.forEach((q, i) => { const km = (q.y - TOP) / KM, c = km < 100 ? 'warn' : 'info'; for (const e of [dots[i], inside[i]]) svg.set(e, { style: `fill:var(--${c});stroke:var(--card);stroke-width:1` }); });
  const line = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

  function draw() {
    const s = [-TRENCH - 4, ...Array.from({ length: 24 }, (_, i) => LONG * i / 23)].map((v) => along(v)), upper = s.map((p) => [p.x, p.y]), lower = s.map((p) => [p.x + p.nx * THICK, p.y + p.ny * THICK]).reverse();
    const d = `${line([...upper, ...lower])}Z`;
    for (const e of [card, plate]) svg.set(e, { d });
    svg.set(skin, { d: line(upper) });
    // The land's plate rests on the sinking one, and is 90 km thick.
    const foot = upper.slice(1).filter(([, y]) => y <= TOP + 90 * KM), edge = along(deep(90));
    svg.set(land, { d: `${line([[TRENCH, TOP], ...foot, [edge.x, TOP + 90 * KM]])}H${W}V${TOP - 4}H${TRENCH + 30}Z` });
    svg.set(water, { d: `M0 ${TOP - 4}H${TRENCH + 30}L${TRENCH} ${TOP + 1}H0Z` });
    const m = along(deep(100)), x = m.x;
    hot.clear();
    for (let k = 0; k < 6; k++) hot.add('circle', { cx: x, cy: m.y - 5 - k * (m.y - TOP - 6) / 5.6, r: 2.6, class: 'c solid plain' });
    svg.set(cone, { d: `M${x - 13} ${TOP - 4}L${x - 3} ${TOP - 20}H${x + 3}L${x + 13} ${TOP - 4}Z` });
    peaks.forEach((e, i) => { const v = 20 + i * 18, px = x + curve(v); svg.set(e, { d: `M${px - 8} ${v + 6}L${px} ${v - 8}L${px + 8} ${v + 6}Z` }); });
    const [gx, gy] = hold();
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  }
  stage.drawn(draw);
  stage.numbers(() => `Trench to volcanoes: **${say(row(), 0)} km** | slope of the plate: ${dip}°`);
  const put = (v) => { dip = limit(Math.round(v), 25, 70); };
  stage.handle({
    at: hold,
    to: (x, y) => { let best = [1e9, dip]; for (let t = 25; t <= 70; t++) { const p = along(HOLD, t), a = Math.hypot(p.x + p.nx * THICK / 2 - x, p.y + p.ny * THICK / 2 - y); if (a < best[0]) best = [a, t]; } put(best[1]); },
    axes: [{ label: 'How steeply the plate sinks', min: 25, max: 70, step: 1, get: () => dip, set: put, say: (v) => `${v} degrees, volcanoes ${say(row(v), 0)} km from the trench` }],
  });
  const set = (v) => () => { put(v); stage.update(); };
  return {
    checks: { far: () => row() >= 220, near: () => row() <= 105, fit: () => !stage.held && Math.abs(dip - TRUE) <= 2 },
    solve: { far: set(25), near: set(64), fit: set(TRUE) },
  };
});
