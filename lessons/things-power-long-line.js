// A line of 100 km from a station to a town. A finger pulls its wires up: the pylon grows with the voltage, and the heat of the wire fades.
visual('things-power-long-line', (stage) => {
  // Three wires of 3 Ω each carry 400 MW: I = P / (√3 · U), and the heat in all three is P² · R / U².
  const P = 400e6, R = 3, LOW = 40, MOST = 400, lost = (kv) => P * P * R / (kv * 1e3) ** 2 / P, amps = (kv) => P / (Math.sqrt(3) * kv * 1e3);
  const meters = (kv) => 12 + kv * 44 / 380; // how high the top of the pylon is: an example for each voltage
  let kv = 140, move = 0;

  // A row of equal pylons, seen along the line: each farther one is smaller, and its foot nearer to the horizon.
  const W = 360, H = 300, GROUND = 284, SKY = 258, M = 4, ARM = 44, svg = stage.svg(W, H, 'A row of pylons with wires from a power station to a town');
  const ROW = [{ x: -170, k: 1.9 }, { x: 104, k: 1 }, { x: 212, k: 0.52 }, { x: 264, k: 0.29 }, { x: 304, k: 0.16 }], foot = (k) => SKY + (GROUND - SKY) * k;
  const tall = () => meters(kv) * M, hang = () => kv / 100 * M + 3, drop = () => 12 + hang(), wireY = () => GROUND - tall() + drop();
  const cut = `line${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: cut }).append(svg.add('rect', { x: 0, y: 0, width: W, height: H }));
  svg.add('path', { d: `M0 ${SKY}H${W}V${H}H0Z`, class: 'd area plain', style: 'fill-opacity:.12' });
  svg.add('path', { d: `M0 ${SKY}H${W}`, class: 'd', style: 'stroke-opacity:.6' });
  // The station, and the town with a window for each twentieth of the power.
  svg.add('path', { d: 'M6 268V236H18V268M22 268L25 222Q28 230 26 268M30 268L33 224Q43 218 53 224L50 240Q48 252 56 268Z', class: 'f area' });
  const windows = [];
  for (const [x, n] of [[300, 3], [317, 5], [334, 4], [351, 3]]) {
    svg.add('rect', { x: x - 8, y: 266 - n * 13, width: 16, height: n * 13 + 2, class: 'f area', style: 'fill:var(--card);fill-opacity:1' });
    for (let k = 0; k < n; k++) windows.push(svg.add('rect', { x: x - 3.5, y: 257 - k * 13, width: 7, height: 7, rx: 1 }));
  }
  const far = svg.add('path', { class: 'f' }), tower = svg.add('path', { class: 'f' }), legs = svg.add('path', { class: 'f bold' });
  const box = svg.group({ 'clip-path': `url(#${cut})` }), glow = box.add('path', { class: 'c' }), heat = svg.add('path', { class: 'c' }), wires = box.add('path', { class: 'a bold' }), charges = box.add('path', { class: 'a', style: 'stroke-width:6.5' });
  const strings = svg.add('path', { class: 'd', style: 'stroke-width:5;stroke-dasharray:2 2;stroke-linecap:butt' });
  // To the scale of the first pylon.
  svg.add('path', { d: `M152 ${GROUND}v-4.5`, style: 'stroke:var(--text);stroke-width:2.5' });
  svg.add('circle', { cx: 152, cy: GROUND - 7, r: 1.4, style: 'fill:var(--text);stroke:none' });
  svg.add('text', { x: 160, y: GROUND + 1 }, 'a person');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), dot = svg.add('circle', { r: 8, class: 'e grip' });
  const high = svg.add('text', { class: 'strong middle' }), gone = svg.add('text', { x: 354, y: 24, class: 'c strong end' });

  /** Where the wire on one side hangs at a pylon. */
  const end = ({ x, k }, side) => [x + side * ARM * k, foot(k) - (tall() - drop()) * k];
  /** A point on the wire between pylon [i] and the next. It sags, less the farther away it is. */
  const at = (i, side, t) => { const a = end(ROW[i], side), b = end(ROW[i + 1], side), k = (ROW[i].k + ROW[i + 1].k) / 2; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 44 * k * 4 * t * (1 - t) * 0.5]; };
  const spans = ROW.slice(1).map((_, i) => i);
  function draw() {
    const t = GROUND - tall(), w = wireY(), s = lost(kv), X = ROW[1].x, half = (y) => 3 + 15 * Math.max(0, (y - t) / (GROUND - t)) ** 1.4, n = Math.max(3, Math.round((GROUND - t) / 24));
    svg.set(legs, { d: `M${X - half(GROUND)} ${GROUND}Q${X - 5} ${round((t + GROUND) / 2)} ${X - 2} ${round(t)}M${X + half(GROUND)} ${GROUND}Q${X + 5} ${round((t + GROUND) / 2)} ${X + 2} ${round(t)}M${X - ARM - 2} ${round(t + 12)}H${X + ARM + 2}L${X + 3} ${round(t + 3)}H${X - 3}Z` });
    const side = (q) => { const u = 1 - q; return [u * u * half(GROUND) + 2 * u * q * 5 + q * q * 2, GROUND + (t - GROUND) * q]; };
    svg.set(tower, { d: Array.from({ length: n }, (_, k) => { const [a, y] = side(k / n), [b, z] = side((k + 1) / n), l = k % 2 ? 1 : -1; return `M${round(X + l * a, 1)} ${round(y, 1)}L${round(X - l * b, 1)} ${round(z, 1)}H${round(X + l * b, 1)}`; }).join('') });
    svg.set(far, { d: ROW.slice(2).map(({ x, k }) => { const y = foot(k), h = y - tall() * k, a = h + 12 * k, r = ARM * k; return `M${round(x - 15 * k, 1)} ${round(y, 1)}L${x} ${round(h, 1)}L${round(x + 15 * k, 1)} ${round(y, 1)}M${round(x - r, 1)} ${round(a, 1)}H${round(x + r, 1)}`; }).join('') });
    svg.set(strings, { d: [-1, 1].map((k) => `M${X + k * ARM} ${round(t + 13)}V${round(w)}`).join('') });
    const line = [-1, 1].flatMap((q) => spans.map((i) => Array.from({ length: 11 }, (_, k) => `${k ? 'L' : 'M'}${at(i, q, k / 10).map((v) => round(v, 1)).join(' ')}`).join(''))).join('');
    svg.set(wires, { d: line });
    svg.set(glow, { d: line, style: `stroke-width:${round(3 + 15 * Math.sqrt(s), 1)};stroke-opacity:${round(0.7 * Math.sqrt(s))}` });
    // As many charges on the wire as there is current.
    const count = Math.max(1, amps(kv) / 420), list = [];
    for (const q of [-1, 1]) for (const i of spans.slice(0, 2)) for (let k = 0; k < Math.round(count * (i ? 0.7 : 1.4)); k++) { const [x, y] = at(i, q, ((k + move) / Math.round(count * (i ? 0.7 : 1.4))) % 1); list.push(`M${round(x, 1)} ${round(y, 1)}h.01`); }
    svg.set(charges, { d: list.join('') });
    // Warm air over the wires: as many strokes as is lost.
    svg.set(heat, { d: Array.from({ length: Math.round(s * 24) }, (_, i) => { const [x, y] = at(1, i % 2 ? 1 : -1, 0.12 + 0.8 * ((i * 0.618) % 1)); return `M${round(x)} ${round(y - 12)}q5 -5 0 -10t0 -10`; }).join('') });
    const lit = Math.round((1 - s) * windows.length * 10) / 10;
    windows.forEach((e, k) => svg.set(e, { class: k + 0.5 <= lit ? 'b solid' : 'f' }));
    for (const e of [halo, dot]) svg.set(e, { cx: X + ARM, cy: w });
    svg.set(high, { x: X, y: t - 7 }, `${Math.round(meters(kv))} m`);
    svg.set(gone, {}, s < 0.02 ? 'hardly any heat' : s > 0.3 ? 'the wires glow' : 'the wires get warm');
  }
  stage.drawn(draw);
  stage.numbers(() => `[e:${kv} kV] | current [a:${Math.round(amps(kv) / 10) * 10} A] | lost as heat [c:${say(lost(kv) * 100, lost(kv) < 0.1 ? 1 : 0)}%]`);
  const set = (v) => { kv = limit(snap(v, 10), LOW, MOST); };
  // From the height of the wire back to the voltage: both grow evenly with each other.
  const Y = (v) => { const old = kv; kv = v; const y = wireY(); kv = old; return y; };
  stage.handle({ at: () => [ROW[1].x + ARM, wireY()], way: 'upright', to: (_, y) => set(LOW + (Y(LOW) - y) / (Y(LOW) - Y(MOST)) * (MOST - LOW)), axes: [{ label: 'Voltage of the line', min: LOW, max: MOST, step: 10, get: () => kv, set, say: (v) => `${v} kilovolts` }] });
  stage.motion((s) => { move = (move + s * 0.8) % 1; draw(); });
  const go = (v) => () => { kv = v; stage.update(); };
  return {
    checks: { low: () => !stage.held && kv <= 50, hundred: () => !stage.held && kv === 100, double: () => !stage.held && kv === 200, little: () => !stage.held && lost(kv) < 0.01 },
    solve: { low: go(50), hundred: go(100), double: go(200), little: go(400) },
  };
});
