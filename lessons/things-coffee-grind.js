// Coffee pieces to scale, in hot water. Each is a ball, and what can dissolve creeps out of it by diffusion (the exact series for a ball).
// How fast it creeps was chosen so that the times are like those in a kitchen.
visual('things-coffee-grind', (stage) => {
  const CREEP = 2.5e-4, LAST = 480, SMALL = 0.2, LARGE = 1.6; // mm²/s, seconds, mm
  let size = 0.8, time = 0;
  const fo = () => CREEP * time / (size / 2) ** 2;
  /** The share that has left a ball, and what is left at a distance from its middle (0 to 1), from 1 (all) to 0. */
  const out = () => { if (!time) return 0; let s = 0; for (let n = 1; n <= 60; n++) s += Math.exp(-n * n * Math.PI ** 2 * fo()) / (n * n); return limit(1 - 6 / Math.PI ** 2 * s, 0, 1); };
  const left = (r) => { if (!time) return 1; if (r >= 1) return 0; const q = Math.max(r, 0.01); let s = 0; for (let n = 1; n <= 60; n++) s += (n % 2 ? 1 : -1) / n * Math.sin(n * Math.PI * q) * Math.exp(-n * n * Math.PI ** 2 * fo()); return limit(2 / (Math.PI * q) * s, 0, 1); };

  const W = 360, H = 300, SCALE = 50, BOX = [10, 10, 216, 226], id = `grind${Stage.count = (Stage.count ?? 0) + 1}`, TONE = 'color-mix(in srgb, var(--warn) 52%, black)', PALE = 'color-mix(in srgb, var(--warn) 22%, white)', shade = (k) => `color-mix(in srgb, ${TONE} ${round(k * 100)}%, ${PALE})`;
  const svg = stage.svg(W, H, 'Pieces of ground coffee in hot water, cut in half, and a mill that sets their size');
  const grad = svg.add('radialGradient', { id }), stops = Array.from({ length: 12 }, (_, i) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'stop'); e.setAttribute('offset', i / 11); grad.append(e); return e; });
  svg.add('clipPath', { id: `${id}c` }).append(svg.add('rect', { x: BOX[0], y: BOX[1], width: BOX[2], height: BOX[3], rx: 16 }));
  svg.add('rect', { x: BOX[0], y: BOX[1], width: BOX[2], height: BOX[3], rx: 16, class: 'a area plain', style: 'fill-opacity:.14' });
  const brown = svg.add('rect', { x: BOX[0], y: BOX[1], width: BOX[2], height: BOX[3], rx: 16 }), bits = svg.group({ 'clip-path': `url(#${id}c)` });
  let laid = 0; const hash = (i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  function lay() { // the same amount of coffee, in pieces of this size
    if (laid === size) return; laid = size; bits.clear();
    const d = size * SCALE, step = d * 1.3, rows = Math.ceil(BOX[3] / (step * 0.87)) + 1, cols = Math.ceil(BOX[2] / step) + 1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * 41 + c; bits.add('circle', { cx: BOX[0] + (c + (r % 2) / 2 + 0.25) * step + (hash(i) - 0.5) * d * 0.16, cy: BOX[1] + (r + 0.45) * step * 0.87 + (hash(i + 500) - 0.5) * d * 0.1, r: d / 2, style: `fill:url(#${id});stroke:${TONE};stroke-width:${size < 0.5 ? 0.8 : 1.3}` }); }
  }
  // The mill: two toothed steel jaws, and a bean above.
  const MX = 246, top = 62, low = 176, teeth = (x, way) => { let d = `M${x} ${top}`; for (let y = top; y < low; y += 12) d += `L${x + way * 6} ${y + 6}L${x} ${y + 12}`; return d; };
  svg.add('path', { d: `${teeth(MX, 1)}H234V${top}Z`, class: 'f area bold' });
  const jaw = svg.add('path', { class: 'd area bold' }), bean = svg.group();
  bean.add('ellipse', { rx: 16, ry: 11, style: `fill:${TONE};stroke:none` }); bean.add('path', { d: 'M-15 1Q-5 -6 0 0T15 -1', style: 'stroke:white;stroke-opacity:.7;stroke-width:2' });
  const fall = Array.from({ length: 3 }, () => svg.add('circle', { style: `fill:${TONE};stroke:none` })), gap = svg.add('text', { class: 'd middle strong' });
  const halo = svg.add('circle', { cy: 119, r: 15, class: 'd halo' }), grip = svg.add('circle', { cy: 119, r: 9, class: 'd grip' });
  const T0 = 60, T1 = 334, TY = 272, X = (s) => T0 + s / LAST * (T1 - T0);
  svg.add('text', { x: 14, y: TY + 5 }, 'time'); svg.add('path', { d: `M${T0} ${TY}H${T1}`, class: 'f heavy' });
  for (const m of [2, 4, 6, 8]) svg.add('text', { x: X(m * 60), y: TY + 26, class: 'middle' }, `${m} min`);
  const gone = svg.add('path', { class: 'a heavy' }), g2 = [svg.add('circle', { cy: TY, r: 15, class: 'a halo' }), svg.add('circle', { cy: TY, r: 9, class: 'a grip' })];
  const jawX = () => MX + 6 + size * 34;
  function draw() {
    lay();
    stops.forEach((e, i) => e.setAttribute('style', `stop-color:${shade(left(i / 11))}`));
    svg.set(brown, { style: `fill:${TONE};stroke:none;fill-opacity:${round(out() * 0.35, 3)}` });
    const x = jawX();
    svg.set(jaw, { d: `${teeth(x + 6, -1)}H${x + 24}V${top}Z` });
    svg.set(bean.root, { transform: `translate(${(MX + 6 + x) / 2} 42)` });
    fall.forEach((e, i) => svg.set(e, { cx: (MX + 6 + x) / 2 + (i - 1) * size * 9, cy: 196 + (i % 2) * 7, r: size * 6 + 1 }));
    svg.set(gap, { x: 290, y: 230 }, `${say(size, 1)} mm`);
    for (const e of [halo, grip]) svg.set(e, { cx: x + 20 });
    svg.set(gone, { d: `M${T0} ${TY}H${round(X(time), 1)}` }); for (const e of g2) svg.set(e, { cx: X(time) });
  }
  const clock = (s) => (s < 120 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`);
  stage.drawn(draw);
  stage.numbers(() => `After [a:${clock(time)}] | Out of the coffee: **${Math.round(out() * 100)}%** | Surface of 1 cm³: [d:${Math.round(60 / size)} cm²]`);
  const setS = (v) => { size = limit(round(v, 1), SMALL, LARGE); }, setT = (v) => { time = limit(Math.round(v / 10) * 10, 0, LAST); };
  stage.handle({ at: () => [jawX() + 20, 119], way: 'sideways', to: (x) => setS((x - 20 - MX - 6) / 34), axes: [{ label: 'Gap of the mill', min: SMALL, max: LARGE, step: 0.1, get: () => size, set: setS, say: (v) => `${say(v, 1)} mm` }] });
  stage.handle({ at: () => [X(time), TY], way: 'sideways', to: (x) => setT((x - T0) / (T1 - T0) * LAST), axes: [{ label: 'Time in the water', min: 0, max: LAST, step: 10, get: () => time, set: setT, say: (v) => `${clock(v)}, ${Math.round(out() * 100)}% is out` }] });
  const go = (s, t) => () => { setS(s); setT(t); stage.update(); };
  return {
    checks: { coarse: () => !stage.held && size >= 1.2 && time >= 20 && time <= 40, fine: () => !stage.held && time >= 20 && time <= 40 && out() >= 0.9, wait: () => !stage.held && size >= 1 && out() >= 0.9 },
    solve: { coarse: go(1.2, 30), fine: go(0.3, 30), wait: go(1, 240) },
  };
});
