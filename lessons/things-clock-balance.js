// The heart of a wristwatch: a wheel that a thin spiral spring pulls back. A finger turns it and lets go, and below its swings are drawn over the time.
visual('things-clock-balance', (stage) => {
  const SWING = 0.4, LONG = 1.2, SLOWER = 6, WIDEST = 280, DAY = 10; // seconds for a swing there and back, seconds drawn, and how much slower it is shown; seconds in a day for a notch of the regulator
  let wide = 90, notch = 4, turned = 0, time = LONG, pulled = false, last = null, done = null, old = null;
  /** The swing in degrees after t seconds. It is a cosine for any width. */
  const at = (w, t) => w * Math.cos(TAU * t / SWING), now = () => at(wide, time);

  const W = 360, H = 328, CX = 180, CY = 104, R = 76, rad = (d) => d * Math.PI / 180;
  const svg = stage.svg(W, H, 'A wheel in a watch with a spiral spring, and a line that shows how it swings');
  const watch = svg.group();
  watch.add('circle', { r: 94, class: 'f bold' });
  watch.add('rect', { x: -9, y: -104, width: 18, height: 11, rx: 3, class: 'f area' });
  const wheel = svg.group();
  wheel.add('circle', { r: R, class: 'b', style: 'stroke-width:9;stroke-opacity:.75' });
  for (let k = 0; k < 3; k++) wheel.add('path', { d: `M0 0L${R * Math.sin(k * TAU / 3)} ${-R * Math.cos(k * TAU / 3)}`, class: 'b', style: 'stroke-width:5;stroke-opacity:.5' });
  const spring = svg.add('path', { class: 'd bold' }), rest = svg.add('path', { class: 'f bold' });
  const fixed = svg.group(), pin = svg.group();
  fixed.add('circle', { cx: 0, cy: 54, r: 4.5, class: 'f solid' });
  pin.add('path', { d: 'M0 48V60', class: 'e heavy' });
  svg.add('circle', { cx: CX, cy: CY, r: 7, class: 'b dot' });
  const arc = svg.add('path', { class: 'a bold' }), halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  // The swings over the time.
  const X = (t) => 24 + t / LONG * 318, MID = 262, Y = (a) => MID - a / WIDEST * 42;
  for (let k = 0; k <= 6; k++) svg.add('path', { d: `M${X(k * SWING / 2)} ${MID - 44}v88`, class: 'grid' });
  svg.add('path', { d: `M${X(0)} ${MID}H${X(LONG)}`, class: 'axis' });
  for (let k = 0; k <= 3; k++) svg.add('text', { x: X(k * SWING) - (k === 3 ? 4 : 0), y: H - 6, class: 'middle' }, k ? `${round(k * SWING, 1)} s` : '0');
  const before = svg.add('path', { class: 'f bold dashed' }), curve = svg.add('path', { class: 'a bold' }), dot = svg.add('circle', { r: 5, class: 'a dot' });
  const line = (w, to) => { let d = ''; for (let k = 0; k <= 72 * to / LONG; k++) d += `${k ? 'L' : 'M'}${round(X(k * LONG / 72), 1)} ${round(Y(at(w, k * LONG / 72)), 1)}`; return d; };
  const place = () => { const a = rad(now() + turned * 90); return [CX + R * Math.sin(a), CY - R * Math.cos(a)]; };

  function draw() {
    if (pulled && !stage.held) { pulled = false; go(); }
    const a = now(), [x, y] = place();
    svg.set(watch.root, { transform: `translate(${CX} ${CY}) rotate(${round(turned * 90)})` });
    svg.set(wheel.root, { transform: `translate(${CX} ${CY}) rotate(${round(a + turned * 90)})` });
    // The spring keeps its length: wound up it lies closer around the middle, unwound farther out. The regulator's pin holds it: what lies between the pin and the fixed end doesn't swing, so a pin farther from that end leaves a shorter piece, and the watch is fast.
    const from = 11, to = 54, free = 5 - notch * 0.007, held = 146 + notch * 2.6, n = free + a / 360, mean = (from + to) / 2 * free / n, bend = (to - from) / (mean - from) - 1;
    let d = '';
    for (let k = 0; k <= 150; k++) { const s = k / 150, r = from + (to - from) * s ** bend, t = rad(held + turned * 90 + (1 - s) * n * 360); d += `${k ? 'L' : 'M'}${round(CX + r * Math.sin(t), 1)} ${round(CY - r * Math.cos(t), 1)}`; }
    svg.set(spring, { d });
    const p = (deg) => { const t = rad(deg + turned * 90); return `${round(CX + to * Math.sin(t), 1)} ${round(CY - to * Math.cos(t), 1)}`; };
    svg.set(rest, { d: `M${p(held)}A${to} ${to} 0 0 0 ${p(108)}` });
    svg.set(fixed.root, { transform: `translate(${CX} ${CY}) rotate(${108 - 180 + turned * 90})` });
    svg.set(pin.root, { transform: `translate(${CX} ${CY}) rotate(${round(held - 180 + turned * 90)})` });
    const big = Math.abs(a) > 180 ? 1 : 0, q = (deg) => { const t = rad(deg + turned * 90); return `${round(CX + 88 * Math.sin(t), 1)} ${round(CY - 88 * Math.cos(t), 1)}`; };
    svg.set(arc, { d: Math.abs(a) < 2 ? '' : `M${q(0)}A88 88 0 ${big} ${a > 0 ? 1 : 0} ${q(a)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(before, { d: old !== null && old !== wide ? line(old, LONG) : '' });
    svg.set(curve, { d: last === null && !stage.held ? line(wide, 0) : line(wide, stage.held ? 0 : time) });
    svg.set(dot, { cx: X(last === null || stage.held ? 0 : time), cy: Y(last === null || stage.held ? wide : now()) });
  }
  const run = stage.motion((s) => {
    time = Math.min(LONG, time + s / SLOWER);
    if (time >= SWING) done = { wide: Math.abs(wide), turned }; // one swing is enough for a task, and it goes on to the end of the line
    if (time >= LONG) run.rest();
    stage.update();
  }, { go: false });
  function go() {
    if (last !== null && last !== wide) old = last;
    last = wide;
    done = null;
    if (stage.calm) { time = LONG; done = { wide: Math.abs(wide), turned }; } else { time = 0; run.go(); }
  }
  function pull(v) { run.rest(); const w = limit(Math.round(v / 5) * 5, -WIDEST, WIDEST); wide = Math.abs(w) < 20 ? (w < 0 ? -20 : 20) : w; time = LONG; pulled = true; }
  stage.drawn(draw);
  stage.numbers(() => `One swing ${is(SWING)} s | ${notch ? `In a day: ${Math.abs(notch * DAY)} s ${notch > 0 ? 'fast' : 'slow'}` : 'The watch is right'}`);
  stage.handle({
    at: place,
    to: (x, y) => { let by = Math.atan2(x - CX, CY - y) * 180 / Math.PI - turned * 90 - now(); by -= Math.round(by / 360) * 360; pull(now() + by); },
    axes: [{ label: 'Wheel, turned', min: -WIDEST, max: WIDEST, step: 5, get: () => wide, set: pull, say: (v) => `${say(v, 0)}°` }],
  });
  stage.buttons([['Turn the watch on its side', () => { turned = (turned + 1) % 4; if (last !== null) go(); }]]);
  stage.slider({ label: 'Regulator', color: 'e', min: -6, max: 6, step: 1, get: () => notch, set: (v) => { notch = v; }, say: (v) => (v ? `${Math.abs(v)} to ${v > 0 ? '+' : '−'}` : 'middle') });
  const set = (w, t) => { wide = w; turned = t; go(); time = LONG; run.rest(); done = { wide: w, turned }; stage.update(); };
  return {
    checks: { far: () => done?.wide >= 180, small: () => done?.wide <= 90 && done.turned % 2 === 1, right: () => notch === 0 },
    solve: { far: () => set(220, 0), small: () => set(60, 1), right() { notch = 0; stage.update(); } },
    film: {
      far: async (f) => { await f.set(0, 220); await f.wait(7.6); },
      small: async (f) => { await f.press('Turn the watch on its side', 0.4); await f.set(0, 60); await f.wait(7.6); },
      right: async (f) => { await f.set(2, 0); },
    },
  };
});
