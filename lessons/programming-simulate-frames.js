// The same jump on quick and slow screens. A finger pulls how long a picture lasts. Three ways to take steps: one for each picture, one as long as the picture, or equal
// short steps, as many as fit, with the rest of the time kept for the next picture.
visual('programming-simulate-frames', (stage) => {
  const W = 360, H = 318, L = 30, FLOOR = 200, LONG = 1.6, SX = (W - L - 12) / LONG, SY = 190, BOX = 0.7, V = 4, G = 10, FIX = 10, MARK = 5; // times in ms where they are whole
  let pic = 20, way = 0;
  /** The jump: for each picture its time in ms, the height in m, and how many steps were taken for it. left: the time that is kept. */
  function jump(p = pic, rule = way) {
    let y = 0, v = V, t = 0, kept = 0, done = false;
    const out = [{ t: 0, y: 0, steps: 0, left: 0 }];
    const step = (s) => { if (done) return; v -= G * s; y += v * s; if (y <= 0) { y = 0; done = true; } };
    while ((!done || t < LONG * 1000) && out.length < 500) {
      t += p;
      let n = 1;
      if (rule === 0) step(0.02);
      else if (rule === 1) step(p / 1000);
      else { kept += p; n = 0; while (kept >= FIX) { step(FIX / 1000); kept -= FIX; n++; } }
      out.push({ t, y, steps: n, left: kept, down: done });
    }
    return out;
  }
  const top = (p, r) => Math.max(...jump(p, r).map((q) => q.y)), lasts = (p, r) => jump(p, r).find((q) => q.down)?.t ?? Infinity;
  const X = (t) => L + t / 1000 * SX, Y = (y) => FLOOR - y * SY;
  const svg = stage.svg(W, H, 'The height of a jump over time, with a dot for each picture, and below it the steps that were taken');
  svg.add('path', { d: `M${L} ${FLOOR}H${W - 6}`, class: 'axis' });
  for (const t of [500, 1000, 1500]) { svg.add('path', { d: `M${X(t)} ${FLOOR}v5`, class: 'axis' }); svg.add('text', { x: X(t), y: FLOOR + 48, class: 'middle' }, `${t / 1000} s`); }
  svg.add('path', { d: `M${L} ${Y(BOX)}H${W - 6}`, class: 'b dashed bold' });
  svg.add('text', { x: W - 8, y: Y(BOX) - 7, class: 'b end' }, 'height of the box');
  const real = svg.add('path', { class: 'd', style: 'fill:none;stroke-width:7;stroke-opacity:.3' }), curve = svg.add('path', { class: 'a bold', style: 'fill:none' }), dots = svg.group();
  svg.add('text', { x: L - 4, y: 14, class: 'start' }, 'height');
  const tick = svg.add('path', { class: 'e bold' }), grip = [svg.add('circle', { cy: FLOOR + 24, r: 14, class: 'e halo', style: 'fill:none' }), svg.add('circle', { cy: FLOOR + 24, r: 8, class: 'e grip' })], five = svg.add('text', { y: FLOOR + 29, class: 'e' }, '5 pictures');
  const strip = svg.group(), SHOW = 200, SK = (W - L - 12) / SHOW, TOP = 268; // the strip shows the first 200 ms, enlarged
  const frog = svg.group();
  frog.add('ellipse', { cx: 0, cy: -7, rx: 11, ry: 7, class: 'd solid plain' }); frog.add('circle', { cx: 6, cy: -14, r: 4, class: 'd solid plain' }); frog.add('circle', { cx: 7, cy: -14, r: 1.6, style: 'fill:var(--card);stroke:none' });
  const ideal = `M${Array.from({ length: 33 }, (_, i) => { const t = i / 40; return `${round(X(t * 1000), 1)} ${round(Y(V * t - G * t * t / 2), 1)}`; }).join('L')}`;
  svg.set(real, { d: ideal });
  let clockAt = null;
  const run = stage.motion((s) => { clockAt += s * 1000; if (clockAt > 1700) { clockAt = null; run.rest(); } draw(); }, { go: false });
  function draw() {
    const all = jump(), end = all.findIndex((q) => q.down), some = all.slice(0, end < 0 ? all.length : end + 1).filter((q) => q.t <= LONG * 1000);
    svg.set(curve, { d: `M${some.map((q) => `${round(X(q.t), 1)} ${round(Y(q.y), 1)}`).join('L')}` });
    dots.clear();
    for (const q of some) dots.add('circle', { cx: X(q.t), cy: Y(q.y), r: pic < 20 ? 2.5 : 4, class: 'a solid plain' });
    const shown = clockAt === null ? some.reduce((a, b) => (b.y > a.y ? b : a)) : all.filter((q) => q.t <= clockAt).at(-1);
    svg.set(frog.root, { transform: `translate(${round(X(Math.min(shown.t, LONG * 1000)), 1)} ${round(Y(shown.y), 1)})` });
    const x = X(MARK * pic);
    for (const e of grip) svg.set(e, { cx: x });
    svg.set(tick, { d: `M${x} ${FLOOR - 4}v28` });
    svg.set(five, { x: x + 19 });
    strip.clear();
    strip.add('text', { x: L - 4, y: 312, class: 'start' }, way === 2 ? 'the first 0.2 s: steps of 10 ms, the rest kept' : way ? 'the first 0.2 s: steps as long as the pictures' : 'the first 0.2 s: one step for each picture');
    // Pictures are boxes, steps lie in them.
    for (let t = 0, k = 1; t < SHOW; t += pic, k++) {
      const a = L + t * SK, b = L + Math.min(SHOW, t + pic) * SK, q = all[k], before = all[k - 1].left;
      if (way === 2) for (let j = 0; j < q.steps; j++) { const u = t - before + j * FIX; if (u >= SHOW) break; strip.add('rect', { x: L + u * SK + 1, y: TOP + 5, width: Math.min(FIX, SHOW - u) * SK - 2, height: 14, rx: 3, class: `${k % 2 ? 'a' : 'c'} solid plain` }); }
      else { const long = way ? pic : 20; strip.add('rect', { x: a + 2, y: TOP + 5, width: Math.max(3, Math.min(b - a, long * SK, (SHOW - t) * SK) - 4), height: 14, rx: 3, class: `${k % 2 ? 'a' : 'c'} solid plain` }); }
      strip.add('path', { d: `M${a} ${TOP - 3}V${TOP + 27}`, style: 'stroke:var(--text);stroke-width:2' });
    }
  }
  stage.drawn(draw);
  const set = (v) => { pic = limit(snap(v, 2), 10, 100); };
  stage.handle({ at: () => [X(MARK * pic), FLOOR + 24], way: 'sideways', to: (x) => set((x - L) / SX * 1000 / MARK), axes: [{ label: 'How long a picture lasts', min: 10, max: 100, step: 2, get: () => pic, set, say: (v) => `${v} milliseconds` }] });
  const time = () => `${say(lasts(pic, way) / 1000, 2)} s`;
  stage.numbers(() => `a picture: ${pic} ms | jump: ${say(top(pic, way) * 100, 0)} cm high, ${time()}`);
  stage.choice({ label: 'How the program takes its steps', options: ['One step', 'Long step', 'Equal'], get: () => way, set: (v) => { way = v; } });
  stage.buttons([['Jump', () => { if (!stage.calm) { clockAt = 0; run.go(); } }]]);
  const go = (p, w) => () => { pic = p; way = w; stage.update(); };
  return {
    checks: { slow: () => !stage.held && !way && pic >= 38 && pic <= 44, low: () => !stage.held && way === 1 && top(pic, 1) < BOX, same: () => !stage.held && way === 2 && pic >= 60 },
    solve: { slow: go(40, 0), low: go(70, 1), same: go(70, 2) },
    test: { jump, top, lasts },
  };
});
