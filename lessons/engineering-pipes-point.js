// A pump lifts water from one tank to a higher one. Under it the curve of the pump and that of the pipe: where they cross is what flows.
visual('engineering-pipes-point', (stage) => {
  // Meters and liters a second. The pump gives 30 m at no flow, and less the more flows. The pipe needs the height, and for friction the square of the flow.
  const TOPMOST = 30, PUMP = 0.1, PIPE = 0.05, VALVE = 0.05;
  let high = 10, open = 1, pumps = 1;
  const gives = (q) => TOPMOST - PUMP * (q / pumps) ** 2;
  const factor = () => PIPE + VALVE / open ** 2, needs = (q) => high + factor() * q * q; // the valve open by a part of its way: an invented, simple one
  const flow = () => (open === 0 || high >= TOPMOST ? 0 : Math.sqrt((TOPMOST - high) / (factor() + PUMP / pumps ** 2)));
  const head = () => gives(flow());

  const W = 360, H = 330, LOW = 128, M = 3.3, VX = 196, TX = 306, Y0 = 138;
  const svg = stage.svg(W, H, 'A pump between a low and a high tank, with a valve in the pipe. Below, the head of the pump and the head the pipe needs, against the flow');
  svg.add('path', { d: `M12 ${LOW}H68V${Y0 + 8}H12Z`, class: 'a area plain' });
  svg.add('path', { d: `M12 ${LOW - 14}V${Y0 + 8}H68V${Y0 + 6}M68 ${Y0 - 6}V${LOW - 14}`, class: 'f heavy' });
  const pipe = svg.add('path', { class: 'a', style: 'stroke-width:9;stroke-opacity:.35;stroke-linecap:butt' }), dots = Array.from({ length: 30 }, () => svg.add('circle', { r: 2.3, class: 'a solid plain' }));
  const upper = svg.add('path', { class: 'a area plain' }), tank = svg.add('path', { class: 'f heavy' });
  const wheels = [0, 1].map((i) => { const y = i ? Y0 - 40 : Y0; return { y, by: i ? svg.add('path', { d: `M84 ${Y0}V${y}H140V${Y0}`, class: 'a', style: 'stroke-width:7;stroke-opacity:.35' }) : null, body: svg.add('circle', { cx: 112, cy: y, r: 15, class: 'b solid', style: 'fill:var(--card)' }), blades: svg.add('path', { class: 'b bold' }) }; });
  // The valve: a gate that a finger pushes down into the pipe.
  svg.add('path', { d: `M${VX - 9} ${Y0 - 6}V${Y0 - 24}H${VX + 9}V${Y0 - 6}`, class: 'f bold', style: 'fill:var(--card)' });
  const gate = svg.add('path', { class: 'd', style: 'stroke-width:7;stroke-linecap:butt' }), stem = svg.add('path', { class: 'd bold' }), haloV = svg.add('circle', { cx: VX, r: 14, class: 'd halo' }), gripV = svg.add('circle', { cx: VX, r: 8, class: 'd grip' });
  const halo = svg.add('circle', { cx: TX, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: TX, r: 8, class: 'c grip' });
  const handV = () => Y0 - 34 - open * 64, top = () => LOW - high * M;
  const plot = stage.plot({ svg, x: [0, 16], y: [0, 36], box: [34, 176, 346, 306], xStep: 2, yStep: 10 });
  svg.add('text', { x: 8, y: 166 }, 'head in m');
  svg.add('text', { x: 346, y: 166, class: 'end' }, 'against flow in L/s');
  const give = plot.curve(gives, 'b bold'), need = plot.curve(needs, 'c bold'), cross = plot.inside.add('path', { class: 'dashed' }), dot = plot.over.add('circle', { r: 6, class: 'e dot' });
  let phase = 0;
  function draw() {
    const t = top(), q = flow(), line = `M68 ${Y0}H${TX - 44}V${t + 16}H${TX - 28}`;
    svg.set(pipe, { d: line });
    svg.set(upper, { d: `M${TX - 28} ${t}H${TX + 28}V${t + 24}H${TX - 28}Z` });
    svg.set(tank, { d: `M${TX - 28} ${t - 12}V${t + 10}M${TX - 28} ${t + 22}V${t + 24}H${TX + 28}V${t - 12}` });
    const a = TX - 44 - 68, b = Y0 - t - 16, l = a + Math.abs(b) + 16;
    dots.forEach((e, k) => { const s = (k + phase) * 13; svg.show(e, s < l && Math.abs(s + 68 - 112) > 16); svg.set(e, { cx: s < a ? 68 + s : s < a + b ? TX - 44 : TX - 44 + s - a - b, cy: s < a ? Y0 : s < a + b ? Y0 - s + a : t + 16 }); });
    wheels.forEach((w, i) => {
      for (const e of [w.by, w.body, w.blades]) if (e) svg.show(e, i < pumps);
      svg.set(w.blades, { d: [0, 1, 2, 3].map((n) => { const g = n * TAU / 4 + phase * TAU / 4, c = (r, u) => `${round(112 + r * Math.cos(u), 1)} ${round(w.y + r * Math.sin(u), 1)}`; return `M${c(3, g)}Q${c(8, g - 0.1)} ${c(12, g - 0.7)}`; }).join('') });
    });
    svg.set(gate, { d: `M${VX} ${Y0 - 5 - open * 12}V${Y0 - 5 + 10 * (1 - open) - open * 4}` });
    svg.set(stem, { d: `M${VX} ${Y0 - 6 - open * 12}V${handV()}` });
    for (const e of [haloV, gripV]) svg.set(e, { cy: handV() });
    for (const e of [halo, grip]) svg.set(e, { cy: t });
    give.redo(gives);
    need.redo(open ? needs : () => NaN);
    if (!open) need.redo((x) => (x < 0.101 ? high + x * 5000 : NaN));
    svg.set(dot, { cx: plot.X(q), cy: plot.Y(high >= TOPMOST ? TOPMOST : head()) });
    svg.set(cross, { d: `M${plot.X(q)} ${plot.Y(0)}V${plot.Y(head())}H${plot.X(0)}` });
  }
  stage.motion((s) => { if (flow() > 0) phase = (phase + s * flow() * 0.28) % 1; else phase = 0; draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `Flow ${is(flow(), 1)} L/s | [b:head of the pump] ${is(head(), 1)} m | [c:height] = ${say(high)} m`);
  const shut = (v) => { open = limit(snap(v, 0.01), 0, 1); if (open > 0 && open < 0.06) open = 0; }, lift = (m) => { high = limit(snap(m, 1), 5, 34); };
  stage.handle({ at: () => [VX, handV()], way: 'upright', to: (x, y) => shut((Y0 - 34 - y) / 64), axes: [{ label: 'The valve, from shut to open', min: 0, max: 1, step: 0.01, get: () => open, set: (v) => { shut(v > open && open === 0 ? Math.max(v, 0.06) : v); }, say: (v) => `${say(v * 100, 0)}% open` }] });
  stage.handle({ at: () => [TX, top()], way: 'upright', to: (x, y) => lift((LOW - y) / M), axes: [{ label: 'Height of the upper water above the lower', min: 5, max: 34, step: 1, get: () => high, set: lift, say: (m) => `${say(m)} meters` }] });
  stage.choice({ label: 'Pumps', options: ['One pump', 'Two side by side'], get: () => pumps - 1, set: (i) => { pumps = i + 1; } });
  const go = (h, o, n) => () => { high = h; open = o; pumps = n; stage.update(); };
  return {
    checks: {
      half: () => !stage.held && pumps === 1 && high === 10 && Math.abs(flow() - 5) < 0.4,
      none: () => !stage.held && pumps === 1 && open === 1 && high >= TOPMOST,
      two: () => !stage.held && pumps === 2 && open === 1 && high === 10,
    },
    solve: { half: go(10, 0.28, 1), none: go(30, 1, 1), two: go(10, 1, 2) },
  };
});
