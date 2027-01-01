// A tank, 100 m of steel pipe, and what comes out. A finger lifts the tank or widens the pipe, and the glass tubes show how the height is used up on the way.
visual('engineering-pipes-tower', (stage) => {
  const L = 100, G = 9.81, NU = 1e-6, ROUGH = 0.05; // m, m/s², m²/s, and the height of the steel's roughness in mm
  let high = 2, wide = 50; // m, mm
  /** Colebrook's equation for the friction factor of turbulent flow, solved by putting the result in again. */
  function friction(re, rel) { let q = 6; for (let i = 0; i < 40; i++) q = -2 * Math.log10(rel / 3.7 + 2.51 * q / re); return 1 / (q * q); }
  /** The tank's height is used up by friction and by the speed at the outlet: h = (f L/D + 1) v²/2g. */
  function find() {
    const d = wide / 1000;
    let v = 1, f = 0.02;
    for (let i = 0; i < 60; i++) { f = friction(v * d / NU, ROUGH / wide); v = Math.sqrt(2 * G * high / (f * L / d + 1)); }
    return { v, f, flow: v * Math.PI * d * d / 4 * 1000, speed: v * v / 2 / G };
  }
  let now = find();

  const W = 360, H = 284, FLOOR = 244, M = 17, Y = (m) => FLOOR - m * M, FROM = 74, TO = 336, CX = 276, CY = 80, MM = 1.2;
  const svg = stage.svg(W, H, 'A raised tank feeds a long level pipe with four glass tubes on it. At the top right the cross section of the pipe');
  const legs = svg.add('path', { class: 'f' }), water = svg.add('path', { class: 'a area plain' }), tank = svg.add('path', { class: 'f heavy' });
  const pipe = svg.add('path', { class: 'a', style: 'stroke-opacity:.35;stroke-linecap:butt' }), walls = svg.add('path', { class: 'f bold' });
  const TUBES = [0.1, 0.35, 0.6, 0.85].map((k) => ({ k, x: FROM + (TO - FROM) * k })), columns = TUBES.map(() => svg.add('path', { class: 'c', style: 'stroke-width:7;stroke-opacity:.45;stroke-linecap:butt' })), glass = svg.add('path', { class: 'f' });
  const line = svg.add('path', { class: 'c bold dashed' }), jet = svg.add('path', { class: 'a heavy' }), total = svg.add('path', { class: 'grid' });
  const dots = Array.from({ length: 14 }, () => svg.add('circle', { r: 2.5, class: 'a solid plain' }));
  const halo = svg.add('circle', { cx: 42, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: 42, r: 8, class: 'e grip' });
  const ring = svg.add('circle', { cx: CX, cy: CY, class: 'd area heavy' }), haloD = svg.add('circle', { cy: CY, r: 14, class: 'd halo' }), gripD = svg.add('circle', { cy: CY, r: 8, class: 'd grip' });
  svg.add('text', { x: CX - 8, y: CY + 5, class: 'd middle strong' }, 'D');
  svg.add('text', { x: CX, y: 12, class: 'd middle' }, 'the pipe, cut across');
  svg.add('text', { x: (FROM + TO) / 2, y: FLOOR + 30, class: 'middle' }, '100 m of pipe');
  let phase = 0;
  function draw() {
    const top = Y(high), h = wide * 0.13, axis = FLOOR;
    svg.set(legs, { d: `M22 ${top + 22}V${FLOOR + 8}M62 ${top + 22}V${FLOOR + 8}M4 ${FLOOR + 8}H70` });
    svg.show(legs, top + 22 < FLOOR);
    svg.set(tank, { d: `M12 ${top - 12}V${top + 22}H72V${top - 12}` });
    svg.set(water, { d: `M12 ${top}H72V${top + 22}H12Z` });
    svg.set(pipe, { d: `M42 ${top + 22}V${axis}H${TO}`, 'stroke-width': round(h * 2, 1), style: `stroke-opacity:.35;stroke-linecap:butt;stroke-width:${round(h * 2, 1)}` });
    svg.set(walls, { d: `M${42 + h} ${top + 22}V${axis - h}H${TO}M${42 - h} ${top + 22}V${axis + h}H${TO}` });
    const level = (k) => high - now.speed - (high - now.speed) * k; // what a glass tube shows, above the pipe's middle
    TUBES.forEach((t, i) => svg.set(columns[i], { d: `M${t.x} ${axis - h}V${round(Math.min(Y(level(t.k)), axis - h), 1)}` }));
    svg.set(glass, { d: TUBES.map((t) => { const up = Math.min(Y(level(t.k)) - 12, axis - h - 12); return `M${t.x - 4.5} ${axis - h}V${round(up, 1)}M${t.x + 4.5} ${axis - h}V${round(up, 1)}`; }).join('') });
    svg.set(line, { d: `M${FROM} ${round(Y(level(0)), 1)}L${TO} ${axis}` });
    svg.set(total, { d: `M72 ${top}H${CX - 60}` });
    const far = Math.min(20, 6 + now.v * 6);
    svg.set(jet, { d: `M${TO} ${axis}q${far * 0.7} 1 ${far} 22`, style: `stroke-width:${round(h * 1.5, 1)};stroke-opacity:.5` });
    dots.forEach((dot, k) => { const x = FROM + (k + phase) * 19; svg.show(dot, x < TO); svg.set(dot, { cx: x, cy: axis }); });
    for (const e of [halo, grip]) svg.set(e, { cy: top });
    svg.set(ring, { r: wide * MM / 2 });
    for (const e of [haloD, gripD]) svg.set(e, { cx: CX + wide * MM / 2 });
  }
  stage.motion((s) => { phase = (phase + s * now.v * 1.1) % 1; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `[e:h] = ${say(high)} m | [d:D] = ${wide} mm | [a:v] ≈ ${say(now.v)} m/s | **[a:Q] ≈ ${say(now.flow, 1)} L/s**`);
  const lift = (m) => { high = limit(snap(m, 0.1), 2, 10); now = find(); }, widen = (mm) => { wide = limit(Math.round(mm / 5) * 5, 40, 100); now = find(); };
  stage.handle({ at: () => [42, Y(high)], way: 'upright', to: (x, y) => lift((FLOOR - y) / M), axes: [{ label: 'Height of the water in the tank above the pipe', min: 2, max: 10, step: 0.1, get: () => high, set: lift, say: (m) => `${say(m)} meters` }] });
  stage.handle({ at: () => [CX + wide * MM / 2, CY], way: 'sideways', to: (x) => widen((x - CX) * 2 / MM), axes: [{ label: 'Inner diameter of the pipe', min: 40, max: 100, step: 5, get: () => wide, set: widen, say: (mm) => `${mm} millimeters` }] });
  const go = (h, d) => () => { lift(h); widen(d); stage.update(); }, twice = () => Math.abs(now.flow - 3.5) < 0.13;
  return {
    checks: {
      lift: () => !stage.held && wide === 50 && twice(),
      widen: () => !stage.held && Math.abs(high - 2) < 0.06 && wide > 50 && twice(),
      double: () => !stage.held && Math.abs(high - 2) < 0.06 && wide === 100,
    },
    solve: { lift: go(7.4, 50), widen: go(2, 65), double: go(2, 100) },
  };
});
