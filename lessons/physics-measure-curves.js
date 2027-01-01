// Three parts on a battery that can be turned up, down and around. Each leaves its own curve of current against voltage.
visual('physics-measure-curves', (stage) => {
  const MOST = 5, TOP = 35; // volts, and milliamperes at the edge of the picture
  /** The current of the LED behind 100 Ω, in mA: its own voltage is 1.8 V at 1 mA and grows by 0.05 V each time the current is e times as large. */
  function led(v) {
    if (v <= 0) return 0;
    let [low, high] = [0, 60];
    for (let k = 0; k < 50; k++) { const i = (low + high) / 2; if (1.8 + 0.05 * Math.log(i) + i * 0.1 > v) high = i; else low = i; }
    return low;
  }
  const PARTS = [['Resistor', (v) => v / 0.2], ['Lamp', (v) => 30 * (v / 5) * ((v * v + 0.02) / 25.02) ** -0.2], ['LED', led]];
  let kind = 0, volts = 1;
  const seen = PARTS.map(() => null), amps = (v = volts, k = kind) => PARTS[k][1](v);
  const X = (v) => 184 + v * 29, Y = (i) => 138 - i * 3.5, svg = stage.svg(360, 296, 'Axes with the voltage to the right and the current upward, the curve of a part, and the part itself');
  for (let v = -4; v <= 4; v += 2) { svg.add('line', { x1: X(v), x2: X(v), y1: 14, y2: 262, class: 'grid' }); svg.add('text', { x: X(v), y: 282, class: 'middle' }, v === 4 ? '4 V' : say(v)); }
  for (let i = -30; i <= 30; i += 10) { svg.add('line', { x1: 36, x2: 332, y1: Y(i), y2: Y(i), class: 'grid' }); svg.add('text', { x: 30, y: Y(i) + 4, class: 'end' }, say(i)); }
  svg.add('text', { x: 4, y: 12 }, 'mA');
  svg.add('path', { d: `M36 ${Y(0)}H332M${X(0)} 14V262`, class: 'axis' });
  const chord = svg.add('path', { class: 'f dashed' }), trace = svg.add('path', { class: 'c heavy' }), dots = svg.add('path', { class: 'c', style: 'stroke-width:8' });
  // The part, where no curve ever comes: upper left. Its resistance, lower right.
  const CX = 84, CY = 74, signs = [svg.group(), svg.group(), svg.group()], shine = signs.slice(1).map((g, i) => g.add('circle', { cx: CX, cy: CY, r: i ? 26 : 34, class: `${i ? 'c' : 'b'} solid plain` }));
  signs[0].add('path', { d: `M${CX - 34} ${CY}H${CX + 34}`, class: 'f heavy' });
  signs[0].add('rect', { x: CX - 22, y: CY - 10, width: 44, height: 20, rx: 3, class: 'f bold', style: 'fill:var(--card)' });
  signs[1].add('path', { d: `M${CX - 34} ${CY}H${CX + 34}`, class: 'f heavy' });
  signs[1].add('circle', { cx: CX, cy: CY, r: 18, class: 'b bold', style: 'fill:var(--card)' });
  signs[1].add('path', { d: `M${CX - 12} ${CY - 12}l24 24M${CX + 12} ${CY - 12}l-24 24`, class: 'b bold' });
  signs[2].add('path', { d: `M${CX - 34} ${CY}H${CX + 34}M${CX + 13} ${CY - 14}v28`, class: 'f heavy' });
  signs[2].add('path', { d: `M${CX - 11} ${CY - 14}v28l24 -14z`, class: 'c bold', style: 'fill:var(--card)' });
  for (const x of [CX + 3, CX + 13]) signs[2].add('path', { d: `M${x} ${CY - 18}l9 -9m-6 0h6v6`, class: 'c bold' }); // it gives light
  const name = svg.add('text', { x: CX, y: CY + 48, class: 'middle strong' }), ohm = svg.add('text', { x: 262, y: 200, class: 'middle strong' }), ohmSay = svg.add('text', { x: 262, y: 220, class: 'middle' });
  const grip = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];
  stage.drawn(() => {
    const i = amps(), range = (seen[kind] ??= [volts, volts]);
    [range[0], range[1]] = [Math.min(range[0], volts), Math.max(range[1], volts)];
    let d = '', p = '';
    for (let v = range[0]; v <= range[1] + 1e-9; v += 0.1) d += `${d ? 'L' : 'M'}${round(X(v), 1)} ${round(Y(amps(v)), 1)}`;
    for (let v = Math.ceil(range[0] * 2 - 1e-6) / 2; v <= range[1] + 1e-6; v += 0.5) p += `M${round(X(v), 1)} ${round(Y(amps(v)), 1)}h0`;
    svg.set(trace, { d });
    svg.set(dots, { d: p });
    const k = Math.abs(volts) < 0.05 ? 0 : Math.min(MOST / Math.abs(volts), TOP / Math.max(Math.abs(i), 0.01));
    svg.set(chord, { d: `M${X(0)} ${Y(0)}L${round(X(volts * k), 1)} ${round(Y(i * k), 1)}` });
    signs.forEach((g, n) => svg.show(g, n === kind));
    svg.set(shine[0], { style: `fill-opacity:${round(0.6 * Math.min(1, Math.abs(volts * i) / 150), 2)}` });
    svg.set(shine[1], { style: `fill-opacity:${round(Math.min(0.6, Math.sqrt(Math.max(0, i) / 30) * 0.6), 2)}` });
    svg.set(name, {}, kind === 2 ? 'LED and 100 Ω' : PARTS[kind][0]);
    svg.set(ohm, {}, Math.abs(volts) < 0.05 ? '' : Math.abs(i) < 0.01 ? 'no current' : `${Math.abs(1000 * volts / i) > 9999 ? 'over 9999' : say(1000 * volts / i, 0)} Ω`);
    svg.set(ohmSay, {}, Math.abs(volts) < 0.05 || Math.abs(i) < 0.01 ? '' : 'volts ÷ amperes');
    for (const g of grip) svg.set(g, { cx: X(volts), cy: Y(i) });
  });
  stage.numbers(() => `[a:Voltage] **${say(volts, 1)} V** | [c:Current] **${say(amps(), 1)} mA**`);
  const put = (v) => { volts = snap(limit(v, -MOST, MOST), 0.1); };
  stage.handle({ at: () => [X(volts), Y(amps())], way: 'sideways', to: (x) => put((x - 184) / 29), axes: [{ label: 'The voltage', min: -MOST, max: MOST, step: 0.1, get: () => volts, set: put, say: (v) => `${say(v, 1)} volts` }] });
  stage.choice({ label: 'What is measured', options: PARTS.map(([n]) => n), get: () => kind, set: (i) => { kind = i; } });
  const go = (k, ...list) => () => { kind = k; for (const v of list) { volts = v; stage.update(); } };
  return {
    checks: { line: () => !stage.held && !kind && seen[0]?.[0] <= -4.9 && seen[0]?.[1] >= 4.9, half: () => !stage.held && kind === 1 && Math.abs(Math.abs(amps()) - 15) <= 0.8, glow: () => !stage.held && kind === 2 && amps() >= 0.5 && amps() <= 2.2 },
    solve: { line: go(0, -5, 5), half: go(1, 1.6), glow: go(2, 1.9) },
    film: { line: async (film) => { await film.set(0, -5); await film.wait(0.3); await film.set(0, 5); } },
  };
});
