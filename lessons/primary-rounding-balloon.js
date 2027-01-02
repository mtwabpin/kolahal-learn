// The nearest ten and the nearest hundred of one number: a balloon beside a long scale with hundreds, and through a magnifying glass the tens around it.
visual('primary-rounding-balloon', (stage) => {
  const LOW = 200, HIGH = 500, TOP = 26, FOOT = 290, SX = 52, ZX = 258, ZY = 158, ZOOM = 4.6, R = 24;
  let high = 260;
  const Y = (v) => FOOT - (v - LOW) / (HIGH - LOW) * (FOOT - TOP), to = (step) => Math.floor(high / step + 0.5) * step;
  const svg = stage.svg(360, 316, 'A balloon beside a scale from 200 to 500 meters, and a round glass that shows the tens near the balloon');
  svg.add('path', { d: `M${SX} ${TOP - 6}V${FOOT + 6}`, class: 'axis' });
  for (let v = LOW; v <= HIGH; v += 10) svg.add('path', { d: `M${SX} ${Y(v)}h${v % 100 ? (v % 50 ? 5 : 9) : 14}`, class: 'axis' });
  const hundreds = [200, 300, 400, 500].map((v) => ({ v, glow: svg.add('rect', { x: 4, y: Y(v) - 15, width: 42, height: 30, rx: 9, class: 'b area bold' }), t: svg.add('text', { x: 25, y: Y(v) + 6, class: 'middle strong', style: 'font-size:17px' }, String(v)) }));
  const H = R * ZOOM, id = `glass${Stage.count = (Stage.count ?? 0) + 1}`, beam = svg.add('path', { class: 'a area plain' });
  svg.add('rect', { x: ZX - 72, y: ZY - H, width: 168, height: 2 * H, rx: 20, style: 'fill:var(--card);stroke:none' });
  svg.add('clipPath', { id }).append(svg.add('rect', { x: ZX - 72, y: ZY - H, width: 168, height: 2 * H, rx: 20 }));
  const glass = svg.group({ 'clip-path': `url(#${id})` });
  svg.add('rect', { x: ZX - 72, y: ZY - H, width: 168, height: 2 * H, rx: 20, class: 'f heavy' });
  const balloon = svg.group();
  balloon.add('path', { d: 'M-7 22L-5 32M7 22L5 32', class: 'f' }); balloon.add('rect', { x: -7, y: 31, width: 14, height: 10, rx: 2, style: 'fill:#8a6142;stroke:none' });
  balloon.add('path', { d: 'M-8 24C-26 8 -25 -24 0 -24C25 -24 26 8 8 24Z', style: 'fill:var(--accent);stroke:none' }); balloon.add('path', { d: 'M-3 24C-12 6 -11 -18 0 -24C11 -18 12 6 3 24Z', style: 'fill:var(--card);fill-opacity:.35;stroke:none' });
  const wire = svg.add('path', { class: 'e dashed' }); const grips = svg.group(); grips.add('circle', { r: 15, class: 'e halo' }); grips.add('circle', { r: 9, class: 'e grip' });
  stage.drawn(() => {
    const y = Y(high), ten = to(10), hundred = to(100), YZ = (v) => ZY - (v - high) * ZOOM;
    svg.set(balloon.root, { transform: `translate(116 ${round(y, 1)})` }); svg.set(grips.root, { transform: `translate(116 ${round(y, 1)})` }); svg.set(wire, { d: `M${SX} ${y}H92` });
    svg.set(beam, { d: `M${SX} ${Y(high + R)}L${ZX - 72} ${ZY - H}V${ZY + H}L${SX} ${Y(high - R)}Z`, style: 'fill-opacity:.1' });
    for (const h of hundreds) svg.show(h.glow, h.v === hundred);
    glass.clear();
    glass.add('path', { d: `M${ZX - 20} ${ZY - H}V${ZY + H}`, class: 'axis' });
    for (let v = high - R; v <= high + R; v++) {
      glass.add('path', { d: `M${ZX - 20} ${YZ(v)}h${v % 10 ? (v % 5 ? 7 : 12) : 18}`, class: 'axis' });
      if (v % 10 === 0) {
        if (v === ten) glass.add('rect', { x: ZX + 4, y: YZ(v) - 15, width: 46, height: 30, rx: 9, class: 'a area bold' });
        if (Math.abs(v - high) <= R - 4) glass.add('text', { x: ZX + 27, y: YZ(v) + 6, class: 'middle strong', style: 'font-size:17px' }, String(v));
      }
    }
    glass.add('path', { d: `M${ZX - 64} ${ZY}H${ZX - 20}`, class: 'e heavy' }); glass.add('path', { d: `M${ZX - 20} ${ZY}l-12 -7v14z`, class: 'e solid' });
  });
  stage.numbers(() => `Height: **${high} m** | Nearest ten: [a:${to(10)}] | Nearest hundred: [b:${to(100)}]`);
  const set = (v) => { high = limit(Math.round(v), LOW, HIGH); };
  stage.handle({ at: () => [116, Y(high)], way: 'upright', to: (x, y) => set(LOW + (FOOT - y) / (FOOT - TOP) * (HIGH - LOW)), axes: [{ label: 'Height of the balloon', min: LOW, max: HIGH, step: 1, get: () => high, set, say: (v) => `${v} m` }] });
  stage.stepper({ label: 'Height', min: LOW, max: HIGH, step: 1, get: () => high, set, say: (v) => `${v} m` });
  const go = (v) => () => { high = v; stage.update(); };
  const film = (v) => async (f) => { await f.set(0, v); await f.wait(0.5); };
  return {
    checks: { both: () => !stage.held && high === 347, lowest: () => !stage.held && high === 350, same: () => !stage.held && to(10) === 400 && to(100) === 400 },
    solve: { both: go(347), lowest: go(350), same: go(398) }, film: { both: film(347), lowest: film(350), same: film(398) },
  };
});
