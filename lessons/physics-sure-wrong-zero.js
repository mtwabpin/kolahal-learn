// A spring scale whose zero is in the wrong place: many measurements make the average steady, and it is steady at the wrong value. Moving
// the scale to where the empty hook shows 0 moves all the measurements at once, and leaves their spread as it was.
visual('physics-sure-wrong-zero', (stage) => {
  const TRUE = 3, SPREAD = 0.2, MOST = 100, U = 25, TOP = 46, TUBE = 46, LOW = 2, HIGH = 4.4, P0 = 282, PU = 105, PX = 156, DOT = 9.6;
  let zero = 0.6, n = 5, hangs = true; // how much too much the scale shows, how many measurements, and whether the weight is on

  // ---- The numbers ----
  /** What the hand and the eye add to each measurement: independent, from a bell curve, the same ones each time. */
  const extra = (() => {
    let s = 135;
    const next = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return Array.from({ length: MOST }, () => SPREAD * Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(TAU * next()));
  })();
  const shown = (i) => round(TRUE + zero + extra[i], 1), mean = () => { let s = 0; for (let i = 0; i < n; i++) s += shown(i); return s / n; };
  const error = () => SPREAD / Math.sqrt(n);

  const svg = stage.svg(360, 290, 'A spring scale with a weight, and beside it what it showed each time');
  // The scale: its plate with the numbers can be moved, the spring hangs from the top.
  svg.add('path', { d: `M${TUBE + 16} 2V14`, class: 'f heavy' });
  svg.add('rect', { x: TUBE - 30, y: 14, width: 92, height: 152, rx: 10, class: 'f area', style: 'fill-opacity:.18' });
  const plate = svg.group();
  plate.add('rect', { x: TUBE - 26, y: TOP - 14, width: 44, height: 4 * U + 28, rx: 5, style: 'fill:var(--card);stroke:var(--muted);stroke-opacity:.5' });
  for (let i = 0; i <= 8; i++) plate.add('line', { x1: TUBE + 18 - (i % 2 ? 7 : 13), x2: TUBE + 18, y1: TOP + i * U / 2, y2: TOP + i * U / 2, style: 'stroke:var(--text);stroke-width:1.5' });
  for (let i = 0; i <= 4; i++) plate.add('text', { x: TUBE - 3, y: TOP + i * U + 5, class: 'end' }, i);
  const spring = svg.add('path', { style: 'stroke:var(--text);stroke-width:1.6' }), rod = svg.add('path', { class: 'f heavy' }), needle = svg.add('path', { class: 'c heavy' });
  const weight = svg.add('path', { d: 'M-12 8H12L20 44H-20Z', class: 'd area' });
  // What it showed, enlarged.
  const Y = (v) => P0 - (v - LOW) * PU;
  for (let v = LOW; v <= HIGH + 0.01; v += 0.5) { svg.add('line', { x1: PX, x2: 356, y1: Y(v), y2: Y(v), class: 'grid' }); svg.add('text', { x: PX - 8, y: Y(v) + 4, class: 'end' }, `${v.toFixed(1)} N`); }
  svg.add('line', { x1: PX, x2: PX, y1: Y(HIGH), y2: P0, class: 'axis' });
  svg.add('line', { x1: PX, x2: 356, y1: Y(TRUE), y2: Y(TRUE), class: 'd bold dashed' });
  svg.add('text', { x: PX + 4, y: 14, class: 'd strong' }, 'true: 3.0');
  const all = svg.group(), dots = extra.map(() => all.add('circle', { r: DOT / 2 - 0.2, class: 'a dot', style: 'stroke-width:1' }));
  const bar = all.add('rect', { x: PX, width: 200, rx: 3, class: 'b area plain' }), middle = all.add('line', { x1: PX, x2: 356, class: 'b bold' }), words = all.add('text', { x: 356, y: 14, class: 'b strong end' });
  const halo = svg.add('circle', { cx: TUBE + 44, r: 14, class: 'e halo' }), grip = svg.add('circle', { cx: TUBE + 44, r: 8, class: 'e grip' }), arm = svg.add('path', { class: 'e bold' });

  const knob = () => TOP + 3 * U - zero * U;
  function draw() {
    const pull = hangs ? TRUE : 0, y = TOP + pull * U, x = TUBE + 28, up = -zero * U;
    svg.set(plate.root, { transform: `translate(0 ${round(up)})` });
    svg.set(spring, { d: `M${x} 14V20${Array.from({ length: 12 }, (_, i) => `L${x + (i % 2 ? -6 : 6)} ${round(20 + (y - 26) * (i + 0.5) / 12, 1)}`).join('')}L${x} ${round(y - 6, 1)}V${y}` });
    svg.set(needle, { d: `M${TUBE + 10} ${y}H${x + 4}` });
    svg.set(rod, { d: `M${x} ${y}V${y + 126}c0 8 10 8 10 0` });
    svg.set(weight, { transform: `translate(${x} ${y + 120})` });
    svg.show(weight, hangs);
    for (const e of [halo, grip]) svg.set(e, { cy: knob() });
    svg.set(arm, { d: `M${TUBE + 18} ${knob()}H${TUBE + 36}` });
    const rows = {};
    dots.forEach((d, i) => {
      svg.show(d, i < n);
      if (i >= n) return;
      const v = shown(i), k = rows[v] = (rows[v] ?? 0) + 1;
      svg.set(d, { cx: PX + 2 + (k - 0.5) * DOT, cy: Y(v) });
    });
    const m = mean(), e = error();
    svg.set(middle, { y1: Y(m), y2: Y(m) });
    svg.set(bar, { y: Y(m + e), height: 2 * e * PU });
    svg.set(words, {}, `average: ${m.toFixed(2)}`);
    svg.set(all.root, { opacity: hangs ? 1 : 0.25 });
  }
  stage.drawn(draw);
  stage.numbers(() => `${hangs ? 'With the [d:weight]' : 'The **empty** hook'} the [c:needle] is at about ${say((hangs ? TRUE : 0) + zero, 1).replace(/^(.?\d)$/, '$1.0')} N`);
  // A step is 4 px on a phone, and close to the right place the plate goes there.
  const put = (v) => { zero = Math.abs(v) < 0.15 ? 0 : limit(snap(v, 0.2), -0.4, 0.8); };
  stage.handle({ at: () => [TUBE + 44, knob()], to: (x, y) => put((TOP + 3 * U - y) / U), way: 'upright', axes: [{ label: 'The plate with the numbers, upward', min: -0.4, max: 0.8, step: 0.2, get: () => zero, set: put, say: (v) => `shows ${say(v, 1)} N too much` }] });
  stage.slider({ label: 'Measurements', color: 'a', min: 1, max: MOST, get: () => n, set: (v) => { n = v; } });
  stage.choice({ label: 'The hook', options: ['Weight on', 'Hook empty'], get: () => (hangs ? 0 : 1), set: (v) => { hangs = !v; } });
  const right = () => Math.abs(zero) < 0.05 && !stage.held, go = (change) => () => { change(); stage.update(); };
  return {
    checks: { many: () => hangs && n >= 50, zero: () => !hangs && right(), again: () => hangs && n >= 20 && right() },
    solve: { many: go(() => { hangs = true; n = 60; }), zero: go(() => { hangs = false; zero = 0; }), again: go(() => { zero = 0; hangs = true; n = Math.max(n, 60); }) },
  };
});
